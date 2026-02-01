
const http = require('http');

const users = [
    { email: 'teacher@gmail.com', password: 'password' },
    { email: 'teacher@gmail.com', password: 'teacher' },
    { email: 'teacher@gmail.com', password: '123456' },
    { email: 'teacher@gmail.com', password: 'admin123' },
    { email: 'student@gmail.com', password: 'password' },
    { email: 'student@gmail.com', password: 'student' },
];

function check(creds) {
    const data = JSON.stringify(creds);
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    const req = http.request(options, (res) => {
        let body = '';
        res.on('data', c => body += c);
        res.on('end', () => {
            if (res.statusCode === 200) {
                console.log(`SUCCESS: ${creds.email} / ${creds.password}`);
            } else {
                // console.log(`Failed: ${creds.email} / ${creds.password}`);
            }
        });
    });

    req.on('error', e => console.error(e.message));
    req.write(data);
    req.end();
}

users.forEach(u => check(u));
