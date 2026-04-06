const ApiError = require('../utils/ApiError');

/**
 * Role-based access control middleware factory.
 * @param  {...string} allowedRoles - Roles permitted to access the route
 * @returns {Function} Express middleware
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(ApiError.unauthorized('Authentication required'));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(
                ApiError.forbidden(
                    `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${req.user.role}`
                )
            );
        }

        next();
    };
};

module.exports = authorize;
