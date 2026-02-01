'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Helper to safely add column (ignores if exists)
        const safeAddColumn = async (table, column, options) => {
            try {
                await queryInterface.addColumn(table, column, options);
                console.log(`Added column ${table}.${column}`);
            } catch (error) {
                if (error.original && error.original.code === 'ER_DUP_FIELDNAME') {
                    console.log(`Column ${table}.${column} already exists, skipping...`);
                } else {
                    throw error;
                }
            }
        };

        // Add roll_no column to students table
        await safeAddColumn('students', 'roll_no', {
            type: Sequelize.STRING(50),
            allowNull: true,
            unique: true,
        });

        // Add program column to students table
        await safeAddColumn('students', 'program', {
            type: Sequelize.STRING(100),
            allowNull: true,
        });

        // Add code column to subjects table
        await safeAddColumn('subjects', 'code', {
            type: Sequelize.STRING(20),
            allowNull: true,
        });

        // Add credit_hours column to subjects table
        await safeAddColumn('subjects', 'credit_hours', {
            type: Sequelize.INTEGER,
            allowNull: true,
            defaultValue: 3,
        });

        // Create admin_logs table if not exists
        const tableExists = await queryInterface.showAllTables().then(tables =>
            tables.includes('admin_logs')
        );

        if (!tableExists) {
            await queryInterface.createTable('admin_logs', {
                id: {
                    type: Sequelize.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                },
                admin_id: {
                    type: Sequelize.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'users',
                        key: 'id',
                    },
                    onUpdate: 'CASCADE',
                    onDelete: 'CASCADE',
                },
                action: {
                    type: Sequelize.STRING(100),
                    allowNull: false,
                },
                entity_type: {
                    type: Sequelize.STRING(50),
                    allowNull: true,
                },
                entity_id: {
                    type: Sequelize.STRING(50),
                    allowNull: true,
                },
                details: {
                    type: Sequelize.TEXT,
                    allowNull: true,
                },
                ip_address: {
                    type: Sequelize.STRING(50),
                    allowNull: true,
                },
                user_agent: {
                    type: Sequelize.STRING(500),
                    allowNull: true,
                },
                created_at: {
                    type: Sequelize.DATE,
                    allowNull: false,
                },
                updated_at: {
                    type: Sequelize.DATE,
                    allowNull: false,
                },
            });

            // Add indexes for admin_logs
            await queryInterface.addIndex('admin_logs', ['admin_id'], { name: 'idx_admin_logs_admin_id' });
            await queryInterface.addIndex('admin_logs', ['created_at'], { name: 'idx_admin_logs_created_at' });
            await queryInterface.addIndex('admin_logs', ['entity_type'], { name: 'idx_admin_logs_entity_type' });
            console.log('Created admin_logs table');
        } else {
            console.log('admin_logs table already exists, skipping...');
        }

        // Try to add index for roll_no in students (may fail if exists)
        try {
            await queryInterface.addIndex('students', ['roll_no'], { name: 'idx_students_roll_no' });
        } catch (error) {
            console.log('Index idx_students_roll_no may already exist, skipping...');
        }
    },

    async down(queryInterface, Sequelize) {
        // Remove indexes first (ignore errors)
        try { await queryInterface.removeIndex('students', 'idx_students_roll_no'); } catch (e) { }
        try { await queryInterface.removeIndex('admin_logs', 'idx_admin_logs_entity_type'); } catch (e) { }
        try { await queryInterface.removeIndex('admin_logs', 'idx_admin_logs_created_at'); } catch (e) { }
        try { await queryInterface.removeIndex('admin_logs', 'idx_admin_logs_admin_id'); } catch (e) { }

        // Drop admin_logs table
        try { await queryInterface.dropTable('admin_logs'); } catch (e) { }

        // Remove columns (ignore errors)
        try { await queryInterface.removeColumn('subjects', 'credit_hours'); } catch (e) { }
        try { await queryInterface.removeColumn('subjects', 'code'); } catch (e) { }
        try { await queryInterface.removeColumn('students', 'program'); } catch (e) { }
        try { await queryInterface.removeColumn('students', 'roll_no'); } catch (e) { }
    },
};
