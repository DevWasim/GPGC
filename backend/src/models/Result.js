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
                fields: ['student_id', 'semester_id'],
                name: 'unique_result'
            },
        ],
    });

    return Result;
};
