const { Op } = require('sequelize');
const { FinancialRecord, User } = require('../models');
const ApiError = require('../utils/ApiError');

class RecordService {
    static async createRecord(data, userId) {
        const record = await FinancialRecord.create({
            ...data,
            userId,
        });

        return record;
    }

    static async getAllRecords(filters = {}) {
        const {
            type,
            category,
            startDate,
            endDate,
            minAmount,
            maxAmount,
            search,
            page = 1,
            limit = 10,
            sortBy = 'date',
            order = 'DESC',
        } = filters;

        const where = {};

        if (type) {
            where.type = type;
        }

        if (category) {
            where.category = { [Op.like]: `%${category}%` };
        }

        if (startDate || endDate) {
            where.date = {};
            if (startDate) where.date[Op.gte] = startDate;
            if (endDate) where.date[Op.lte] = endDate;
        }

        if (minAmount || maxAmount) {
            where.amount = {};
            if (minAmount) where.amount[Op.gte] = parseFloat(minAmount);
            if (maxAmount) where.amount[Op.lte] = parseFloat(maxAmount);
        }

        if (search) {
            where.description = { [Op.like]: `%${search}%` };
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);
        const validSortFields = ['date', 'amount', 'type', 'category', 'createdAt'];
        const sortField = validSortFields.includes(sortBy) ? sortBy : 'date';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const { count, rows } = await FinancialRecord.findAndCountAll({
            where,
            include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
            order: [[sortField, sortOrder]],
            limit: parseInt(limit),
            offset,
        });

        return {
            records: rows,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / parseInt(limit)),
            },
        };
    }

    static async getRecordById(id) {
        const record = await FinancialRecord.findByPk(id, {
            include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
        });

        if (!record) {
            throw ApiError.notFound('Financial record not found');
        }

        return record;
    }

    static async updateRecord(id, data) {
        const record = await FinancialRecord.findByPk(id);

        if (!record) {
            throw ApiError.notFound('Financial record not found');
        }

        const allowedFields = ['amount', 'type', 'category', 'date', 'description'];
        const filteredData = {};
        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                filteredData[field] = data[field];
            }
        }

        await record.update(filteredData);

        return record;
    }

    static async deleteRecord(id) {
        const record = await FinancialRecord.findByPk(id);

        if (!record) {
            throw ApiError.notFound('Financial record not found');
        }

        await record.destroy(); // soft delete via paranoid

        return { message: 'Record deleted successfully' };
    }
}

module.exports = RecordService;
