const { Teacher, Semester, TeacherSemester } = require('./src/models');

async function assignSemesters() {
    try {
        const teacher = await Teacher.findByPk(1);
        if (!teacher) {
            console.log('Teacher not found');
            return;
        }

        const semesters = await Semester.findAll();
        const semesterIds = semesters.map(s => s.id);

        await teacher.addSemesters(semesterIds);
        console.log(`Assigned teacher ${teacher.id} to semesters: ${semesterIds.join(', ')}`);

    } catch (error) {
        console.error('Assignment failed:', error);
    }
}

assignSemesters();
