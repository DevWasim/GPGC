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
            allowNull: true, // null for group messages
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
    }, {
        tableName: 'chats',
        indexes: [
            { fields: ['sender_id'] },
            { fields: ['receiver_id'] },
            { fields: ['created_at'] },
        ],
    });

    return Chat;
};
