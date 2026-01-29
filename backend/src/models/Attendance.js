const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Attendance = sequelize.define('Attendance', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        student_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        subject_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('present', 'absent'),
            allowNull: false,
        },
        marked_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    }, {
        tableName: 'attendance',
        indexes: [
            {
                unique: true,
                fields: ['student_id', 'subject_id', 'date'],
                name: 'unique_attendance'
            },
            { fields: ['date'] },
        ],
    });

    return Attendance;
};
