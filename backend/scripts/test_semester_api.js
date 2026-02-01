/**
 * Test script for semester and subject management
 * Run with: node scripts/test_semester_api.js
 */

const API_BASE = 'http://localhost:5000/api';

async function makeRequest(method, endpoint, data = null, token = null) {
    const headers = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const options = {
        method,
        headers,
    };

    if (data && (method === 'POST' || method === 'PUT')) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const json = await response.json();
    return { status: response.status, data: json };
}

async function runTests() {
    console.log('=== Semester & Subject API Test ===\n');

    // 1. Login as admin
    console.log('1. Logging in as admin...');
    const loginResult = await makeRequest('POST', '/auth/login', {
        email: 'admin@gpgc.edu.pk',
        password: 'admin123'
    });

    if (loginResult.status !== 200) {
        console.error('Login failed:', loginResult.data);
        return;
    }

    // Debug: log the full response to see structure
    console.log('   Login response:', JSON.stringify(loginResult.data, null, 2));

    const token = loginResult.data.data?.tokens?.accessToken;
    console.log('   ✓ Login successful, token:', token ? token.substring(0, 30) + '...' : 'NOT FOUND');

    if (!token) {
        console.error('Token not found in response!');
        return;
    }

    // 2. Get all semesters
    console.log('2. Getting all semesters...');
    const semestersResult = await makeRequest('GET', '/admin/semesters', null, token);
    console.log('   Status:', semestersResult.status);
    console.log('   Semesters:', JSON.stringify(semestersResult.data, null, 2));

    // 3. Create a semester
    console.log('\n3. Creating new semester...');
    const createSemResult = await makeRequest('POST', '/admin/semesters', {
        name: 'Test Semester 1'
    }, token);
    console.log('   Status:', createSemResult.status);
    console.log('   Result:', JSON.stringify(createSemResult.data, null, 2));

    if (createSemResult.status === 201 || createSemResult.status === 200) {
        const semesterId = createSemResult.data.data?.semester?.id;
        console.log('   ✓ Semester created with ID:', semesterId);

        // 4. Update the semester
        console.log('\n4. Updating semester...');
        const updateSemResult = await makeRequest('PUT', `/admin/semesters/${semesterId}`, {
            name: 'Updated Semester 1'
        }, token);
        console.log('   Status:', updateSemResult.status);
        console.log('   Result:', JSON.stringify(updateSemResult.data, null, 2));

        // 5. Add a subject
        console.log('\n5. Adding subject to semester...');
        const createSubjResult = await makeRequest('POST', '/admin/subjects', {
            name: 'Test Subject 1',
            code: 'TS101',
            credit_hours: 3,
            semester_id: semesterId
        }, token);
        console.log('   Status:', createSubjResult.status);
        console.log('   Result:', JSON.stringify(createSubjResult.data, null, 2));

        if (createSubjResult.status === 201 || createSubjResult.status === 200) {
            const subjectId = createSubjResult.data.data?.subject?.id;
            console.log('   ✓ Subject created with ID:', subjectId);

            // 6. Update subject
            console.log('\n6. Updating subject...');
            const updateSubjResult = await makeRequest('PUT', `/admin/subjects/${subjectId}`, {
                name: 'Updated Subject 1',
                code: 'TS102'
            }, token);
            console.log('   Status:', updateSubjResult.status);
            console.log('   Result:', JSON.stringify(updateSubjResult.data, null, 2));

            // 7. Delete subject
            console.log('\n7. Deleting subject...');
            const deleteSubjResult = await makeRequest('DELETE', `/admin/subjects/${subjectId}`, null, token);
            console.log('   Status:', deleteSubjResult.status);
            console.log('   Result:', JSON.stringify(deleteSubjResult.data, null, 2));
        }

        // 8. Create another subject
        console.log('\n8. Adding another subject...');
        const createSubj2Result = await makeRequest('POST', '/admin/subjects', {
            name: 'Final Subject',
            code: 'FS101',
            credit_hours: 4,
            semester_id: semesterId
        }, token);
        console.log('   Status:', createSubj2Result.status);
        console.log('   Result:', JSON.stringify(createSubj2Result.data, null, 2));
    } else {
        console.log('   ✗ Failed to create semester');
    }

    console.log('\n=== Test Complete ===');
}

runTests().catch(console.error);
