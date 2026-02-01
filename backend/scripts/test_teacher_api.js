/**
 * Test script for teacher creation
 * Run with: node scripts/test_teacher_api.js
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
    console.log('=== Teacher Creation API Test ===\n');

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

    const token = loginResult.data.data?.tokens?.accessToken;
    console.log('   ✓ Login successful\n');

    // 2. Create a teacher
    console.log('2. Creating teacher...');
    const teacherData = {
        name: 'Test Teacher',
        email: 'testteacher' + Date.now() + '@example.com',
        password: 'password123',
        role: 'teacher',
        designation: 'Lecturer'
    };
    console.log('   Sending data:', JSON.stringify(teacherData, null, 2));

    const createResult = await makeRequest('POST', '/admin/users', teacherData, token);
    console.log('   Status:', createResult.status);
    console.log('   Result:', JSON.stringify(createResult.data, null, 2));

    if (createResult.status === 201 || createResult.status === 200) {
        console.log('   ✓ Teacher created successfully!');
    } else {
        console.log('   ✗ Failed to create teacher');
        console.log('   Error details:', createResult.data);
    }

    console.log('\n=== Test Complete ===');
}

runTests().catch(console.error);
