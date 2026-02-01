import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Calendar,
    BookOpen,
    FileText,
    Clock,
    TrendingUp,
    Award,
    Loader2
} from 'lucide-react';
import { StatsCard, Card } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentDashboard.css';

export default function StudentDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const response = await api.get('/student/dashboard');
            if (response.data.success) {
                setDashboardData(response.data.data);
            }
        } catch (err) {
            setError('Failed to load dashboard');
            console.error('Error fetching dashboard:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDueDate = (dueDate) => {
        if (!dueDate) return 'No due date';
        const date = new Date(dueDate);
        const now = new Date();
        const diffTime = date - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'Overdue';
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Tomorrow';
        if (diffDays <= 7) return `In ${diffDays} days`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    if (loading) {
        return (
            <div className="student-dashboard">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="student-dashboard">
                <div className="error-container">
                    <p>{error}</p>
                    <button onClick={fetchDashboard}>Retry</button>
                </div>
            </div>
        );
    }

    const {
        student,
        semester,
        attendance,
        pendingTests,
        pendingHomeworks,
        averageGrade,
        upcomingItems,
        recentResults
    } = dashboardData || {};

    return (
        <div className="student-dashboard">
            <div className="page-header">
                <div>
                    <h1>Student Dashboard</h1>
                    <p>Welcome back, {student?.name || user?.name || 'Student'}! Here's your academic overview.</p>
                </div>
                <div className="semester-info">
                    <span className="semester-badge">{semester?.name || 'N/A'}</span>
                    <span className="program-badge">{student?.program || 'N/A'}</span>
                </div>
            </div>

            <div className="stats-grid">
                <StatsCard
                    title="Attendance"
                    value={`${attendance?.percentage || 0}%`}
                    icon={Calendar}
                    color="primary"
                    change={attendance?.present > 0 ? `${attendance.present}/${attendance.totalClasses} classes` : 'No records'}
                />
                <StatsCard
                    title="Pending Tests"
                    value={pendingTests || 0}
                    icon={BookOpen}
                    color="warning"
                />
                <StatsCard
                    title="Homework Due"
                    value={pendingHomeworks || 0}
                    icon={FileText}
                    color="secondary"
                />
                <StatsCard
                    title="Average Grade"
                    value={averageGrade || 'N/A'}
                    icon={Award}
                    color="success"
                />
            </div>

            <div className="dashboard-grid">
                <Card title="Upcoming" subtitle="Tests and assignments" className="upcoming-card">
                    <div className="upcoming-list">
                        {(!upcomingItems || upcomingItems.length === 0) ? (
                            <div className="empty-state">
                                <p>No upcoming tests or assignments</p>
                            </div>
                        ) : (
                            upcomingItems.map(item => (
                                <div key={`${item.type}-${item.id}`} className="upcoming-item">
                                    <div className={`upcoming-icon ${item.type}`}>
                                        {item.type === 'test' ? <BookOpen size={18} /> : <FileText size={18} />}
                                    </div>
                                    <div className="upcoming-info">
                                        <span className="upcoming-title">{item.title}</span>
                                        <span className="upcoming-subject">{item.subject}</span>
                                        <span className="upcoming-due">
                                            <Clock size={12} /> {formatDueDate(item.dueDate)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card title="Recent Results" subtitle="Your latest scores" className="results-card">
                    <div className="results-list">
                        {(!recentResults || recentResults.length === 0) ? (
                            <div className="empty-state">
                                <p>No results available yet</p>
                            </div>
                        ) : (
                            recentResults.map(result => (
                                <div key={result.id} className="result-item">
                                    <div className="result-info">
                                        <span className="result-subject">{result.subject}</span>
                                        <span className="result-type">{result.type}</span>
                                    </div>
                                    <div className="result-score">
                                        <span className="score">{result.totalMarks}/{result.maxTotal}</span>
                                        <span className={`grade grade-${result.grade?.charAt(0)}`}>{result.grade}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card title="Quick Actions" subtitle="Common tasks" className="actions-card">
                    <div className="quick-actions">
                        <button className="action-item" onClick={() => navigate('/student/tests')}>
                            <BookOpen size={24} />
                            <span>Take Test</span>
                        </button>
                        <button className="action-item" onClick={() => navigate('/student/homework')}>
                            <FileText size={24} />
                            <span>Submit Homework</span>
                        </button>
                        <button className="action-item" onClick={() => navigate('/student/results')}>
                            <TrendingUp size={24} />
                            <span>View Results</span>
                        </button>
                        <button className="action-item" onClick={() => navigate('/student/attendance')}>
                            <Calendar size={24} />
                            <span>Attendance</span>
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
