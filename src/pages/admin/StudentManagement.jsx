import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, Mail, Phone, ToggleLeft, ToggleRight } from 'lucide-react';
import { Button, Table, Modal, Input, Select, Alert } from '../../components';
import AdminService from '../../services/adminService';
import './Management.css';

export default function StudentManagement() {
    const [students, setStudents] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSemester, setFilterSemester] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        rollNo: '',
        program: '',
        semester: '',
        phone: '',
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [usersData, semestersData] = await Promise.all([
                AdminService.getUsers({ role: 'student' }),
                AdminService.getSemesters()
            ]);
            setStudents(usersData.users);
            setSemesters(semestersData.semesters);
        } catch (err) {
            console.error('Failed to load data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredStudents = students.filter(student => {
        const studentSemId = student.studentProfile?.semester?.id || student.studentProfile?.semester_id;
        const matchesSearch =
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (student.studentProfile?.roll_no || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSemester = !filterSemester || studentSemId === parseInt(filterSemester);
        return matchesSearch && matchesSemester;
    });

    const columns = [
        {
            header: 'Student',
            accessor: 'name',
            render: (row) => (
                <div className="user-cell">
                    <div className="user-avatar student">{row.name.charAt(0)}</div>
                    <div className="user-info">
                        <span className="user-name">{row.name}</span>
                        <span className="user-email">{row.studentProfile?.roll_no || 'N/A'}</span>
                    </div>
                </div>
            )
        },
        { header: 'Email', accessor: 'email' },
        {
            header: 'Program',
            accessor: 'program',
            render: (row) => row.studentProfile?.program || 'N/A'
        },
        {
            header: 'Semester',
            accessor: 'semester',
            render: (row) => {
                const semName = row.studentProfile?.semester?.name || row.studentProfile?.semester_id;
                return <span className="semester-badge single">{semName ? `${semName}` : 'N/A'}</span>;
            }
        },
        {
            header: 'Status',
            accessor: 'status',
            render: (row) => (
                <button
                    className={`status-toggle ${row.status}`}
                    onClick={() => { }} // Status toggle API not yet implemented in frontend service
                >
                    {row.status === 'active' ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                    <span>{row.status}</span>
                </button>
            )
        },
        {
            header: 'Actions',
            accessor: 'actions',
            render: (row) => (
                <div className="action-buttons">
                    <button className="action-btn edit" onClick={() => handleEdit(row)}>
                        <Edit2 size={16} />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDeleteClick(row)}>
                        <Trash2 size={16} />
                    </button>
                </div>
            )
        },
    ];

    const handleAdd = () => {
        setEditingStudent(null);
        setFormData({ name: '', email: '', password: '', rollNo: '', program: '', semester: '', phone: '' });
        setShowModal(true);
    };

    const handleEdit = (student) => {
        setEditingStudent(student);
        setFormData({
            name: student.name,
            email: student.email,
            rollNo: student.studentProfile?.roll_no || '',
            program: student.studentProfile?.program || '',
            semester: student.studentProfile?.semester_id?.toString() || '',
            phone: '', // Phone not stored on User yet
        });
        setShowModal(true);
    };

    const handleDeleteClick = (student) => {
        setSelectedStudent(student);
        setShowDeleteConfirm(true);
    };

    const handleDelete = async () => {
        try {
            await AdminService.deleteUser(selectedStudent.id);
            setStudents(students.filter(s => s.id !== selectedStudent.id));
            setShowDeleteConfirm(false);
            setSelectedStudent(null);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingStudent) {
                await AdminService.updateUser(editingStudent.id, {
                    name: formData.name,
                    email: formData.email,
                    semester_id: parseInt(formData.semester),
                    roll_no: formData.rollNo,
                    program: formData.program,
                });
                fetchData();
            } else {
                await AdminService.createUser({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: 'student',
                    roll_no: formData.rollNo,
                    program: formData.program,
                    semester_id: parseInt(formData.semester),
                });
                fetchData();
            }
            setShowModal(false);
        } catch (err) {
            console.error(err);
        }
    };

    const programOptions = [
        { value: 'BS Computer Science', label: 'BS Computer Science' },
        { value: 'BS Information Technology', label: 'BS Information Technology' },
        { value: 'BS Mathematics', label: 'BS Mathematics' },
        { value: 'BS Physics', label: 'BS Physics' },
        { value: 'BS Chemistry', label: 'BS Chemistry' },
        { value: 'BS English', label: 'BS English' },
    ];

    const semesterOptions = semesters.map(sem => ({
        value: sem.id.toString(),
        label: sem.name,
    }));

    return (
        <div className="management-page">
            <div className="page-header">
                <div>
                    <h1>Student Management</h1>
                    <p>Manage student enrollment and semester assignments</p>
                </div>
                <Button icon={Plus} onClick={handleAdd}>
                    Add Student
                </Button>
            </div>

            <div className="management-toolbar">
                <div className="search-filter">
                    <div className="search-input">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select
                        value={filterSemester}
                        onChange={(e) => setFilterSemester(e.target.value)}
                        options={[{ value: '', label: 'All Semesters' }, ...semesterOptions]}
                        className="filter-select"
                    />
                </div>
                <div className="toolbar-stats">
                    <span className="stat-item">
                        <strong>{students.length}</strong> Total Students
                    </span>
                    <span className="stat-item">
                        <strong>{students.filter(s => s.status === 'active').length}</strong> Active
                    </span>
                </div>
            </div>

            <div className="table-wrapper">
                <Table
                    columns={columns}
                    data={filteredStudents}
                    pagination={{
                        currentPage: 1,
                        totalPages: 1,
                        from: 1,
                        to: filteredStudents.length,
                        total: filteredStudents.length,
                        onPageChange: () => { },
                    }}
                />
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingStudent ? 'Edit Student' : 'Add New Student'}
                size="md"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowModal(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSubmit}>
                            {editingStudent ? 'Update' : 'Add Student'}
                        </Button>
                    </>
                }
            >
                <form className="modal-form" onSubmit={handleSubmit}>
                    <Input
                        label="Full Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter full name"
                        required
                    />
                    <Input
                        label="Roll Number"
                        value={formData.rollNo}
                        onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                        placeholder="e.g. BSCS-2024-001"
                        required
                    />
                    <Input
                        label="Email Address"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Enter email address"
                        icon={Mail}
                        required
                    />
                    {!editingStudent && (
                        <Input
                            label="Password"
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder="Enter password"
                            required
                        />
                    )}
                    <Input
                        label="Phone Number"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Enter phone number"
                        icon={Phone}
                    />
                    <Select
                        label="Program"
                        value={formData.program}
                        onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                        options={programOptions}
                        placeholder="Select program"
                        required
                    />
                    <Select
                        label="Semester"
                        value={formData.semester}
                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                        options={semesterOptions}
                        placeholder="Select semester"
                        required
                    />
                </form>
            </Modal>

            {/* Delete Confirmation */}
            <Modal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                title="Delete Student"
                size="sm"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Delete
                        </Button>
                    </>
                }
            >
                <Alert
                    type="warning"
                    message={`Are you sure you want to delete "${selectedStudent?.name}"? This action cannot be undone.`}
                />
            </Modal>
        </div>
    );
}
