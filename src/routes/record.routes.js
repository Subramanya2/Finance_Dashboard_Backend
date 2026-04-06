const express = require('express');
const { body, param, query } = require('express-validator');
const RecordController = require('../controllers/record.controller');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const validate = require('../middleware/validate');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     FinancialRecord:
 *       type: object
 *       required: [amount, type, category, date]
 *       properties:
 *         amount:
 *           type: number
 *           format: float
 *           example: 1500.50
 *         type:
 *           type: string
 *           enum: [income, expense]
 *         category:
 *           type: string
 *           example: Salary
 *         date:
 *           type: string
 *           format: date
 *           example: "2024-01-15"
 *         description:
 *           type: string
 *           example: Monthly salary payment
 */

/**
 * @swagger
 * /api/records:
 *   post:
 *     tags: [Financial Records]
 *     summary: Create a new financial record (Admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FinancialRecord'
 *     responses:
 *       201:
 *         description: Record created
 *       400:
 *         description: Validation error
 *       403:
 *         description: Forbidden
 */
router.post(
    '/',
    authenticate,
    authorize('admin'),
    [
        body('amount')
            .notEmpty().withMessage('Amount is required')
            .isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
        body('type')
            .notEmpty().withMessage('Type is required')
            .isIn(['income', 'expense']).withMessage('Type must be income or expense'),
        body('category')
            .trim().notEmpty().withMessage('Category is required')
            .isLength({ min: 2, max: 50 }).withMessage('Category must be 2-50 characters'),
        body('date')
            .notEmpty().withMessage('Date is required')
            .isDate().withMessage('Must be a valid date (YYYY-MM-DD)'),
        body('description').optional().trim(),
    ],
    validate,
    RecordController.createRecord
);

/**
 * @swagger
 * /api/records:
 *   get:
 *     tags: [Financial Records]
 *     summary: List financial records with filters and pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: minAmount
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxAmount
 *         schema:
 *           type: number
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [date, amount, type, category, createdAt]
 *           default: date
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *     responses:
 *       200:
 *         description: Paginated list of records
 */
router.get(
    '/',
    authenticate,
    authorize('admin', 'analyst', 'viewer'),
    [
        query('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
        query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
        query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
        query('startDate').optional().isDate().withMessage('Start date must be valid (YYYY-MM-DD)'),
        query('endDate').optional().isDate().withMessage('End date must be valid (YYYY-MM-DD)'),
        query('minAmount').optional().isFloat({ gt: 0 }).withMessage('Min amount must be positive'),
        query('maxAmount').optional().isFloat({ gt: 0 }).withMessage('Max amount must be positive'),
    ],
    validate,
    RecordController.getAllRecords
);

/**
 * @swagger
 * /api/records/{id}:
 *   get:
 *     tags: [Financial Records]
 *     summary: Get a single financial record
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Record details
 *       404:
 *         description: Record not found
 */
router.get(
    '/:id',
    authenticate,
    authorize('admin', 'analyst', 'viewer'),
    [param('id').isUUID().withMessage('Invalid record ID format')],
    validate,
    RecordController.getRecordById
);

/**
 * @swagger
 * /api/records/{id}:
 *   put:
 *     tags: [Financial Records]
 *     summary: Update a financial record (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FinancialRecord'
 *     responses:
 *       200:
 *         description: Record updated
 *       404:
 *         description: Record not found
 */
router.put(
    '/:id',
    authenticate,
    authorize('admin'),
    [
        param('id').isUUID().withMessage('Invalid record ID format'),
        body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
        body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
        body('category').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Category must be 2-50 characters'),
        body('date').optional().isDate().withMessage('Must be a valid date (YYYY-MM-DD)'),
        body('description').optional().trim(),
    ],
    validate,
    RecordController.updateRecord
);

/**
 * @swagger
 * /api/records/{id}:
 *   delete:
 *     tags: [Financial Records]
 *     summary: Soft delete a financial record (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Record deleted (soft)
 *       404:
 *         description: Record not found
 */
router.delete(
    '/:id',
    authenticate,
    authorize('admin'),
    [param('id').isUUID().withMessage('Invalid record ID format')],
    validate,
    RecordController.deleteRecord
);

module.exports = router;
