const { User } = require('../models');
const ApiError = require('../utils/ApiError');

class UserService {
    static async getAllUsers({ page = 1, limit = 10 }) {
        const offset = (page - 1) * limit;

        const { count, rows } = await User.findAndCountAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset),
        });

        return {
            users: rows,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit),
            },
        };
    }

    static async getUserById(id) {
        const user = await User.findByPk(id, {
            attributes: { exclude: ['password'] },
        });

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        return user;
    }

    static async updateUser(id, updateData) {
        const user = await User.findByPk(id);

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Only allow updating role and status
        const allowedFields = ['name', 'role', 'status'];
        const filteredData = {};
        for (const field of allowedFields) {
            if (updateData[field] !== undefined) {
                filteredData[field] = updateData[field];
            }
        }

        await user.update(filteredData);

        return user.toSafeJSON();
    }

    static async deleteUser(id, requestingUserId) {
        if (id === requestingUserId) {
            throw ApiError.badRequest('You cannot delete your own account');
        }

        const user = await User.findByPk(id);

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        await user.destroy();

        return { message: 'User deleted successfully' };
    }

    static async getProfile(userId) {
        const user = await User.findByPk(userId, {
            attributes: { exclude: ['password'] },
        });

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        return user;
    }
}

module.exports = UserService;
