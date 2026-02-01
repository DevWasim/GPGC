const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Chat = sequelize.define('Chat', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        semester_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        sender_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        receiver_id: {
            type: DataTypes.INTEGER,
            allowNull: true, // null for broadcast messages
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: true, // Can be null if only sending files
        },
        file_url: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        file_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        file_type: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        is_broadcast: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    }, {
        tableName: 'chats',
        indexes: [
            { fields: ['sender_id'] },
            { fields: ['receiver_id'] },
            { fields: ['semester_id'] },
            { fields: ['created_at'] },
        ],
    });

    return Chat;
};
