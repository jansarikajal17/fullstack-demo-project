const pool = require('./db');

/**
 * Execute a database query with built-in error handling
 * @param {string} query - SQL query string
 * @param {array} params - Query parameters
 * @returns {Promise} Resolves with results or rejects with error
 */
const query = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        pool.query(sql, params, (err, results) => {
            if (err) {
                console.error('Database error:', err.stack);
                reject(err);
            } else {
                resolve(results);
            }
        });
    });
};

module.exports = { query };
