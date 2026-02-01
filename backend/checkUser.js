const { User } = require('./src/models');

async function checkUser() {
    try {
        const user = await User.findOne({ where: { email: 'teacher@gmail.com' } });
        if (user) {
            console.log(`ID: ${user.id}`);
            console.log(`Name: ${user.name}`);
            console.log(`Email: ${user.email}`);
            console.log(`Role: ${user.role}`); // Crucial
            console.log(`Status: ${user.status}`);
        } else {
            console.log('User not found');
        }
    } catch (error) {
        console.error('Check failed:', error);
    }
}

checkUser();
