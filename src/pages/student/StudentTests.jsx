import { useState } from 'react';
import { Clock, Play, CheckCircle, FileText, AlertCircle } from 'lucide-react';
import { Card, Button, Modal } from '../../components';
import { mockTests } from '../../data/mockData';
import './StudentPages.css';

export default function StudentTests() {
    const [showTestModal, setShowTestModal] = useState(false);
    const [selectedTest, setSelectedTest] = useState(null);

    const tests = mockTests.filter(t => t.semester === 3);

    const startTest = (test) => {
        setSelectedTest(test);
        setShowTestModal(true);
    };

    return (
        <div className="student-page">
            <div className="page-header">
                <h1>Tests & Papers</h1>
                <p>View and attempt your tests and quizzes</p>
            </div>

            <div className="tests-container">
                <div className="tests-section">
                    <h2 className="section-title">Pending Tests</h2>
                    <div className="tests-grid">
                        {tests.filter(t => t.status === 'active').map(test => (
                            <Card key={test.id} className="test-card" hover>
                                <div className="test-header">
                                    <span className={`test-type ${test.type}`}>{test.type}</span>
                                    <span className="test-marks">{test.totalMarks} marks</span>
                                </div>
                                <h3 className="test-title">{test.title}</h3>
                                <p className="test-subject">{test.subject}</p>
                                <div className="test-info">
                                    <div className="info-item">
                                        <Clock size={14} />
                                        <span>{test.date}</span>
                                    </div>
                                    <div className="info-item">
                                        <FileText size={14} />
                                        <span>60 mins</span>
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
                        ))}
                    </div>
                </div>

                <div className="tests-section">
                    <h2 className="section-title">Completed Tests</h2>
                    <div className="tests-grid">
                        {tests.filter(t => t.status === 'completed').map(test => (
                            <Card key={test.id} className="test-card completed" hover>
                                <div className="test-header">
                                    <span className={`test-type ${test.type}`}>{test.type}</span>
                                    <span className="test-completed">
                                        <CheckCircle size={14} /> Completed
                                    </span>
                                </div>
                                <h3 className="test-title">{test.title}</h3>
                                <p className="test-subject">{test.subject}</p>
                                <div className="test-result">
                                    <div className="result-marks">
                                        <span className="obtained">42</span>
                                        <span className="divider">/</span>
                                        <span className="total">{test.totalMarks}</span>
                                    </div>
                                    <span className="result-grade grade-A">A</span>
                                </div>
                                <Button variant="outline" fullWidth>View Details</Button>
                            </Card>
                        ))}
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
                        <Button variant="primary">Begin Test</Button>
                    </>
                }
            >
                <div className="test-confirm">
                    <AlertCircle size={48} color="var(--warning)" />
                    <h3>Ready to start?</h3>
                    <p>You are about to start <strong>{selectedTest?.title}</strong></p>
                    <div className="test-rules">
                        <p>• Duration: 60 minutes</p>
                        <p>• Total Marks: {selectedTest?.totalMarks}</p>
                        <p>• Once started, you cannot pause</p>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
