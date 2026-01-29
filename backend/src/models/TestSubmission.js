const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TestSubmission = sequelize.define('TestSubmission', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        test_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        student_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        obtained_marks: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        submitted_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
        graded_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    }, {
        tableName: 'test_submissions',
        indexes: [
            {
                unique: true,
                fields: ['test_id', 'student_id'],
                name: 'unique_test_submission'
            },
        ],
    });

    return TestSubmission;
};
