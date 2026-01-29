import { useState } from 'react';
import { Upload, Clock, CheckCircle, FileText, Eye } from 'lucide-react';
import { Card, Button, Modal, FileUpload } from '../../components';
import { mockHomework } from '../../data/mockData';
import './StudentPages.css';

export default function StudentHomework() {
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [selectedHw, setSelectedHw] = useState(null);

    const homework = mockHomework.filter(h => h.semester === 3);

    const openSubmit = (hw) => {
        setSelectedHw(hw);
        setShowSubmitModal(true);
    };

    return (
        <div className="student-page">
            <div className="page-header">
                <h1>Homework</h1>
                <p>View and submit your assignments</p>
            </div>

            <div className="homework-container">
                <div className="homework-section">
                    <h2 className="section-title">Pending Submissions</h2>
                    <div className="homework-grid">
                        {homework.filter(h => h.status === 'pending').map(hw => (
                            <Card key={hw.id} className="homework-card" hover>
                                <div className="hw-header">
                                    <div className="hw-icon pending">
                                        <FileText size={24} />
                                    </div>
                                    <span className="hw-status pending">Pending</span>
                                </div>
                                <h3 className="hw-title">{hw.title}</h3>
                                <p className="hw-subject">{hw.subject}</p>
                                <div className="hw-due">
                                    <Clock size={14} />
                                    <span>Due: {hw.dueDate}</span>
                                </div>
                                <Button
                                    variant="primary"
                                    fullWidth
                                    icon={Upload}
                                    onClick={() => openSubmit(hw)}
                                >
                                    Submit
                                </Button>
                            </Card>
                        ))}
                    </div>
                </div>

                <div className="homework-section">
                    <h2 className="section-title">Submitted</h2>
                    <div className="homework-grid">
                        {homework.filter(h => h.status === 'active').map(hw => (
                            <Card key={hw.id} className="homework-card submitted" hover>
                                <div className="hw-header">
                                    <div className="hw-icon success">
                                        <CheckCircle size={24} />
                                    </div>
                                    <span className="hw-status submitted">Submitted</span>
                                </div>
                                <h3 className="hw-title">{hw.title}</h3>
                                <p className="hw-subject">{hw.subject}</p>
                                <div className="hw-submitted-info">
                                    <span className="submitted-date">Submitted on: Jan 15, 2025</span>
                                    {hw.grade && (
                                        <span className="submitted-grade grade-{hw.grade}">{hw.grade}</span>
                                    )}
                                </div>
                                <Button variant="outline" fullWidth icon={Eye}>View Submission</Button>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>

            <Modal
                isOpen={showSubmitModal}
                onClose={() => setShowSubmitModal(false)}
                title={`Submit: ${selectedHw?.title}`}
                size="md"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowSubmitModal(false)}>Cancel</Button>
                        <Button variant="primary" icon={Upload}>Submit Assignment</Button>
                    </>
                }
            >
                <div className="submit-form">
                    <FileUpload
                        label="Upload your work"
                        accept=".pdf,.doc,.docx,.zip"
                        maxSize={10}
                    />
                    <div className="submit-note">
                        <p><strong>Note:</strong> Make sure your file includes your name and roll number.</p>
                        <p>Supported formats: PDF, DOC, DOCX, ZIP (max 10MB)</p>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
