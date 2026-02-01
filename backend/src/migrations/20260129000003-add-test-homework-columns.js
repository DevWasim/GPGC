'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Add type column to tests table
        await queryInterface.addColumn('tests', 'type', {
            type: Sequelize.ENUM('quiz', 'midterm', 'final', 'assignment'),
            allowNull: false,
            defaultValue: 'quiz' // Temporary default to avoid errors with existing rows
        });

        // Add description column to homeworks table
        await queryInterface.addColumn('homeworks', 'description', {
            type: Sequelize.TEXT,
            allowNull: true,
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('tests', 'type');
        await queryInterface.removeColumn('homeworks', 'description');
    }
};
