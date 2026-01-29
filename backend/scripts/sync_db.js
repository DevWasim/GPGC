require('dotenv').config({ path: '../.env' });
const { sequelize } = require('../src/models');

const syncDb = async () => {
    try {
        console.log('Authenticating...');
        await sequelize.authenticate();
        console.log('Authentication successful.');

        console.log('Syncing database...');
        // Sync specific models to avoid issues with others
        const { Subject, AdminLog, Semester } = require('../src/models');
        await Semester.sync({ alter: true });
        await Subject.sync({ alter: true });
        await AdminLog.sync({ alter: true });
        console.log('Database synced successfully.');

        process.exit(0);
    } catch (error) {
        console.error('Error syncing database:', error);
        process.exit(1);
    }
};

syncDb();
