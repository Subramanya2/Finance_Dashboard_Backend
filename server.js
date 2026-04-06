require('dotenv').config();

const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Sync database (creates tables if they don't exist)
        await sequelize.sync({ alter: false });
        console.log('✅ Database connected and synced');

        app.listen(PORT, () => {
            console.log(`\n🚀 Finance Dashboard API Server`);
            console.log(`   ├─ Server:  http://localhost:${PORT}`);
            console.log(`   ├─ API:     http://localhost:${PORT}/api`);
            console.log(`   ├─ Docs:    http://localhost:${PORT}/api-docs`);
            console.log(`   ├─ Health:  http://localhost:${PORT}/api/health`);
            console.log(`   └─ Env:     ${process.env.NODE_ENV || 'development'}\n`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
