'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('teachers', 'department', {
            type: Sequelize.STRING(100),
            allowNull: true,
        });
        await queryInterface.addColumn('teachers', 'phone', {
            type: Sequelize.STRING(20),
            allowNull: true,
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('teachers', 'department');
        await queryInterface.removeColumn('teachers', 'phone');
    }
};
