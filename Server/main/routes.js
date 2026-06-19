const express = require('express');
const router = express.Router();
const { query } = require('./dbUtils');
const { validateRequired, isValidEmail, isValidPassword } = require('./validation');
const { sendSuccess, sendError } = require('./responseHandler');

// ========== POST ROUTES ==========

router.get('/api/get/allposts', async (req, res) => {
    try {
        const results = await query('SELECT * FROM posts ORDER BY date_created DESC');
        sendSuccess(res, results.rows);
    } catch (err) {
        sendError(res, 'Failed to fetch posts');
    }
});

router.get('/api/get/post/:pid', async (req, res) => {
    try {
        const { pid } = req.params;
        const results = await query('SELECT * FROM posts WHERE pid = $1', [pid]);
        
        if (results.rows.length === 0) {
            return sendError(res, 'Post not found', 404);
        }
        
        sendSuccess(res, results.rows[0]);
    } catch (err) {
        sendError(res, 'Failed to fetch post');
    }
});

router.post('/api/posts/poststodb', async (req, res) => {
    try {
        const { title, body, uid, username } = req.body;
        
        const validation = validateRequired({ title, body, uid, username }, ['title', 'body', 'uid', 'username']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        const results = await query(
            'INSERT INTO posts (title, body, user_id, author, date_created) VALUES ($1, $2, $3, $4, NOW()) RETURNING *',
            [title, body, uid, username]
        );
        
        sendSuccess(res, results.rows[0], 'Post created successfully', 201);
    } catch (err) {
        sendError(res, 'Failed to create post: ' + err.message);
    }
});

router.put('/api/put/post', async (req, res) => {
    try {
        const { title, body, uid, pid, username } = req.body;
        
        const validation = validateRequired({ title, body, pid }, ['title', 'body', 'pid']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        const results = await query(
            'UPDATE posts SET title = $1, body = $2, user_id = $3, author = $4 WHERE pid = $5 RETURNING *',
            [title, body, uid, username, pid]
        );
        
        if (results.rows.length === 0) {
            return sendError(res, 'Post not found', 404);
        }
        
        sendSuccess(res, results.rows[0], 'Post updated successfully');
    } catch (err) {
        sendError(res, 'Failed to update post: ' + err.message);
    }
});

router.delete('/api/delete/post', async (req, res) => {
    try {
        const { pid } = req.body;
        
        const validation = validateRequired({ pid }, ['pid']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        // Delete all comments for this post first
        await query('DELETE FROM comments WHERE post_id = $1', [pid]);
        
        // Then delete the post
        const results = await query('DELETE FROM posts WHERE pid = $1 RETURNING *', [pid]);
        
        if (results.rows.length === 0) {
            return sendError(res, 'Post not found', 404);
        }
        
        sendSuccess(res, results.rows[0], 'Post deleted successfully');
    } catch (err) {
        sendError(res, 'Failed to delete post: ' + err.message);
    }
});

// ========== COMMENT ROUTES ==========

router.post('/api/comments/commentstodb', async (req, res) => {
    try {
        const { comment, user_id, username, post_id } = req.body;
        
        const validation = validateRequired({ comment, user_id, username, post_id }, ['comment', 'user_id', 'username', 'post_id']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        const results = await query(
            'INSERT INTO comments (comment, user_id, author, post_id, date_created) VALUES ($1, $2, $3, $4, NOW()) RETURNING *',
            [comment, user_id, username, post_id]
        );
        
        sendSuccess(res, results.rows[0], 'Comment added successfully', 201);
    } catch (err) {
        sendError(res, 'Failed to add comment: ' + err.message);
    }
});

router.put('/api/put/comment', async (req, res) => {
    try {
        const { comment, user_id, post_id, username, comment_id } = req.body;
        
        const validation = validateRequired({ comment, comment_id }, ['comment', 'comment_id']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        const results = await query(
            'UPDATE comments SET comment = $1, user_id = $2, post_id = $3, author = $4, date_created = NOW() WHERE cid = $5 RETURNING *',
            [comment, user_id, post_id, username, comment_id]
        );
        
        if (results.rows.length === 0) {
            return sendError(res, 'Comment not found', 404);
        }
        
        sendSuccess(res, results.rows[0], 'Comment updated successfully');
    } catch (err) {
        sendError(res, 'Failed to update comment: ' + err.message);
    }
});

router.delete('/api/delete/comment', async (req, res) => {
    try {
        const { comment_id } = req.body;
        
        const validation = validateRequired({ comment_id }, ['comment_id']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        const results = await query('DELETE FROM comments WHERE cid = $1 RETURNING *', [comment_id]);
        
        if (results.rows.length === 0) {
            return sendError(res, 'Comment not found', 404);
        }
        
        sendSuccess(res, results.rows[0], 'Comment deleted successfully');
    } catch (err) {
        sendError(res, 'Failed to delete comment: ' + err.message);
    }
});

router.get('/api/get/allpostcomments/:postId', async (req, res) => {
    try {
        const { postId } = req.params;
        const results = await query('SELECT * FROM comments WHERE post_id = $1 ORDER BY date_created DESC', [postId]);
        sendSuccess(res, results.rows);
    } catch (err) {
        sendError(res, 'Failed to fetch comments');
    }
});

// ========== USER PROFILE ROUTES ==========

router.post('/api/post/profiletodb', async (req, res) => {
    try {
        const { profile } = req.body;
        
        if (!profile) {
            return sendError(res, 'Profile data is required', 400);
        }
        
        const { nickname, email, email_verified } = profile;
        const validation = validateRequired({ nickname, email }, ['nickname', 'email']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        await query(
            'INSERT INTO users (username, email, email_verified, date_created) VALUES ($1, $2, $3, NOW()) ON CONFLICT DO NOTHING',
            [nickname, email, email_verified]
        );
        
        sendSuccess(res, null, 'Profile added successfully', 201);
    } catch (err) {
        sendError(res, 'Failed to add profile: ' + err.message);
    }
});

router.get('/api/get/userprofiletodb', async (req, res) => {
    try {
        const { email } = req.query;
        
        if (!email) {
            return sendError(res, 'Email is required', 400);
        }
        
        const results = await query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (results.rows.length === 0) {
            return sendError(res, 'User not found', 404);
        }
        
        sendSuccess(res, results.rows[0], 'Profile fetched successfully');
    } catch (err) {
        sendError(res, 'Failed to fetch profile: ' + err.message);
    }
});

router.get('/api/get/userposts', async (req, res) => {
    try {
        const { user_id } = req.query;
        
        if (!user_id) {
            return sendError(res, 'user_id is required', 400);
        }
        
        const results = await query('SELECT * FROM posts WHERE user_id = $1 ORDER BY date_created DESC', [user_id]);
        sendSuccess(res, results.rows);
    } catch (err) {
        sendError(res, 'Failed to fetch user posts: ' + err.message);
    }
});

// ========== AUTHENTICATION ROUTES ==========

router.post('/api/auth/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        const validation = validateRequired({ username, email, password }, ['username', 'email', 'password']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        if (!isValidEmail(email)) {
            return sendError(res, 'Invalid email format', 400);
        }
        
        if (!isValidPassword(password)) {
            return sendError(res, 'Password must be at least 6 characters long', 400);
        }
        
        // Check if user already exists
        const existingUser = await query(
            'SELECT * FROM users WHERE email = $1 OR username = $2',
            [email, username]
        );
        
        if (existingUser.rows.length > 0) {
            return sendError(res, 'Username or email already exists', 400);
        }
        
        // Insert new user
        const results = await query(
            'INSERT INTO users (username, email, password, date_created) VALUES ($1, $2, $3, NOW()) RETURNING uid, username, email',
            [username, email, password]
        );
        
        sendSuccess(res, results.rows[0], 'User created successfully', 201);
    } catch (err) {
        sendError(res, 'Failed to create user: ' + err.message);
    }
});

router.post('/api/auth/signin', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const validation = validateRequired({ email, password }, ['email', 'password']);
        if (!validation.isValid) {
            return sendError(res, validation.error, 400);
        }
        
        const results = await query(
            'SELECT uid, username, email FROM users WHERE email = $1 AND password = $2',
            [email, password]
        );
        
        if (results.rows.length === 0) {
            return sendError(res, 'Invalid email or password', 401);
        }
        
        const user = results.rows[0];
        
        // Update last login
        await query('UPDATE users SET last_login = NOW() WHERE uid = $1', [user.uid]);
        
        sendSuccess(res, user, 'Login successful');
    } catch (err) {
        sendError(res, 'Failed to login: ' + err.message);
    }
});

module.exports = router;