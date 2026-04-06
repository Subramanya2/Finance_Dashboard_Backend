const express = require('express');
const { query } = require('express-validator');
const DashboardController = require('../controllers/dashboard.controller');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const validate = require('../middleware/validate');

const router = express.Router();

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get financial summary (total income, expenses, net balance)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Financial summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalIncome:
 *                   type: number
 *                 totalExpenses:
 *                   type: number
 *                 netBalance:
 *                   type: number
 *                 totalRecords:
 *                   type: integer
 */
router.get(
    '/summary',
    authenticate,
    authorize('admin', 'analyst'),
    DashboardController.getSummary
);

/**
 * @swagger
 * /api/dashboard/category-breakdown:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get category-wise income and expense totals
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category breakdown
 */
router.get(
    '/category-breakdown',
    authenticate,
    authorize('admin', 'analyst'),
    DashboardController.getCategoryBreakdown
);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get monthly income/expense trends (last 12 months)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly trends
 */
router.get(
    '/trends',
    authenticate,
    authorize('admin', 'analyst'),
    DashboardController.getTrends
);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get most recent financial records
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Recent activity
 */
router.get(
    '/recent',
    authenticate,
    authorize('admin', 'analyst'),
    [query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1-50')],
    validate,
    DashboardController.getRecentActivity
);

module.exports = router;
