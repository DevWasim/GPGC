const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Homework = sequelize.define('Homework', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        title: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        subject_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        semester_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        due_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        created_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    }, {
        tableName: 'homeworks',
    });

    return Homework;
};
