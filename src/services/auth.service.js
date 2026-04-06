const jwt = require('jsonwebtoken');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');

class AuthService {
    static generateToken(user) {
        return jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );
    }

    static async register({ name, email, password, role }) {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            throw ApiError.conflict('Email is already registered');
        }

        const user = await User.create({
            name,
            email,
            password,
            role: role || 'viewer',
        });

        const token = this.generateToken(user);

        return {
            user: user.toSafeJSON(),
            token,
        };
    }

    static async login({ email, password }) {
        const user = await User.findOne({ where: { email } });

        if (!user) {
            throw ApiError.unauthorized('Invalid email or password');
        }

        if (user.status === 'inactive') {
            throw ApiError.forbidden('Account is deactivated. Contact an administrator.');
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            throw ApiError.unauthorized('Invalid email or password');
        }

        const token = this.generateToken(user);

        return {
            user: user.toSafeJSON(),
            token,
        };
    }
}

module.exports = AuthService;
