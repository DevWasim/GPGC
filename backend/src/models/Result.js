const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Result = sequelize.define('Result', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        student_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        semester_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        subject_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        mid_term_marks: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0,
        },
        assignment_marks: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0,
        },
        final_marks: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0,
        },
        total_marks: {
            type: DataTypes.DECIMAL(6, 2),
            allowNull: true,
        },
        percentage: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true,
        },
        grade: {
            type: DataTypes.STRING(5),
            allowNull: true,
        },
    }, {
        tableName: 'results',
        indexes: [
            {
                unique: true,
                fields: ['student_id', 'semester_id', 'subject_id'],
                name: 'unique_result_subject'
            },
            {
                fields: ['subject_id'],
                name: 'idx_results_subject_id'
            }
        ],
    });

    return Result;
};
