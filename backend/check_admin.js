const { sequelize } = require('./src/models');
const User = require('./src/models/User')(sequelize);

async function check() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        try {
            const users = await User.findAll();
            console.log('Users found:', users.length);
            users.forEach(u => console.log(`- ${u.email} (${u.role}) status:${u.status}`));
        } catch (e) {
            console.error('Error querying users:', e.message);
        }

    } catch (e) {
        console.error('Connection failed:', e);
    } finally {
        await sequelize.close();
    }
}

check();
