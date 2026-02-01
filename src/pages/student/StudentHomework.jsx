import { useState, useEffect } from 'react';
import { Upload, Clock, CheckCircle, FileText, Eye, Loader2 } from 'lucide-react';
import { Card, Button, Modal, FileUpload } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentPages.css';

export default function StudentHomework() {
    const { user } = useAuth();
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [selectedHw, setSelectedHw] = useState(null);
    const [homework, setHomework] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchHomework();
    }, []);

    const fetchHomework = async () => {
        try {
            setLoading(true);
            const response = await api.get('/student/homeworks');
            if (response.data.success) {
                setHomework(response.data.data.homeworks || []);
            }
        } catch (err) {
            setError('Failed to load homework');
            console.error('Error fetching homework:', err);
        } finally {
            setLoading(false);
        }
    };

    const openSubmit = (hw) => {
        setSelectedHw(hw);
        setShowSubmitModal(true);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'No due date';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const pendingHomework = homework.filter(h => !h.isSubmitted);
    const submittedHomework = homework.filter(h => h.isSubmitted);

    if (loading) {
        return (
            <div className="student-page">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading homework...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="student-page">
            <div className="page-header">
                <h1>Homework</h1>
                <p>View and submit your assignments</p>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="homework-container">
                <div className="homework-section">
                    <h2 className="section-title">Pending Submissions ({pendingHomework.length})</h2>
                    <div className="homework-grid">
                        {pendingHomework.length === 0 ? (
                            <Card className="empty-card">
                                <p>No pending homework</p>
                            </Card>
                        ) : (
                            pendingHomework.map(hw => (
                                <Card key={hw.id} className="homework-card" hover>
                                    <div className="hw-header">
                                        <div className="hw-icon pending">
                                            <FileText size={24} />
                                        </div>
                                        <span className="hw-status pending">Pending</span>
                                    </div>
                                    <h3 className="hw-title">{hw.title}</h3>
                                    <p className="hw-subject">{hw.subjectName}</p>
                                    <div className="hw-due">
                                        <Clock size={14} />
                                        <span>Due: {formatDate(hw.dueDate)}</span>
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
                            ))
                        )}
                    </div>
                </div>

                <div className="homework-section">
                    <h2 className="section-title">Submitted ({submittedHomework.length})</h2>
                    <div className="homework-grid">
                        {submittedHomework.length === 0 ? (
                            <Card className="empty-card">
                                <p>No submitted homework yet</p>
                            </Card>
                        ) : (
                            submittedHomework.map(hw => (
                                <Card key={hw.id} className="homework-card submitted" hover>
                                    <div className="hw-header">
                                        <div className="hw-icon success">
                                            <CheckCircle size={24} />
                                        </div>
                                        <span className="hw-status submitted">Submitted</span>
                                    </div>
                                    <h3 className="hw-title">{hw.title}</h3>
                                    <p className="hw-subject">{hw.subjectName}</p>
                                    <div className="hw-submitted-info">
                                        <span className="submitted-date">Submitted: {formatDate(hw.submittedAt)}</span>
                                        {hw.grade && (
                                            <span className={`submitted-grade grade-${hw.grade}`}>{hw.grade}</span>
                                        )}
                                    </div>
                                    <Button variant="outline" fullWidth icon={Eye}>View Submission</Button>
                                </Card>
                            ))
                        )}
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
