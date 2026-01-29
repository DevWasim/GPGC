const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const AdminLog = sequelize.define('AdminLog', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        admin_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        action: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        entity_type: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        entity_id: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        details: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        ip_address: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        user_agent: {
            type: DataTypes.STRING,
            allowNull: true,
        }
    }, {
        tableName: 'admin_logs',
        underscored: true,
    });

    return AdminLog;
};
