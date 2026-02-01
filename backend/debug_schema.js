const { sequelize } = require('./src/models');

async function run() {
    try {
        const [results] = await sequelize.query('DESCRIBE homeworks;');
        console.log('Table Schema:', results);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

run();
