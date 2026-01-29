'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Create Users table
        await queryInterface.createTable('users', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            name: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            email: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true,
            },
            password: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            role: {
                type: Sequelize.ENUM('admin', 'teacher', 'student'),
                allowNull: false,
            },
            status: {
                type: Sequelize.ENUM('active', 'inactive'),
                defaultValue: 'active',
            },
            refresh_token: {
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

        // Add indexes for users
        await queryInterface.addIndex('users', ['email'], { name: 'idx_users_email' });
        await queryInterface.addIndex('users', ['role'], { name: 'idx_users_role' });

        // Create Semesters table
        await queryInterface.createTable('semesters', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            name: {
                type: Sequelize.STRING(50),
                allowNull: false,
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

        // Create Teachers table
        await queryInterface.createTable('teachers', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                unique: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            designation: {
                type: Sequelize.STRING(100),
                allowNull: false,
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

        await queryInterface.addIndex('teachers', ['user_id'], { name: 'idx_teachers_user_id' });

        // Create Students table
        await queryInterface.createTable('students', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                unique: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            semester_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'semesters',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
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

        await queryInterface.addIndex('students', ['user_id'], { name: 'idx_students_user_id' });
        await queryInterface.addIndex('students', ['semester_id'], { name: 'idx_students_semester_id' });

        // Create TeacherSemesters table (junction table)
        await queryInterface.createTable('teacher_semesters', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            teacher_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'teachers',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            semester_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'semesters',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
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

        await queryInterface.addConstraint('teacher_semesters', {
            fields: ['teacher_id', 'semester_id'],
            type: 'unique',
            name: 'unique_teacher_semester',
        });

        // Create Subjects table
        await queryInterface.createTable('subjects', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            name: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            semester_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'semesters',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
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

        await queryInterface.addIndex('subjects', ['semester_id'], { name: 'idx_subjects_semester_id' });

        // Create Attendance table
        await queryInterface.createTable('attendance', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            student_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'students',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            subject_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'subjects',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            date: {
                type: Sequelize.DATEONLY,
                allowNull: false,
            },
            status: {
                type: Sequelize.ENUM('present', 'absent'),
                allowNull: false,
            },
            marked_by: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'teachers',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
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

        await queryInterface.addConstraint('attendance', {
            fields: ['student_id', 'subject_id', 'date'],
            type: 'unique',
            name: 'unique_attendance',
        });
        await queryInterface.addIndex('attendance', ['date'], { name: 'idx_attendance_date' });

        // Create Tests table
        await queryInterface.createTable('tests', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            title: {
                type: Sequelize.STRING(200),
                allowNull: false,
            },
            subject_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'subjects',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            semester_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'semesters',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            total_marks: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            created_by: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'teachers',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            },
            due_date: {
                type: Sequelize.DATE,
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

        await queryInterface.addIndex('tests', ['subject_id'], { name: 'idx_tests_subject_id' });
        await queryInterface.addIndex('tests', ['semester_id'], { name: 'idx_tests_semester_id' });
        await queryInterface.addIndex('tests', ['created_by'], { name: 'idx_tests_created_by' });

        // Create TestSubmissions table
        await queryInterface.createTable('test_submissions', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            test_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'tests',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            student_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'students',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            obtained_marks: {
                type: Sequelize.DECIMAL(5, 2),
                allowNull: false,
                defaultValue: 0,
            },
            submitted_at: {
                type: Sequelize.DATE,
                allowNull: false,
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

        await queryInterface.addConstraint('test_submissions', {
            fields: ['test_id', 'student_id'],
            type: 'unique',
            name: 'unique_test_submission',
        });

        // Create Homeworks table
        await queryInterface.createTable('homeworks', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            title: {
                type: Sequelize.STRING(200),
                allowNull: false,
            },
            subject_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'subjects',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            semester_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'semesters',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            due_date: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            created_by: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'teachers',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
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

        await queryInterface.addIndex('homeworks', ['subject_id'], { name: 'idx_homeworks_subject_id' });
        await queryInterface.addIndex('homeworks', ['semester_id'], { name: 'idx_homeworks_semester_id' });
        await queryInterface.addIndex('homeworks', ['created_by'], { name: 'idx_homeworks_created_by' });

        // Create HomeworkSubmissions table
        await queryInterface.createTable('homework_submissions', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            homework_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'homeworks',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            student_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'students',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            file_path: {
                type: Sequelize.STRING(500),
                allowNull: true,
            },
            submitted_at: {
                type: Sequelize.DATE,
                allowNull: false,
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

        await queryInterface.addConstraint('homework_submissions', {
            fields: ['homework_id', 'student_id'],
            type: 'unique',
            name: 'unique_homework_submission',
        });

        // Create Results table
        await queryInterface.createTable('results', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            student_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'students',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            semester_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'semesters',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            total_marks: {
                type: Sequelize.DECIMAL(6, 2),
                allowNull: false,
            },
            percentage: {
                type: Sequelize.DECIMAL(5, 2),
                allowNull: false,
            },
            grade: {
                type: Sequelize.STRING(10),
                allowNull: false,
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

        await queryInterface.addIndex('results', ['student_id'], { name: 'idx_results_student_id' });
        await queryInterface.addIndex('results', ['semester_id'], { name: 'idx_results_semester_id' });

        // Create Chats table
        await queryInterface.createTable('chats', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            semester_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'semesters',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            sender_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            receiver_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            message: {
                type: Sequelize.TEXT,
                allowNull: false,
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

        await queryInterface.addIndex('chats', ['semester_id'], { name: 'idx_chats_semester_id' });
        await queryInterface.addIndex('chats', ['sender_id'], { name: 'idx_chats_sender_id' });

        // Create AdminLog table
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
                type: Sequelize.STRING,
                allowNull: false,
            },
            entity_type: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            entity_id: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            details: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            ip_address: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            user_agent: {
                type: Sequelize.STRING,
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

        await queryInterface.addIndex('admin_logs', ['admin_id'], { name: 'idx_admin_logs_admin_id' });
    },

    async down(queryInterface, Sequelize) {
        // Drop tables in reverse order (respecting foreign keys)
        await queryInterface.dropTable('admin_logs');
        await queryInterface.dropTable('chats');
        await queryInterface.dropTable('results');
        await queryInterface.dropTable('homework_submissions');
        await queryInterface.dropTable('homeworks');
        await queryInterface.dropTable('test_submissions');
        await queryInterface.dropTable('tests');
        await queryInterface.dropTable('attendance');
        await queryInterface.dropTable('subjects');
        await queryInterface.dropTable('teacher_semesters');
        await queryInterface.dropTable('students');
        await queryInterface.dropTable('teachers');
        await queryInterface.dropTable('semesters');
        await queryInterface.dropTable('users');
    },
};
