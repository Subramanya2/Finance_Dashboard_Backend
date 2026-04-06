const { fn, col, literal } = require('sequelize');
const { FinancialRecord } = require('../models');

class DashboardService {
    /**
     * Returns total income, total expenses, and net balance.
     */
    static async getSummary() {
        const results = await FinancialRecord.findAll({
            attributes: [
                'type',
                [fn('SUM', col('amount')), 'total'],
                [fn('COUNT', col('id')), 'count'],
            ],
            group: ['type'],
            raw: true,
        });

        let totalIncome = 0;
        let totalExpenses = 0;
        let incomeCount = 0;
        let expenseCount = 0;

        results.forEach((row) => {
            if (row.type === 'income') {
                totalIncome = parseFloat(row.total) || 0;
                incomeCount = parseInt(row.count) || 0;
            } else if (row.type === 'expense') {
                totalExpenses = parseFloat(row.total) || 0;
                expenseCount = parseInt(row.count) || 0;
            }
        });

        return {
            totalIncome,
            totalExpenses,
            netBalance: totalIncome - totalExpenses,
            totalRecords: incomeCount + expenseCount,
            incomeCount,
            expenseCount,
        };
    }

    /**
     * Returns totals grouped by category.
     */
    static async getCategoryBreakdown() {
        const results = await FinancialRecord.findAll({
            attributes: [
                'category',
                'type',
                [fn('SUM', col('amount')), 'total'],
                [fn('COUNT', col('id')), 'count'],
            ],
            group: ['category', 'type'],
            order: [[literal('total'), 'DESC']],
            raw: true,
        });

        // Group by category
        const categories = {};
        results.forEach((row) => {
            if (!categories[row.category]) {
                categories[row.category] = {
                    category: row.category,
                    income: 0,
                    expense: 0,
                    net: 0,
                    count: 0,
                };
            }
            const amount = parseFloat(row.total) || 0;
            const count = parseInt(row.count) || 0;

            if (row.type === 'income') {
                categories[row.category].income = amount;
            } else {
                categories[row.category].expense = amount;
            }
            categories[row.category].count += count;
            categories[row.category].net =
                categories[row.category].income - categories[row.category].expense;
        });

        return Object.values(categories).sort((a, b) => b.count - a.count);
    }

    /**
     * Returns monthly trends for the last 12 months.
     */
    static async getTrends() {
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
        const startDate = twelveMonthsAgo.toISOString().split('T')[0];

        const results = await FinancialRecord.findAll({
            attributes: [
                [fn('strftime', '%Y-%m', col('date')), 'month'],
                'type',
                [fn('SUM', col('amount')), 'total'],
                [fn('COUNT', col('id')), 'count'],
            ],
            where: {
                date: { [require('sequelize').Op.gte]: startDate },
            },
            group: [literal("strftime('%Y-%m', date)"), 'type'],
            order: [[literal("strftime('%Y-%m', date)"), 'ASC']],
            raw: true,
        });

        // Group by month
        const months = {};
        results.forEach((row) => {
            if (!months[row.month]) {
                months[row.month] = {
                    month: row.month,
                    income: 0,
                    expense: 0,
                    net: 0,
                };
            }
            const amount = parseFloat(row.total) || 0;
            if (row.type === 'income') {
                months[row.month].income = amount;
            } else {
                months[row.month].expense = amount;
            }
            months[row.month].net = months[row.month].income - months[row.month].expense;
        });

        return Object.values(months);
    }

    /**
     * Returns the most recent records.
     */
    static async getRecentActivity(limit = 10) {
        const records = await FinancialRecord.findAll({
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
        });

        return records;
    }
}

module.exports = DashboardService;
