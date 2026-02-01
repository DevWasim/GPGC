/**
 * Test teacher dashboard API
 * Run with: node scripts/test_teacher_dashboard.js
 */

const API_BASE = 'http://localhost:5000/api';

async function makeRequest(method, endpoint, data = null, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = { method, headers };
    if (data) options.body = JSON.stringify(data);

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    return { status: response.status, data: await response.json() };
}

async function runTests() {
    console.log('=== Teacher Dashboard API Test ===\n');

    // First, we need a teacher user. Let's create one or use existing
    console.log('1. Logging in as admin to create/get teacher...');
    const adminLogin = await makeRequest('POST', '/auth/login', {
        email: 'admin@gpgc.edu.pk',
        password: 'admin123'
    });

    if (adminLogin.status !== 200) {
        console.error('Admin login failed:', adminLogin.data);
        return;
    }

    const adminToken = adminLogin.data.data?.tokens?.accessToken;
    console.log('   ✓ Admin login successful\n');

    // Check if a teacher exists
    console.log('2. Checking for existing teachers...');
    const usersResult = await makeRequest('GET', '/admin/users?role=teacher', null, adminToken);
    console.log('   Teachers found:', usersResult.data.data?.users?.length || 0);

    let teacherEmail = 'testteacher@gpgc.edu.pk';
    let teacherPassword = 'teacher123';

    if (!usersResult.data.data?.users?.length) {
        console.log('\n3. Creating a test teacher...');
        const createResult = await makeRequest('POST', '/admin/users', {
            name: 'Test Teacher',
            email: teacherEmail,
            password: teacherPassword,
            role: 'teacher',
            designation: 'Lecturer'
        }, adminToken);

        if (createResult.status === 201) {
            console.log('   ✓ Teacher created');
        } else {
            console.log('   Create result:', createResult.data);
        }
    } else {
        // Use existing teacher
        teacherEmail = usersResult.data.data.users[0].email;
        console.log('   Using existing teacher:', teacherEmail);
    }

    // Login as teacher
    console.log('\n4. Logging in as teacher...');
    const teacherLogin = await makeRequest('POST', '/auth/login', {
        email: teacherEmail,
        password: teacherPassword
    });

    if (teacherLogin.status !== 200) {
        // Try with the existing teacher's email but we don't know password
        console.log('   Could not login with test credentials. Teachers exist but we need to assign semesters.');
        console.log('   Creating a new teacher with known credentials...');

        // Create new teacher
        const newTeacherEmail = 'demo.teacher.' + Date.now() + '@gpgc.edu.pk';
        await makeRequest('POST', '/admin/users', {
            name: 'Demo Teacher',
            email: newTeacherEmail,
            password: 'teacher123',
            role: 'teacher',
            designation: 'Lecturer'
        }, adminToken);

        const newLogin = await makeRequest('POST', '/auth/login', {
            email: newTeacherEmail,
            password: 'teacher123'
        });

        if (newLogin.status !== 200) {
            console.error('Failed to login as new teacher:', newLogin.data);
            return;
        }

        const teacherToken = newLogin.data.data?.tokens?.accessToken;
        console.log('   ✓ New teacher logged in\n');

        // Test dashboard
        console.log('5. Testing teacher dashboard endpoint...');
        const dashResult = await makeRequest('GET', '/teacher/dashboard', null, teacherToken);
        console.log('   Status:', dashResult.status);
        console.log('   Dashboard data:', JSON.stringify(dashResult.data, null, 2));
        return;
    }

    const teacherToken = teacherLogin.data.data?.tokens?.accessToken;
    console.log('   ✓ Teacher logged in\n');

    // Test dashboard endpoint
    console.log('5. Testing teacher dashboard endpoint...');
    const dashResult = await makeRequest('GET', '/teacher/dashboard', null, teacherToken);
    console.log('   Status:', dashResult.status);
    console.log('   Dashboard data:', JSON.stringify(dashResult.data, null, 2));

    console.log('\n=== Test Complete ===');
}

runTests().catch(console.error);
