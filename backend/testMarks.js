const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
const TEACHER_EMAIL = 'teacher@gmail.com';
const TEACHER_PASSWORD = 'teacher123';

async function run() {
    console.log('--- Starting Marks API Test ---');
    try {
        console.log('1. Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: TEACHER_EMAIL,
            password: TEACHER_PASSWORD
        });
        const token = loginRes.data.data.tokens.accessToken;
        console.log('   Login successful.');

        const semesterId = 1;
        const subjectId = 2; // Assuming subjects exist

        console.log('2. Fetching Marks (Initial)...');
        const getRes = await axios.get(`${API_URL}/teacher/marks`, {
            params: { semester_id: semesterId, subject_id: subjectId },
            headers: { Authorization: `Bearer ${token}` }
        });
        const students = getRes.data.data.students;
        console.log(`   Fetched ${students.length} students.`);
        if (students.length > 0) {
            console.log('   Sample Student:', students[0].name, '- Grade:', students[0].grade);
        }

        if (students.length > 0) {
            const studentId = students[0].id;
            console.log(`3. Saving Marks for Student ID ${studentId}...`);
            const marksData = {
                semester_id: semesterId,
                subject_id: subjectId,
                marks: [
                    {
                        student_id: studentId,
                        midterm: 45,
                        assignments: 25,
                        final: 90
                    }
                ]
            };

            await axios.post(`${API_URL}/teacher/marks`, marksData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('   Marks saved successfully.');

            console.log('4. Verifying Saved Marks...');
            const verifyRes = await axios.get(`${API_URL}/teacher/marks`, {
                params: { semester_id: semesterId, subject_id: subjectId },
                headers: { Authorization: `Bearer ${token}` }
            });
            const updatedStudent = verifyRes.data.data.students.find(s => s.id === studentId);
            console.log('   Updated Student:', updatedStudent.name);
            console.log('   Midterm:', updatedStudent.midterm);
            console.log('   Assignments:', updatedStudent.assignments);
            console.log('   Final:', updatedStudent.final);
            console.log('   Total:', updatedStudent.total);
            console.log('   Grade:', updatedStudent.grade);

            if (parseFloat(updatedStudent.midterm) === 45 && parseFloat(updatedStudent.final) === 90) {
                console.log('   PASS: Marks verified correctly.');
            } else {
                console.log('   FAIL: Marks do not match.');
            }
        } else {
            console.log('   Skipping save test (no students found).');
        }

        console.log('--- Test Completed Successfully ---');

    } catch (error) {
        console.error('Test Failed:', error.response ? error.response.data : error.message);
    }
}

run();
