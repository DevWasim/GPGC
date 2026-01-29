const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TeacherSemester = sequelize.define('TeacherSemester', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        teacher_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        semester_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    }, {
        tableName: 'teacher_semesters',
        indexes: [
            {
                unique: true,
                fields: ['teacher_id', 'semester_id'],
                name: 'unique_teacher_semester'
            },
        ],
    });

    return TeacherSemester;
};
