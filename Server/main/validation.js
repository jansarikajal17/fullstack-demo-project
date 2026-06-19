/**
 * Validate required fields in request body
 * @param {object} data - Request body object
 * @param {array} requiredFields - Array of required field names
 * @returns {object} - { isValid: boolean, error: string | null }
 */
const validateRequired = (data, requiredFields) => {
    const missing = requiredFields.filter(field => !data[field]);
    
    if (missing.length > 0) {
        return {
            isValid: false,
            error: `Missing required fields: ${missing.join(', ')}`
        };
    }
    
    return { isValid: true, error: null };
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate password strength (minimum 6 characters)
 * @param {string} password - Password to validate
 * @returns {boolean}
 */
const isValidPassword = (password) => {
    return password && password.length >= 6;
};

module.exports = {
    validateRequired,
    isValidEmail,
    isValidPassword
};
