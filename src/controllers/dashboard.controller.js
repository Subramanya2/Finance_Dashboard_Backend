const DashboardService = require('../services/dashboard.service');

class DashboardController {
    static async getSummary(req, res, next) {
        try {
            const summary = await DashboardService.getSummary();

            res.status(200).json({
                success: true,
                data: summary,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getCategoryBreakdown(req, res, next) {
        try {
            const breakdown = await DashboardService.getCategoryBreakdown();

            res.status(200).json({
                success: true,
                data: breakdown,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getTrends(req, res, next) {
        try {
            const trends = await DashboardService.getTrends();

            res.status(200).json({
                success: true,
                data: trends,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getRecentActivity(req, res, next) {
        try {
            const { limit } = req.query;
            const records = await DashboardService.getRecentActivity(limit);

            res.status(200).json({
                success: true,
                data: records,
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = DashboardController;
