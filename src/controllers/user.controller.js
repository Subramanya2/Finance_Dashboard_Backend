const UserService = require('../services/user.service');

class UserController {
    static async getAllUsers(req, res, next) {
        try {
            const { page, limit } = req.query;
            const result = await UserService.getAllUsers({ page, limit });

            res.status(200).json({
                success: true,
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getUserById(req, res, next) {
        try {
            const user = await UserService.getUserById(req.params.id);

            res.status(200).json({
                success: true,
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }

    static async updateUser(req, res, next) {
        try {
            const user = await UserService.updateUser(req.params.id, req.body);

            res.status(200).json({
                success: true,
                message: 'User updated successfully',
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }

    static async deleteUser(req, res, next) {
        try {
            const result = await UserService.deleteUser(req.params.id, req.user.id);

            res.status(200).json({
                success: true,
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getProfile(req, res, next) {
        try {
            const user = await UserService.getProfile(req.user.id);

            res.status(200).json({
                success: true,
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = UserController;
