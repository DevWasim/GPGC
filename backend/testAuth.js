const { User, sequelize } = require('./src/models');
const bcrypt = require('bcryptjs');
const { generateAccessToken } = require('./src/utils/jwtUtils');
const axios = require('axios');

async function testAuth() {
    try {
        // 1. Reset Password
        const hashedPassword = await bcrypt.hash('teacher123', 10);
        await User.update({ password: hashedPassword }, { where: { email: 'teacher@gmail.com' } });
        console.log('Password reset to teacher123');

        // 2. Login (Simulate)
        // Ideally we call the API, but let's just generate a token to test the ENDPOINT
        const user = await User.findOne({ where: { email: 'teacher@gmail.com' } });
        const token = generateAccessToken({
            id: user.id,
            email: user.email,
            role: user.role
        });
        console.log('Generated Token:', token);

        // 3. Call Dashboard API
        try {
            const response = await axios.get('http://localhost:5000/api/teacher/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Dashboard Access Success!');
            console.log('Data:', response.data);
        } catch (apiError) {
            console.error('Dashboard Access Failed:', apiError.response ? apiError.response.status : apiError.message);
            if (apiError.response) console.error('Response Data:', apiError.response.data);
        }

    } catch (error) {
        console.error('Test failed:', error);
    }
}

testAuth();
