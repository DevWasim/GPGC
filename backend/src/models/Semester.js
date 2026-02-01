const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Semester = sequelize.define('Semester', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
    }, {
        tableName: 'semesters',
    });

    return Semester;
};
