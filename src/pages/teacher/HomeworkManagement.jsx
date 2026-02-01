import { useState, useEffect } from 'react';
import { Plus, Eye, FileText, Clock, CheckCircle, Users, Trash2, Edit } from 'lucide-react';
import { Card, Button, Modal, Input, Select, Table } from '../../components';
import api from '../../utils/api';
import './TeacherPages.css';
import { toast } from 'react-hot-toast'; // Assuming you have this or generic alert

export default function HomeworkManagement() {
    const [homework, setHomework] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showSubmissions, setShowSubmissions] = useState(false);
    const [selectedHomework, setSelectedHomework] = useState(null);
    const [submissionData, setSubmissionData] = useState([]);

    // Dropdown data
    const [semesters, setSemesters] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        semester_id: '',
        subject_id: '',
        description: '',
        due_date: '',
    });

    // Fetch initial data
    useEffect(() => {
        fetchHomeworks();
        fetchSemesters();
    }, []);

    // Fetch subjects when semester changes
    useEffect(() => {
        if (formData.semester_id) {
            fetchSubjects(formData.semester_id);
        } else {
            setSubjects([]);
        }
    }, [formData.semester_id]);

    const fetchHomeworks = async () => {
        try {
            const res = await api.get('/teacher/homeworks');
            if (res.data.success) {
                setHomework(res.data.data.homeworks);
            }
        } catch (error) {
            console.error('Error fetching homeworks:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSemesters = async () => {
        try {
            const res = await api.get('/teacher/semesters');
            if (res.data.success) {
                setSemesters(res.data.data.semesters);
            }
        } catch (error) {
            console.error('Error fetching semesters:', error);
        }
    };

    const fetchSubjects = async (semesterId) => {
        try {
            const res = await api.get(`/teacher/semesters/${semesterId}/subjects`);
            if (res.data.success) {
                setSubjects(res.data.data.subjects);
            }
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const handleOpenModal = (hw = null) => {
        if (hw) {
            setIsEditing(true);
            setFormData({
                id: hw.id,
                title: hw.title,
                semester_id: hw.semester_id,
                subject_id: hw.subject_id,
                description: hw.description || '',
                due_date: hw.due_date,
            });
            // Trigger subject fetch for existing semester
            fetchSubjects(hw.semester_id);
        } else {
            setIsEditing(false);
            setFormData({
                title: '',
                semester_id: '',
                subject_id: '',
                description: '',
                due_date: '',
            });
            setSubjects([]);
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await api.put(`/teacher/homeworks/${formData.id}`, formData);
                // toast.success('Homework updated successfully');
            } else {
                await api.post('/teacher/homeworks', formData);
                // toast.success('Homework created successfully');
            }
            setShowModal(false);
            fetchHomeworks();
        } catch (error) {
            console.error('Error saving homework:', error);
            // toast.error('Failed to save homework');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this homework?')) return;
        try {
            await api.delete(`/teacher/homeworks/${id}`);
            fetchHomeworks();
        } catch (error) {
            console.error('Error deleting homework:', error);
        }
    };

    const viewSubmissions = async (hw) => {
        setSelectedHomework(hw);
        try {
            // Re-fetch specific homework to get latest submissions
            const res = await api.get(`/teacher/homeworks/${hw.id}`);
            if (res.data.success) {
                // The backend returns homework with submissions included
                setSubmissionData(res.data.data.homework.submissions || []);
                setShowSubmissions(true);
            }
        } catch (error) {
            console.error('Error fetching submissions:', error);
        }
    };

    const submissionColumns = [
        {
            header: 'Student',
            accessor: 'student.user.name',
            render: (row) => row.student?.user?.name || 'Unknown'
        },
        {
            header: 'Roll No',
            accessor: 'student.roll_no',
            render: (row) => row.student?.roll_no
        },
        {
            header: 'Submitted At',
            accessor: 'submitted_at',
            render: (row) => new Date(row.submitted_at).toLocaleDateString()
        },
        {
            header: 'File',
            accessor: 'file_path',
            render: (row) => row.file_path ? (
                <a href={row.file_path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    View File
                </a>
            ) : 'No File'
        }
    ];

    if (loading) return <div>Loading...</div>;

    return (
        <div className="teacher-page">
            <div className="page-header">
                <div>
                    <h1>Homework Management</h1>
                    <p>Create and track homework assignments</p>
                </div>
                <Button icon={Plus} onClick={() => handleOpenModal()}>
                    Create Homework
                </Button>
            </div>

            <div className="homework-grid">
                {homework.length === 0 ? (
                    <p>No homework assignments found.</p>
                ) : (
                    homework.map(hw => (
                        <Card key={hw.id} className="homework-card" hover>
                            <div className="hw-header">
                                <div className="hw-icon">
                                    <FileText size={24} />
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="ghost" size="sm" icon={Edit} onClick={() => handleOpenModal(hw)} />
                                    <Button variant="ghost" size="sm" icon={Trash2} className="text-red-500" onClick={() => handleDelete(hw.id)} />
                                </div>
                            </div>
                            <h3 className="hw-title">{hw.title}</h3>
                            <p className="hw-subject">{hw.subject?.name} • {hw.semester?.name}</p>

                            <div className="hw-stats">
                                <div className="hw-stat">
                                    <Users size={16} />
                                    <span>{hw.submissionCount || 0} Submitted</span>
                                </div>
                                <div className="hw-stat">
                                    <Clock size={16} />
                                    <span>Due: {hw.due_date}</span>
                                </div>
                            </div>

                            <div className="hw-actions">
                                <Button variant="outline" size="sm" onClick={() => viewSubmissions(hw)}>
                                    View Submissions
                                </Button>
                            </div>
                        </Card>
                    ))
                )}
            </div>

            {/* Create/Edit Homework Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={isEditing ? "Edit Homework" : "Create Homework"}
                size="md"
                footer={
                    <>
                        <Button variant="ghost" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button variant="primary" onClick={handleSubmit}>{isEditing ? 'Update' : 'Create'}</Button>
                    </>
                }
            >
                <form className="modal-form" onSubmit={handleSubmit}>
                    <Input
                        label="Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Homework title"
                        required
                    />
                    <Select
                        label="Semester"
                        value={formData.semester_id}
                        onChange={(e) => setFormData({ ...formData, semester_id: e.target.value })}
                        options={semesters.map(s => ({ value: s.id, label: s.name }))}
                        required
                    />
                    <Select
                        label="Subject"
                        value={formData.subject_id}
                        onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                        options={subjects.map(s => ({ value: s.id, label: s.name }))}
                        disabled={!formData.semester_id}
                        required
                    />
                    <Input
                        label="Description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Description (optional)"
                        textarea
                    />
                    <Input
                        label="Due Date"
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                        required
                    />
                </form>
            </Modal>

            {/* Submissions Modal */}
            <Modal
                isOpen={showSubmissions}
                onClose={() => setShowSubmissions(false)}
                title={`Submissions - ${selectedHomework?.title}`}
                size="lg"
            >
                <Table
                    columns={submissionColumns}
                    data={submissionData}
                    emptyMessage="No submissions yet"
                />
            </Modal>
        </div>
    );
}
