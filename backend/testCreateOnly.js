const axios = require('axios');
const fs = require('fs');

const API_URL = 'http://localhost:5000/api';
const TEACHER_EMAIL = 'teacher@gmail.com';
const TEACHER_PASSWORD = 'teacher123';

async function run() {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: TEACHER_EMAIL,
            password: TEACHER_PASSWORD
        });
        const token = loginRes.data.data.tokens.accessToken;

        console.log('Creating Homework...');
        const homeworkData = {
            title: 'Debug Homework',
            description: 'Testing creation',
            semester_id: 1,
            subject_id: 2,
            due_date: '2026-02-01'
        };

        try {
            await axios.post(`${API_URL}/teacher/homeworks`, homeworkData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Success!');
        } catch (error) {
            console.error('Failed!');
            const errorInfo = error.response ? JSON.stringify(error.response.data, null, 2) : error.message;
            fs.writeFileSync('error_log.json', errorInfo);
            console.log('Error logged to error_log.json');
        }

    } catch (err) {
        console.error('Setup failed:', err.message);
    }
}

run();
