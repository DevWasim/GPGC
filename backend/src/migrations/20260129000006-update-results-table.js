'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Add new columns
        await queryInterface.addColumn('results', 'subject_id', {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: 'subjects',
                key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
        });
        await queryInterface.addColumn('results', 'mid_term_marks', {
            type: Sequelize.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0,
        });
        await queryInterface.addColumn('results', 'assignment_marks', {
            type: Sequelize.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0,
        });
        await queryInterface.addColumn('results', 'final_marks', {
            type: Sequelize.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0,
        });

        // Update Unique Constraint
        // First drop the existing one
        try {
            await queryInterface.removeConstraint('results', 'unique_result');
        } catch (e) {
            console.log('Constraint unique_result might not exist or already removed');
        }

        // Add new unique constraint
        await queryInterface.addConstraint('results', {
            fields: ['student_id', 'semester_id', 'subject_id'],
            type: 'unique',
            name: 'unique_result_subject',
        });

        // Add index for subject_id
        await queryInterface.addIndex('results', ['subject_id'], { name: 'idx_results_subject_id' });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeConstraint('results', 'unique_result_subject');
        await queryInterface.removeIndex('results', 'idx_results_subject_id');
        await queryInterface.removeColumn('results', 'subject_id');
        await queryInterface.removeColumn('results', 'mid_term_marks');
        await queryInterface.removeColumn('results', 'assignment_marks');
        await queryInterface.removeColumn('results', 'final_marks');

        // formatting note: strictly we should restore the old unique constraint here but for dev it might be fine to leave it
        await queryInterface.addConstraint('results', {
            fields: ['student_id', 'semester_id'],
            type: 'unique',
            name: 'unique_result',
        });
    }
};
