const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const HomeworkSubmission = sequelize.define('HomeworkSubmission', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        homework_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        student_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        file_path: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        grade: {
            type: DataTypes.STRING(10),
            allowNull: true,
        },
        submitted_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    }, {
        tableName: 'homework_submissions',
        indexes: [
            {
                unique: true,
                fields: ['homework_id', 'student_id'],
                name: 'unique_hw_submission'
            },
        ],
    });

    return HomeworkSubmission;
};
