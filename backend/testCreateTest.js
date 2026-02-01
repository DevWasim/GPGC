const { User, Test } = require('./src/models');
const axios = require('axios');
const { generateAccessToken } = require('./src/utils/jwtUtils');

async function testCreateTest() {
    try {
        const user = await User.findOne({ where: { email: 'teacher@gmail.com' } });
        const token = generateAccessToken({
            id: user.id,
            email: user.email,
            role: user.role
        });

        const testData = {
            title: 'Diagnostic Test',
            subject_id: 1, // Theory Of Automata
            semester_id: 4, // Semester 4
            type: 'quiz',
            total_marks: 10,
            due_date: new Date().toISOString().split('T')[0]
        };

        const response = await axios.post('http://localhost:5000/api/teacher/tests', testData, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Test Created Successfully:', response.data);

        // Clean up
        await Test.destroy({ where: { id: response.data.data.test.id } });
        console.log('Test Deleted (Cleanup)');

    } catch (error) {
        console.error('Test Creation Failed:', error.response ? error.response.data : error.message);
    }
}

testCreateTest();
