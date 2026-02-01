import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, Upload, FileText, Loader, AlertCircle } from 'lucide-react';
import { Card, Button, Table, Modal, Input, Select, FileUpload, Alert } from '../../components';
import TeacherService from '../../services/teacherService';
import './TeacherPages.css';

export default function TestManagement() {
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [tests, setTests] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Filter states
    const [selectedSemester, setSelectedSemester] = useState('');

    // Form data
    const [formData, setFormData] = useState({
        title: '',
        subject_id: '',
        semester_id: '',
        type: 'quiz',
        total_marks: '',
        due_date: '',
    });

    // Fetch initial data
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setLoading(true);
                const dashboardData = await TeacherService.getDashboardStats();
                if (dashboardData.semesters && dashboardData.semesters.length > 0) {
                    setSemesters(dashboardData.semesters);
                    setSelectedSemester(dashboardData.semesters[0].id.toString());
                    // Set default semester for form
                    setFormData(prev => ({ ...prev, semester_id: dashboardData.semesters[0].id.toString() }));
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Failed to load semesters');
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    // Fetch tests and subjects when semester changes
    useEffect(() => {
        if (!selectedSemester) return;

        const fetchData = async () => {
            try {
                setLoading(true);
                // Fetch tests for this semester
                const testsData = await TeacherService.getTests({ semester_id: selectedSemester });
                setTests(testsData.tests || []);

                // Fetch subjects for this semester (for the modal)
                const subjectsData = await TeacherService.getSemesterSubjects(selectedSemester);
                setSubjects(subjectsData.subjects || []);

                setFormData(prev => ({ ...prev, semester_id: selectedSemester }));

            } catch (err) {
                console.error('Error fetching semester data:', err);
                setError('Failed to load tests and subjects');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedSemester]);

    const handleCreateTest = async (e) => {
        e.preventDefault();
        try {
            setCreating(true);
            setError(null);

            // Basic validation
            if (!formData.title || !formData.subject_id || !formData.total_marks || !formData.due_date) {
                setError('Please fill in all required fields');
                setCreating(false);
                return;
            }

            await TeacherService.createTest({
                ...formData,
                semester_id: parseInt(formData.semester_id),
                subject_id: parseInt(formData.subject_id),
                total_marks: parseInt(formData.total_marks)
            });

            setSuccess('Test created successfully!');
            setShowModal(false);

            // Refresh tests
            const testsData = await TeacherService.getTests({ semester_id: selectedSemester });
            setTests(testsData.tests || []);

            // Reset form
            setFormData({
                title: '',
                subject_id: '',
                semester_id: selectedSemester,
                type: 'quiz',
                total_marks: '',
                due_date: '',
            });

            setTimeout(() => setSuccess(null), 3000);

        } catch (err) {
            console.error('Create test failed:', err);
            setError(err.response?.data?.message || 'Failed to create test');
        } finally {
            setCreating(false);
        }
    };

    const columns = [
        { header: 'Title', accessor: 'title' },
        {
            header: 'Subject',
            accessor: 'subject.name',
            render: (row) => row.subject?.name || 'N/A'
        },
        {
            header: 'Type',
            accessor: 'type',
            render: (row) => (
                <span className={`type-badge ${row.type}`}>{row.type.toUpperCase()}</span>
            )
        },
        { header: 'Total Marks', accessor: 'total_marks' },
        {
            header: 'Due Date',
            accessor: 'due_date',
            render: (row) => new Date(row.due_date).toLocaleDateString()
        },
        {
            header: 'Submissions',
            accessor: 'submissionCount',
            render: (row) => (
                <span className="submission-count">
                    {row.submissions?.length || 0}
                </span>
            )
        },
        {
            header: 'Actions',
            accessor: 'actions',
            render: (row) => (
                <div className="action-buttons">
                    <button className="action-btn view" title="View"><Eye size={16} /></button>
                    <button className="action-btn edit" title="Edit"><Edit2 size={16} /></button>
                    <button className="action-btn delete" title="Delete"><Trash2 size={16} /></button>
                </div>
            )
        },
    ];

    const semesterOptions = semesters.map(sem => ({
        value: sem.id.toString(),
        label: sem.name,
    }));

    const subjectOptions = subjects.map(sub => ({
        value: sub.id.toString(),
        label: sub.name,
    }));

    const typeOptions = [
        { value: 'quiz', label: 'Quiz' },
        { value: 'midterm', label: 'Mid Term' },
        { value: 'final', label: 'Final Term' },
        { value: 'assignment', label: 'Assignment' },
    ];

    return (
        <div className="teacher-page">
            <div className="page-header">
                <div>
                    <h1>Tests & Papers</h1>
                    <p>Create and manage tests, quizzes, and assignments</p>
                </div>
                <Button icon={Plus} onClick={() => setShowModal(true)}>
                    Create Test
                </Button>
            </div>

            {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
            {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}

            <Card className="tests-card">
                <div className="filter-bar">
                    <Select
                        label="Semester"
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        options={semesterOptions}
                        disabled={loading}
                    />
                    <div className="test-stats">
                        <span><strong>{tests.length}</strong> Total Tests</span>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <Loader className="animate-spin" size={32} />
                        <p>Loading tests...</p>
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        data={tests}
                        emptyMessage="No tests found in this semester"
                    />
                )}
            </Card>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Create New Test"
                size="md"
                footer={null} // We'll handle footer in form
            >
                <form className="modal-form" onSubmit={handleCreateTest}>
                    <Input
                        label="Test Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g., Mid Term Examination"
                        required
                    />

                    <div className="form-row">
                        <Select
                            label="Semester"
                            value={formData.semester_id}
                            onChange={(e) => setFormData({ ...formData, semester_id: e.target.value })}
                            options={semesterOptions}
                            disabled={true} // Lock to selected semester for simplicity
                        />
                        <Select
                            label="Subject"
                            value={formData.subject_id}
                            onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                            options={subjectOptions}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <Select
                            label="Test Type"
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            options={typeOptions}
                        />
                        <Input
                            label="Total Marks"
                            type="number"
                            value={formData.total_marks}
                            onChange={(e) => setFormData({ ...formData, total_marks: e.target.value })}
                            required
                        />
                    </div>
                    <Input
                        label="Due Date"
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                        required
                    />

                    <div className="modal-actions">
                        <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit" variant="primary" disabled={creating}>
                            {creating ? 'Creating...' : 'Create Test'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
