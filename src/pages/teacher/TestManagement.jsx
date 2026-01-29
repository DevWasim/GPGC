import { useState } from 'react';
import { Plus, Edit2, Trash2, Eye, Upload, FileText } from 'lucide-react';
import { Card, Button, Table, Modal, Input, Select, FileUpload } from '../../components';
import { mockTests, mockSemesters } from '../../data/mockData';
import './TeacherPages.css';

export default function TestManagement() {
    const [tests, setTests] = useState(mockTests);
    const [showModal, setShowModal] = useState(false);
    const [selectedSemester, setSelectedSemester] = useState('3');

    const [formData, setFormData] = useState({
        title: '',
        subject: '',
        type: '',
        totalMarks: '',
        date: '',
    });

    const filteredTests = tests.filter(t => t.semester === parseInt(selectedSemester));

    const columns = [
        { header: 'Title', accessor: 'title' },
        { header: 'Subject', accessor: 'subject' },
        {
            header: 'Type',
            accessor: 'type',
            render: (row) => (
                <span className={`type-badge ${row.type}`}>{row.type}</span>
            )
        },
        { header: 'Total Marks', accessor: 'totalMarks' },
        { header: 'Date', accessor: 'date' },
        {
            header: 'Status',
            accessor: 'status',
            render: (row) => (
                <span className={`status-badge ${row.status}`}>{row.status}</span>
            )
        },
        {
            header: 'Actions',
            accessor: 'actions',
            render: (row) => (
                <div className="action-buttons">
                    <button className="action-btn view"><Eye size={16} /></button>
                    <button className="action-btn edit"><Edit2 size={16} /></button>
                    <button className="action-btn delete"><Trash2 size={16} /></button>
                </div>
            )
        },
    ];

    const semesterOptions = mockSemesters.slice(0, 3).map(sem => ({
        value: sem.id.toString(),
        label: `Semester ${sem.id}`,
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

            <Card className="tests-card">
                <div className="filter-bar">
                    <Select
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        options={semesterOptions}
                    />
                    <div className="test-stats">
                        <span><strong>{filteredTests.length}</strong> Total Tests</span>
                        <span><strong>{filteredTests.filter(t => t.status === 'active').length}</strong> Active</span>
                    </div>
                </div>

                <Table
                    columns={columns}
                    data={filteredTests}
                    emptyMessage="No tests found"
                />
            </Card>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Create New Test"
                size="md"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button variant="primary">Create Test</Button>
                    </>
                }
            >
                <form className="modal-form">
                    <Input
                        label="Test Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g., Mid Term Examination"
                    />
                    <Input
                        label="Subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="e.g., Data Structures"
                    />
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
                            value={formData.totalMarks}
                            onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                        />
                    </div>
                    <Input
                        label="Date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                    <FileUpload
                        label="Question Paper (Optional)"
                        accept=".pdf,.doc,.docx"
                    />
                </form>
            </Modal>
        </div>
    );
}
