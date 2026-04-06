require('dotenv').config();

const { sequelize, User, FinancialRecord } = require('./src/models');

const sampleRecords = [
    { amount: 5000.00, type: 'income', category: 'Salary', date: '2026-01-15', description: 'Monthly salary - January' },
    { amount: 2500.00, type: 'income', category: 'Salary', date: '2026-02-15', description: 'Monthly salary - February' },
    { amount: 5000.00, type: 'income', category: 'Salary', date: '2026-03-15', description: 'Monthly salary - March' },
    { amount: 1200.00, type: 'income', category: 'Freelance', date: '2026-01-20', description: 'Web development project' },
    { amount: 800.00, type: 'income', category: 'Freelance', date: '2026-02-28', description: 'Logo design work' },
    { amount: 300.00, type: 'income', category: 'Investment', date: '2026-03-01', description: 'Dividend payment' },
    { amount: 1500.00, type: 'expense', category: 'Rent', date: '2026-01-01', description: 'January rent' },
    { amount: 1500.00, type: 'expense', category: 'Rent', date: '2026-02-01', description: 'February rent' },
    { amount: 1500.00, type: 'expense', category: 'Rent', date: '2026-03-01', description: 'March rent' },
    { amount: 200.00, type: 'expense', category: 'Utilities', date: '2026-01-10', description: 'Electricity bill' },
    { amount: 180.00, type: 'expense', category: 'Utilities', date: '2026-02-10', description: 'Water & internet' },
    { amount: 220.00, type: 'expense', category: 'Utilities', date: '2026-03-10', description: 'Electricity & gas' },
    { amount: 350.00, type: 'expense', category: 'Groceries', date: '2026-01-05', description: 'Weekly grocery shopping' },
    { amount: 420.00, type: 'expense', category: 'Groceries', date: '2026-02-12', description: 'Monthly grocery run' },
    { amount: 280.00, type: 'expense', category: 'Groceries', date: '2026-03-08', description: 'Grocery supplies' },
    { amount: 150.00, type: 'expense', category: 'Transport', date: '2026-01-18', description: 'Monthly bus pass' },
    { amount: 75.00, type: 'expense', category: 'Entertainment', date: '2026-02-14', description: 'Movie night & dinner' },
    { amount: 500.00, type: 'expense', category: 'Healthcare', date: '2026-03-20', description: 'Doctor visit & prescription' },
    { amount: 2000.00, type: 'income', category: 'Bonus', date: '2026-03-30', description: 'Quarterly performance bonus' },
    { amount: 100.00, type: 'expense', category: 'Subscriptions', date: '2026-01-25', description: 'Software subscriptions' },
];

async function seed() {
    try {
        console.log('🌱 Seeding database...\n');

        // Force sync to reset database
        await sequelize.sync({ force: true });
        console.log('   ├─ Tables created');

        // Create users
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@finance-app.com',
            password: 'admin123',
            role: 'admin',
            status: 'active',
        });

        const analyst = await User.create({
            name: 'Jane Analyst',
            email: 'analyst@finance-app.com',
            password: 'analyst123',
            role: 'analyst',
            status: 'active',
        });

        const viewer = await User.create({
            name: 'Bob Viewer',
            email: 'viewer@finance-app.com',
            password: 'viewer123',
            role: 'viewer',
            status: 'active',
        });

        console.log('   ├─ Users created:');
        console.log(`   │  ├─ Admin:   admin@finance-app.com   / admin123`);
        console.log(`   │  ├─ Analyst: analyst@finance-app.com / analyst123`);
        console.log(`   │  └─ Viewer:  viewer@finance-app.com  / viewer123`);

        // Create financial records (all by admin)
        for (const record of sampleRecords) {
            await FinancialRecord.create({ ...record, userId: admin.id });
        }

        console.log(`   └─ ${sampleRecords.length} financial records created`);
        console.log('\n✅ Seed completed successfully!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    }
}

seed();
