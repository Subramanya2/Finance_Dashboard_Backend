const sequelize = require('../config/database');
const User = require('./User');
const FinancialRecord = require('./FinancialRecord');

// Associations
User.hasMany(FinancialRecord, {
    foreignKey: 'userId',
    as: 'records',
    onDelete: 'CASCADE',
});

FinancialRecord.belongsTo(User, {
    foreignKey: 'userId',
    as: 'creator',
});

module.exports = {
    sequelize,
    User,
    FinancialRecord,
};
