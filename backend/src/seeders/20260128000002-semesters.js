'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('semesters', [
            { name: 'Semester 1', created_at: new Date(), updated_at: new Date() },
            { name: 'Semester 2', created_at: new Date(), updated_at: new Date() },
            { name: 'Semester 3', created_at: new Date(), updated_at: new Date() },
            { name: 'Semester 4', created_at: new Date(), updated_at: new Date() },
            { name: 'Semester 5', created_at: new Date(), updated_at: new Date() },
            { name: 'Semester 6', created_at: new Date(), updated_at: new Date() },
            { name: 'Semester 7', created_at: new Date(), updated_at: new Date() },
            { name: 'Semester 8', created_at: new Date(), updated_at: new Date() },
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('semesters', null, {});
    },
};
