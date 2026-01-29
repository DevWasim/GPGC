require('dotenv').config();
const mysql = require('mysql2/promise');

async function createDatabase() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
    });

    try {
        const dbName = process.env.DB_NAME || 'gpgc_db';

        // Drop database if exists (for fresh install)
        await connection.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
        console.log(`✓ Dropped existing database: ${dbName}`);

        // Create database
        await connection.query(`CREATE DATABASE \`${dbName}\``);
        console.log(`✓ Created database: ${dbName}`);

        console.log('\n✓ Database setup completed successfully!');
        console.log(`\nNow run: npm run db:migrate && npm run db:seed\n`);
    } catch (error) {
        console.error('Error creating database:', error.message);
        process.exit(1);
    } finally {
        await connection.end();
    }
}

createDatabase();
