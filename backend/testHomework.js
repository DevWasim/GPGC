const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
const TEACHER_EMAIL = 'teacher@gmail.com';
const TEACHER_PASSWORD = 'teacher123'; // Assuming this is set

async function runTest() {
    try {
        console.log('--- Starting Homework API Test ---');

        // 1. Login
        console.log('1. Logging in...');
        let token;
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: TEACHER_EMAIL,
                password: TEACHER_PASSWORD
            });
            token = loginRes.data.data.tokens.accessToken;
            console.log('   Login successful. Token obtained.');
        } catch (error) {
            console.error('   Login failed. Please ensure teacher@gmail.com / teacher123 exists.');
            console.error('   Error:', error.response ? error.response.data : error.message);
            return;
        }

        const headers = { Authorization: `Bearer ${token}` };

        // 2. Get Semesters
        console.log('\n2. Fetching Semesters...');
        console.log(`   GET ${API_URL}/teacher/semesters`);
        let semesterId;
        let subjectId;

        try {
            const semRes = await axios.get(`${API_URL}/teacher/semesters`, { headers });
            const semesters = semRes.data.data.semesters;
            console.log(`   Found ${semesters.length} semesters.`);

            if (semesters.length === 0) {
                console.error('   No semesters assigned to this teacher. Cannot proceed.');
                console.log('   Please assign a semester to the teacher in the database.');
                return;
            }
            semesterId = semesters[0].id;
            console.log(`   Selected Semester ID: ${semesterId} (${semesters[0].name})`);
        } catch (error) {
            console.error('   Failed to fetch semesters:', error.response ? error.response.data : error.message);
            return;
        }

        // 3. Get Subjects
        console.log('\n3. Fetching Subjects...');
        try {
            const subRes = await axios.get(`${API_URL}/teacher/semesters/${semesterId}/subjects`, { headers });
            const subjects = subRes.data.data.subjects;
            if (subjects.length === 0) {
                console.error('   No subjects found for this semester. Cannot proceed.');
                return;
            }
            subjectId = subjects[0].id;
            console.log(`   Selected Subject ID: ${subjectId} (${subjects[0].name})`);
        } catch (error) {
            console.error('   Failed to fetch subjects:', error.message);
            return;
        }

        // 4. Create Homework
        console.log('\n4. Creating Homework...');
        let createdHomework;
        try {
            const homeworkData = {
                title: 'Test Homework API',
                description: 'This is a test homework created via script.',
                semester_id: semesterId,
                subject_id: subjectId,
                due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0] // Tomorrow
            };
            const createRes = await axios.post(`${API_URL}/teacher/homeworks`, homeworkData, { headers });
            createdHomework = createRes.data.data.homework;
            console.log(`   Homework Created! ID: ${createdHomework.id}, Title: ${createdHomework.title}`);
        } catch (error) {
            console.error('   Failed to create homework:', error.message);
            if (error.response) console.error('   Server Error:', JSON.stringify(error.response.data, null, 2));
            return;
        }

        // 5. Get Homework List
        console.log('\n5. Fetching Homework List...');
        try {
            const listRes = await axios.get(`${API_URL}/teacher/homeworks`, { headers });
            const homeworks = listRes.data.data.homeworks;
            const exists = homeworks.find(h => h.id === createdHomework.id);
            if (exists) {
                console.log('   Verification Successful: Created homework found in list.');
            } else {
                console.error('   Verification Failed: Created homework NOT found in list.');
            }
        } catch (error) {
            console.error('   Failed to fetch homework list:', error.message);
        }

        // 6. Update Homework
        console.log('\n6. Updating Homework...');
        try {
            const updateRes = await axios.put(`${API_URL}/teacher/homeworks/${createdHomework.id}`, {
                title: 'Updated Test Homework API'
            }, { headers });
            console.log(`   Update Successful. New Title: ${updateRes.data.data.homework.title}`);
        } catch (error) {
            console.error('   Failed to update homework:', error.message);
        }

        // 7. Verify Submissions (Empty)
        console.log('\n7. Verifying Submissions access...');
        try {
            const getRes = await axios.get(`${API_URL}/teacher/homeworks/${createdHomework.id}`, { headers });
            const submissions = getRes.data.data.homework.submissions;
            console.log(`   Submissions count: ${submissions ? submissions.length : 0} (Expected 0)`);
        } catch (error) {
            console.error('   Failed to fetch homework details:', error.message);
        }

        // 8. Delete Homework
        console.log('\n8. Deleting Homework...');
        try {
            await axios.delete(`${API_URL}/teacher/homeworks/${createdHomework.id}`, { headers });
            console.log('   Homework Deleted Successfully.');
        } catch (error) {
            console.error('   Failed to delete homework:', error.message);
        }

        // 9. Verify Deletion
        try {
            await axios.get(`${API_URL}/teacher/homeworks/${createdHomework.id}`, { headers });
            console.error('   Verification Failed: Deleted homework should not be found.');
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log('   Verification Successful: Homework Not Found (404) as expected.');
            } else {
                console.error('   Error checking deletion:', error.message);
            }
        }

        console.log('\n--- Test Completed Successfully ---');

    } catch (error) {
        console.error('\n--- Test Failed ---');
        console.error(error.message);
    }
}

runTest();
