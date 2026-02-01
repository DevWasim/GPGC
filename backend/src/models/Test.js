const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Test = sequelize.define('Test', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        title: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },
        subject_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        semester_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        type: {
            type: DataTypes.ENUM('quiz', 'midterm', 'final', 'assignment'),
            allowNull: false,
        },
        total_marks: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        due_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        created_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    }, {
        tableName: 'tests',
    });

    return Test;
};
