const { sequelize } = require('./src/models');

async function checkTable() {
    try {
        const [results] = await sequelize.query('DESCRIBE tests;');
        console.log(results);
    } catch (error) {
        console.error('Check failed:', error);
    }
}

checkTable();
