import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, AlertCircle, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { Card, Button } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentPages.css';

export default function StudentTestAttempt() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [test, setTest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60 * 60); // Default 60 mins
    const [answers, setAnswers] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTestDetails();
    }, [id]);

    useEffect(() => {
        if (!test) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 0) {
                    clearInterval(timer);
                    handleSubmit(); // Auto submit
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [test]);

    const fetchTestDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/student/tests/${id}`);
            if (response.data.success) {
                setTest(response.data.data.test);
                if (response.data.data.test.duration) {
                    setTimeLeft(response.data.data.test.duration * 60);
                }
            }
        } catch (err) {
            setError('Failed to load test details');
            console.error('Error fetching test:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            setSubmitting(true);
            // Since we don't have a real question/answer model, we'll just hit the submit endpoint
            // In a real app, we'd send the answers here
            const response = await api.post(`/student/tests/${id}/submit`, {
                answers: answers // Placeholder for answers
            });

            if (response.data.success) {
                navigate('/student/tests', { state: { message: 'Test submitted successfully!' } });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit test');
        } finally {
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div className="student-page">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading test...</p>
                </div>
            </div>
        );
    }

    if (!test) {
        return (
            <div className="student-page">
                <div className="error-container">
                    <AlertCircle size={48} color="var(--danger)" />
                    <h3>Test Not Found</h3>
                    <Button variant="outline" onClick={() => navigate('/student/tests')}>Back to Tests</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="student-page test-attempt-page">
            <div className="test-header-bar">
                <div className="test-info">
                    <h2>{test.title}</h2>
                    <span className="subject-badge">{test.subjectName}</span>
                </div>
                <div className="test-timer">
                    <Clock size={20} />
                    <span className={timeLeft < 300 ? 'urgent' : ''}>{formatTime(timeLeft)}</span>
                </div>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="test-content">
                <Card className="question-card">
                    {/* Placeholder for actual Questions */}
                    <div className="placeholder-question">
                        <h3>Question 1</h3>
                        <p>This is a simulated test environment. Since actual questions are not yet in the database, please use the text box below to simulate your answer submission.</p>

                        <div className="answer-area">
                            <label>Your Answers / Notes:</label>
                            <textarea
                                value={answers}
                                onChange={(e) => setAnswers(e.target.value)}
                                rows={10}
                                placeholder="Type your answers here..."
                            />
                        </div>
                    </div>
                </Card>
            </div>

            <div className="test-footer">
                <div className="test-progress">
                    {/* Placeholder progress */}
                    <span>Simulated Test</span>
                </div>
                <Button
                    variant="primary"
                    size="lg"
                    onClick={handleSubmit}
                    disabled={submitting}
                    icon={CheckCircle}
                >
                    {submitting ? 'Submitting...' : 'Submit Test'}
                </Button>
            </div>
        </div>
    );
}
