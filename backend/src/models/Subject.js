const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Subject = sequelize.define('Subject', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        code: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        credit_hours: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 3,
            validate: {
                min: 1,
                max: 6
            }
        },
        semester_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    }, {
        tableName: 'subjects',
        indexes: [
            { fields: ['semester_id'] },
        ],
    });

    return Subject;
};
