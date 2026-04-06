const RecordService = require('../services/record.service');

class RecordController {
    static async createRecord(req, res, next) {
        try {
            const record = await RecordService.createRecord(req.body, req.user.id);

            res.status(201).json({
                success: true,
                message: 'Financial record created successfully',
                data: record,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getAllRecords(req, res, next) {
        try {
            const result = await RecordService.getAllRecords(req.query);

            res.status(200).json({
                success: true,
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getRecordById(req, res, next) {
        try {
            const record = await RecordService.getRecordById(req.params.id);

            res.status(200).json({
                success: true,
                data: record,
            });
        } catch (error) {
            next(error);
        }
    }

    static async updateRecord(req, res, next) {
        try {
            const record = await RecordService.updateRecord(req.params.id, req.body);

            res.status(200).json({
                success: true,
                message: 'Financial record updated successfully',
                data: record,
            });
        } catch (error) {
            next(error);
        }
    }

    static async deleteRecord(req, res, next) {
        try {
            const result = await RecordService.deleteRecord(req.params.id);

            res.status(200).json({
                success: true,
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = RecordController;
