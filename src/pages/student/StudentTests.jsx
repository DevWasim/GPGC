import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Play, CheckCircle, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { Card, Button, Modal } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentPages.css';

export default function StudentTests() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [showTestModal, setShowTestModal] = useState(false);
    const [selectedTest, setSelectedTest] = useState(null);
    const [tests, setTests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTests();
    }, []);

    const fetchTests = async () => {
        try {
            setLoading(true);
            const response = await api.get('/student/tests');
            if (response.data.success) {
                setTests(response.data.data.tests || []);
            }
        } catch (err) {
            setError('Failed to load tests');
            console.error('Error fetching tests:', err);
        } finally {
            setLoading(false);
        }
    };

    const startTest = (test) => {
        setSelectedTest(test);
        setShowTestModal(true);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'No date';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const pendingTests = tests.filter(t => !t.isSubmitted);
    const completedTests = tests.filter(t => t.isSubmitted);

    if (loading) {
        return (
            <div className="student-page">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading tests...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="student-page">
            <div className="page-header">
                <h1>Tests & Papers</h1>
                <p>View and attempt your tests and quizzes</p>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="tests-container">
                <div className="tests-section">
                    <h2 className="section-title">Pending Tests ({pendingTests.length})</h2>
                    <div className="tests-grid">
                        {pendingTests.length === 0 ? (
                            <Card className="empty-card">
                                <p>No pending tests</p>
                            </Card>
                        ) : (
                            pendingTests.map(test => (
                                <Card key={test.id} className="test-card" hover>
                                    <div className="test-header">
                                        <span className={`test-type ${test.type || 'quiz'}`}>{test.type || 'Test'}</span>
                                        <span className="test-marks">{test.totalMarks} marks</span>
                                    </div>
                                    <h3 className="test-title">{test.title}</h3>
                                    <p className="test-subject">{test.subjectName}</p>
                                    <div className="test-info">
                                        <div className="info-item">
                                            <Clock size={14} />
                                            <span>{formatDate(test.dueDate)}</span>
                                        </div>
                                        <div className="info-item">
                                            <FileText size={14} />
                                            <span>{test.duration || 60} mins</span>
                                        </div>
                                    </div>
                                    <Button
                                        variant="primary"
                                        fullWidth
                                        icon={Play}
                                        onClick={() => startTest(test)}
                                    >
                                        Start Test
                                    </Button>
                                </Card>
                            ))
                        )}
                    </div>
                </div>

                <div className="tests-section">
                    <h2 className="section-title">Completed Tests ({completedTests.length})</h2>
                    <div className="tests-grid">
                        {completedTests.length === 0 ? (
                            <Card className="empty-card">
                                <p>No completed tests yet</p>
                            </Card>
                        ) : (
                            completedTests.map(test => (
                                <Card key={test.id} className="test-card completed" hover>
                                    <div className="test-header">
                                        <span className={`test-type ${test.type || 'quiz'}`}>{test.type || 'Test'}</span>
                                        <span className="test-completed">
                                            <CheckCircle size={14} /> Completed
                                        </span>
                                    </div>
                                    <h3 className="test-title">{test.title}</h3>
                                    <p className="test-subject">{test.subjectName}</p>
                                    <div className="test-result">
                                        <div className="result-marks">
                                            <span className="obtained">{test.obtainedMarks || 0}</span>
                                            <span className="divider">/</span>
                                            <span className="total">{test.totalMarks}</span>
                                        </div>
                                        <span className={`result-grade grade-${test.grade || 'B'}`}>{test.grade || 'N/A'}</span>
                                    </div>
                                    <Button variant="outline" fullWidth>View Details</Button>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <Modal
                isOpen={showTestModal}
                onClose={() => setShowTestModal(false)}
                title="Start Test"
                size="sm"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowTestModal(false)}>Cancel</Button>
                        <Button variant="primary" onClick={() => navigate(`/student/tests/${selectedTest.id}/attempt`)}>Begin Test</Button>
                    </>
                }
            >
                <div className="test-confirm">
                    <AlertCircle size={48} color="var(--warning)" />
                    <h3>Ready to start?</h3>
                    <p>You are about to start <strong>{selectedTest?.title}</strong></p>
                    <div className="test-rules">
                        <p>• Duration: {selectedTest?.duration || 60} minutes</p>
                        <p>• Total Marks: {selectedTest?.totalMarks}</p>
                        <p>• Once started, you cannot pause</p>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
