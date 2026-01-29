require('dotenv').config({ path: '../.env' });
const AdminService = require('../src/services/adminService');
const { sequelize } = require('../src/models');

const verify = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        // 1. Add Semester
        console.log('Adding Semester...');
        const semesterData = { name: 'Fall 2026' };
        // Check if exists first to avoid dupes in this test run if re-run
        // But for "add 1 semester", we'll just create it.
        const semester = await AdminService.createSemester(semesterData);
        console.log('Semester created:', semester.toJSON());

        // 2. Add Subject
        console.log('Adding Subject...');
        const subjectData = {
            name: 'Advanced Agentic Coding',
            code: 'AAC101',
            credit_hours: 4,
            semester_id: semester.id
        };
        const subject = await AdminService.createSubject(subjectData);
        console.log('Subject created:', subject.toJSON());

        console.log('Verification Success!');
        process.exit(0);
    } catch (error) {
        console.error('Verification Failed:', error);
        process.exit(1);
    }
};

verify();
