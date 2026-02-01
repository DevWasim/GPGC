const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Student = sequelize.define('Student', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
        },
        semester_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        roll_no: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        program: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
    }, {
        tableName: 'students',
        indexes: [
            { fields: ['semester_id'] },
            { fields: ['roll_no'] },
        ],
    });

    return Student;
};
