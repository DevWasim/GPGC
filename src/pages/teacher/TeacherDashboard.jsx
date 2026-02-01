import { useState, useEffect } from 'react';
import {
    Calendar,
    GraduationCap,
    ClipboardList,
    FileText,
    TrendingUp,
    Clock,
    CheckCircle,
    AlertCircle,
    Loader
} from 'lucide-react';
import { StatsCard, Card, Select, Alert } from '../../components';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import TeacherService from '../../services/teacherService';
import './TeacherDashboard.css';

export default function TeacherDashboard() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [selectedSemester, setSelectedSemester] = useState('');
    const [attendanceData, setAttendanceData] = useState([]);

    // Fetch dashboard data from backend
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await TeacherService.getDashboardStats();
                setDashboardData(data);

                // Set default selected semester
                if (data.semesters && data.semesters.length > 0) {
                    setSelectedSemester(data.semesters[0].id.toString());
                }

                // Generate attendance data (this would come from a separate API in production)
                generateAttendanceData();
            } catch (err) {
                console.error('Failed to fetch dashboard:', err);
                setError(err.response?.data?.message || 'Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Generate mock attendance data for the chart (would be real data in production)
    const generateAttendanceData = async () => {
        // In a real implementation, you'd fetch this from the backend
        // For now, we'll generate some sample data
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const data = days.map(day => ({
            day,
            present: Math.floor(Math.random() * 10) + 20,
            absent: Math.floor(Math.random() * 5),
        }));
        setAttendanceData(data);
    };

    // Format date for display
    const formatDueDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        const date = new Date(dateStr);
        const now = new Date();
        const diffTime = date - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Tomorrow';
        if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
        return `In ${diffDays} days`;
    };

    // Get current semester data
    const getCurrentSemester = () => {
        if (!dashboardData?.semesters || !selectedSemester) return null;
        return dashboardData.semesters.find(s => s.id.toString() === selectedSemester);
    };

    const currentSemester = getCurrentSemester();

    // Loading state
    if (loading) {
        return (
            <div className="teacher-dashboard loading-state">
                <div className="loading-container">
                    <Loader className="animate-spin" size={40} />
                    <p>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="teacher-dashboard">
                <Alert type="error" message={error} />
                <button onClick={() => window.location.reload()} className="retry-btn">
                    Retry
                </button>
            </div>
        );
    }

    // No data state
    if (!dashboardData) {
        return (
            <div className="teacher-dashboard">
                <Alert type="info" message="No dashboard data available. Please ensure you are assigned to at least one semester." />
            </div>
        );
    }

    const semesterOptions = (dashboardData.semesters || []).map(sem => ({
        value: sem.id.toString(),
        label: sem.name,
    }));

    return (
        <div className="teacher-dashboard">
            <div className="page-header">
                <div>
                    <h1>Teacher Dashboard</h1>
                    <p>Welcome back! Here's your teaching overview.</p>
                </div>
                <div className="semester-selector">
                    <label>Current Semester:</label>
                    {semesterOptions.length > 0 ? (
                        <Select
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value)}
                            options={semesterOptions}
                        />
                    ) : (
                        <span className="no-semesters">No semesters assigned</span>
                    )}
                </div>
            </div>

            <div className="stats-grid">
                <StatsCard
                    title="Assigned Semesters"
                    value={dashboardData.assignedSemesters || 0}
                    icon={Calendar}
                    color="primary"
                />
                <StatsCard
                    title="Total Students"
                    value={dashboardData.totalStudents || 0}
                    icon={GraduationCap}
                    color="secondary"
                />
                <StatsCard
                    title="Pending Evaluations"
                    value={dashboardData.pendingEvaluations || 0}
                    icon={ClipboardList}
                    color="warning"
                />
                <StatsCard
                    title="Submitted Homework"
                    value={dashboardData.submittedHomework || 0}
                    icon={FileText}
                    color="success"
                />
            </div>

            <div className="dashboard-grid">
                <Card title="Weekly Attendance" subtitle={currentSemester?.name || 'All Semesters'} className="chart-card">
                    <div className="chart-container">
                        {attendanceData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={attendanceData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                                    <YAxis stroke="#64748b" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Bar dataKey="present" fill="#10b981" radius={[4, 4, 0, 0]} name="Present" />
                                    <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} name="Absent" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="no-data">No attendance data available</div>
                        )}
                    </div>
                </Card>

                <Card title="Pending Evaluations" subtitle="Items requiring attention" className="pending-card">
                    <div className="pending-list">
                        {(dashboardData.pendingItems || []).length > 0 ? (
                            dashboardData.pendingItems.map(item => (
                                <div key={`${item.type}-${item.id}`} className="pending-item">
                                    <div className={`pending-icon ${item.type}`}>
                                        {item.type === 'homework' ? <FileText size={18} /> : <ClipboardList size={18} />}
                                    </div>
                                    <div className="pending-info">
                                        <span className="pending-title">{item.title}</span>
                                        <span className="pending-meta">
                                            {item.subject && `${item.subject} • `}
                                            {item.students} students pending
                                        </span>
                                    </div>
                                    <div className="pending-due">
                                        <Clock size={14} />
                                        {formatDueDate(item.date)}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-data">No pending evaluations</div>
                        )}
                    </div>
                </Card>

                <Card title="Recent Tests" subtitle="Your created tests" className="schedule-card">
                    <div className="schedule-list">
                        {(dashboardData.tests || []).length > 0 ? (
                            dashboardData.tests.slice(0, 5).map(test => (
                                <div key={test.id} className="schedule-item">
                                    <div className="schedule-time">
                                        {test.submissionCount} submitted
                                    </div>
                                    <div className="schedule-info">
                                        <span className="schedule-subject">{test.title}</span>
                                        <span className="schedule-room">
                                            {test.subject} • {test.semester}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-data">No tests created yet</div>
                        )}
                    </div>
                </Card>

                <Card title="Quick Stats" subtitle={currentSemester?.name || 'All Semesters'} className="quick-card">
                    <div className="quick-stats-grid">
                        <div className="quick-stat-item">
                            <div className="stat-icon success"><CheckCircle size={20} /></div>
                            <div className="stat-content">
                                <span className="stat-value">{currentSemester?.studentCount || dashboardData.totalStudents || 0}</span>
                                <span className="stat-label">Students</span>
                            </div>
                        </div>
                        <div className="quick-stat-item">
                            <div className="stat-icon warning"><AlertCircle size={20} /></div>
                            <div className="stat-content">
                                <span className="stat-value">{dashboardData.pendingEvaluations || 0}</span>
                                <span className="stat-label">Pending</span>
                            </div>
                        </div>
                        <div className="quick-stat-item">
                            <div className="stat-icon primary"><TrendingUp size={20} /></div>
                            <div className="stat-content">
                                <span className="stat-value">{dashboardData.tests?.length || 0}</span>
                                <span className="stat-label">Tests Created</span>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
