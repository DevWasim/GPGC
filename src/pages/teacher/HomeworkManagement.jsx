import { useState } from 'react';
import { Plus, Eye, FileText, Clock, CheckCircle, Users } from 'lucide-react';
import { Card, Button, Modal, Input, Select, FileUpload, Table } from '../../components';
import { mockHomework, mockSemesters, mockStudents } from '../../data/mockData';
import './TeacherPages.css';

export default function HomeworkManagement() {
    const [homework, setHomework] = useState(mockHomework);
    const [showModal, setShowModal] = useState(false);
    const [showSubmissions, setShowSubmissions] = useState(false);
    const [selectedHomework, setSelectedHomework] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        subject: '',
        description: '',
        dueDate: '',
    });

    const viewSubmissions = (hw) => {
        setSelectedHomework(hw);
        setShowSubmissions(true);
    };

    const submissionColumns = [
        { header: 'Student', accessor: 'name' },
        { header: 'Roll No', accessor: 'rollNo' },
        {
            header: 'Status',
            accessor: 'status',
            render: () => Math.random() > 0.3 ? (
                <span className="status-badge active">Submitted</span>
            ) : (
                <span className="status-badge inactive">Pending</span>
            )
        },
        {
            header: 'Actions',
            accessor: 'actions',
            render: () => (
                <Button variant="ghost" size="sm" icon={Eye}>View</Button>
            )
        },
    ];

    return (
        <div className="teacher-page">
            <div className="page-header">
                <div>
                    <h1>Homework Management</h1>
                    <p>Create and track homework assignments</p>
                </div>
                <Button icon={Plus} onClick={() => setShowModal(true)}>
                    Create Homework
                </Button>
            </div>

            <div className="homework-grid">
                {homework.map(hw => (
                    <Card key={hw.id} className="homework-card" hover>
                        <div className="hw-header">
                            <div className="hw-icon">
                                <FileText size={24} />
                            </div>
                            <span className={`hw-status ${hw.status}`}>{hw.status}</span>
                        </div>
                        <h3 className="hw-title">{hw.title}</h3>
                        <p className="hw-subject">{hw.subject} • Semester {hw.semester}</p>

                        <div className="hw-stats">
                            <div className="hw-stat">
                                <Users size={16} />
                                <span>{hw.submissions}/{hw.total} Submitted</span>
                            </div>
                            <div className="hw-stat">
                                <Clock size={16} />
                                <span>Due: {hw.dueDate}</span>
                            </div>
                        </div>

                        <div className="hw-progress">
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${(hw.submissions / hw.total) * 100}%` }}
                                ></div>
                            </div>
                            <span>{Math.round((hw.submissions / hw.total) * 100)}%</span>
                        </div>

                        <div className="hw-actions">
                            <Button variant="outline" size="sm" onClick={() => viewSubmissions(hw)}>
                                View Submissions
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Create Homework Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Create Homework"
                size="md"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button variant="primary">Create</Button>
                    </>
                }
            >
                <form className="modal-form">
                    <Input
                        label="Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Homework title"
                    />
                    <Input
                        label="Subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Subject name"
                    />
                    <Input
                        label="Due Date"
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    />
                    <FileUpload
                        label="Attachment (Optional)"
                        accept=".pdf,.doc,.docx"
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
                    data={mockStudents.filter(s => s.semester === selectedHomework?.semester)}
                    emptyMessage="No submissions yet"
                />
            </Modal>
        </div>
    );
}
