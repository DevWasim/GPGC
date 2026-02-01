import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, Mail, Phone, Calendar } from 'lucide-react';
import { Button, Table, Modal, Input, Select, Alert } from '../../components';
import AdminService from '../../services/adminService';
import './Management.css';

export default function TeacherManagement() {
    const [teachers, setTeachers] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        department: '',
        designation: '',
        phone: '',
        semesters: [],
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [usersData, semestersData] = await Promise.all([
                AdminService.getUsers({ role: 'teacher' }),
                AdminService.getSemesters()
            ]);
            setTeachers(usersData.users);
            setSemesters(semestersData.semesters);
        } catch (err) {
            setError('Failed to load data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredTeachers = teachers.filter(teacher =>
        teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (teacher.teacherProfile?.designation || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        {
            header: 'Teacher',
            accessor: 'name',
            render: (row) => (
                <div className="user-cell">
                    <div className="user-avatar">{row.name.charAt(0)}</div>
                    <div className="user-info">
                        <span className="user-name">{row.name}</span>
                        <span className="user-email">{row.email}</span>
                    </div>
                </div>
            )
        },
        // { header: 'Department', accessor: 'department' }, // removed as backend doesn't support it yet
        {
            header: 'Designation',
            accessor: 'designation',
            render: (row) => row.teacherProfile?.designation || 'N/A'
        },
        {
            header: 'Semesters',
            accessor: 'semesters',
            render: (row) => (
                <div className="semester-badges">
                    {/* Fetching assigned semesters is a separate call, skipping for list view optimization or fetching later */}
                    <span className="semester-badge">View Details</span>
                </div>
            )
        },
        {
            header: 'Status',
            accessor: 'status',
            render: (row) => (
                <span className={`status-badge ${row.status}`}>
                    {row.status}
                </span>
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
        setEditingTeacher(null);
        setFormData({ name: '', email: '', password: '', department: '', designation: '', phone: '', semesters: [] });
        setShowModal(true);
    };

    const handleDeleteClick = (teacher) => {
        setSelectedTeacher(teacher);
        setShowDeleteConfirm(true);
    };

    const handleDelete = async () => {
        if (!selectedTeacher) return;
        try {
            await AdminService.deleteUser(selectedTeacher.id);
            fetchData();
            setShowDeleteConfirm(false);
            setSelectedTeacher(null);
        } catch (err) {
            console.error('Failed to delete teacher', err);
            // Optional: setError('Failed to delete teacher');
        }
    };

    const handleEdit = async (teacher) => {
        setEditingTeacher(teacher);
        // Fetch teacher's assigned semesters
        let assignedSemesters = [];
        try {
            // Check if teacher has teacherProfile (migth be missing if just created)
            if (teacher.teacherProfile?.id) {
                const res = await AdminService.getTeacherSemesters(teacher.teacherProfile.id);
                // Safe check
                assignedSemesters = (res?.semesters || []).map(s => s.id);
            }
        } catch (err) {
            console.error('Failed to fetch assignments', err);
        }

        setFormData({
            name: teacher.name,
            email: teacher.email,
            department: '', // Backend doesn't store dept on user yet
            designation: teacher.teacherProfile?.designation || '',
            phone: '',
            semesters: assignedSemesters,
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            let userId;
            let teacherId;

            if (editingTeacher) {
                userId = editingTeacher.id;
                teacherId = editingTeacher.teacherProfile?.id;

                console.log('Updating teacher:', { userId, formData });
                await AdminService.updateUser(userId, {
                    name: formData.name,
                    email: formData.email,
                    designation: formData.designation,
                });
            } else {
                const userData = {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: 'teacher',
                    designation: formData.designation,
                };
                console.log('Creating teacher with data:', userData);

                const newUser = await AdminService.createUser(userData);
                userId = newUser.id;
                teacherId = newUser.teacherProfile?.id;
                console.log('Teacher created:', newUser);
            }

            // Handle Semester Assignments
            if (teacherId) {
                // Get current assignments to diff
                let currentSemesters = [];
                if (editingTeacher) {
                    try {
                        const res = await AdminService.getTeacherSemesters(teacherId);
                        currentSemesters = (res?.semesters || []).map(s => s.id);
                    } catch (err) { console.error(err); }
                }

                const newSemesters = formData.semesters;
                const toAdd = newSemesters.filter(id => !currentSemesters.includes(id));
                const toRemove = currentSemesters.filter(id => !newSemesters.includes(id));

                await Promise.all([
                    ...toAdd.map(semId => AdminService.assignTeacherToSemester({ teacher_id: teacherId, semester_id: semId })),
                    ...toRemove.map(semId => AdminService.removeTeacherFromSemester({ teacher_id: teacherId, semester_id: semId }))
                ]);
            }

            fetchData();
            setShowModal(false);
        } catch (err) {
            console.error('Teacher submit error:', err);
            const errorMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || err.message || 'Failed to save teacher';
            setError(errorMsg);
        }
    };

    const departmentOptions = [
        { value: 'Computer Science', label: 'Computer Science' },
    ];

    const designationOptions = [
        { value: 'Professor', label: 'Professor' },
        { value: 'Associate Professor', label: 'Associate Professor' },
        { value: 'Assistant Professor', label: 'Assistant Professor' },
        { value: 'Lecturer', label: 'Lecturer' },
    ];

    return (
        <div className="management-page">
            <div className="page-header">
                <div>
                    <h1>Teacher Management</h1>
                    <p>Manage faculty members and their semester assignments</p>
                </div>
                <Button icon={Plus} onClick={handleAdd}>
                    Add Teacher
                </Button>
            </div>

            <div className="management-toolbar">
                <div className="search-filter">
                    <div className="search-input">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search teachers..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" icon={Filter}>
                        Filter
                    </Button>
                </div>
                <div className="toolbar-stats">
                    <span className="stat-item">
                        <strong>{teachers.length}</strong> Total Teachers
                    </span>
                    <span className="stat-item">
                        <strong>{teachers.filter(t => t.status === 'active').length}</strong> Active
                    </span>
                </div>
            </div>

            <div className="table-wrapper">
                <Table
                    columns={columns}
                    data={filteredTeachers}
                    pagination={{
                        currentPage: 1,
                        totalPages: 1,
                        from: 1,
                        to: filteredTeachers.length,
                        total: filteredTeachers.length,
                        onPageChange: () => { },
                    }}
                />
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}
                size="md"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowModal(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSubmit}>
                            {editingTeacher ? 'Update' : 'Add Teacher'}
                        </Button>
                    </>
                }
            >
                <form className="modal-form" onSubmit={handleSubmit}>
                    {error && (
                        <div style={{ color: 'red', marginBottom: '1rem', padding: '0.75rem', background: '#fee2e2', borderRadius: '6px', fontSize: '0.9rem' }}>
                            {error}
                        </div>
                    )}
                    <Input
                        label="Full Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter full name"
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
                    {!editingTeacher && (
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
                        label="Department"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        options={departmentOptions}
                        placeholder="Select department"
                        required
                    />
                    <Select
                        label="Designation"
                        value={formData.designation}
                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        options={designationOptions}
                        placeholder="Select designation"
                        required
                    />
                    <div className="semester-select">
                        <label className="semester-label">
                            Assigned Semesters
                            <span className="hint">Select multiple semesters</span>
                        </label>
                        <div className="semester-checkboxes">
                            {semesters.map(sem => (
                                <label key={sem.id} className="semester-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={formData.semesters.includes(sem.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setFormData({ ...formData, semesters: [...formData.semesters, sem.id] });
                                            } else {
                                                setFormData({ ...formData, semesters: formData.semesters.filter(s => s !== sem.id) });
                                            }
                                        }}
                                    />
                                    <span>{sem.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation */}
            <Modal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                title="Delete Teacher"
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
                    message={`Are you sure you want to delete "${selectedTeacher?.name}"? This action cannot be undone.`}
                />
            </Modal>
        </div>
    );
}
