const { sequelize } = require('./src/models');

async function checkSubmissionsTable() {
    try {
        const [results] = await sequelize.query('DESCRIBE test_submissions;');
        console.log(results);
    } catch (error) {
        console.error('Check failed:', error);
    }
}

checkSubmissionsTable();
