const { User, Student, Teacher, Semester, TeacherSemester } = require('./src/models');

async function diagnose() {
    try {
        const students = await Student.findAll({ include: 'user' });
        console.log('--- Students ---');
        students.forEach(s => console.log(`ID: ${s.id}, Name: ${s.user?.name}, SemesterID: ${s.semester_id}`));

        const teachers = await Teacher.findAll({ include: ['user', 'semesters'] });
        console.log('\n--- Teachers ---');
        teachers.forEach(t => {
            console.log(`ID: ${t.id}, Name: ${t.user?.name}, UserID: ${t.user_id}`);
            console.log(`  Assigned Semesters: ${t.semesters.map(s => s.id).join(', ')}`);
        });

        const semesters = await Semester.findAll();
        console.log('\n--- Semesters ---');
        semesters.forEach(s => console.log(`ID: ${s.id}, Name: ${s.name}`));

    } catch (error) {
        console.error('Diagnosis failed:', error);
    }
}

diagnose();
