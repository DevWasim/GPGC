import {
    Calendar,
    BookOpen,
    FileText,
    CheckCircle,
    Clock,
    TrendingUp,
    Award
} from 'lucide-react';
import { StatsCard, Card } from '../../components';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { dashboardStats } from '../../data/mockData';
import './StudentDashboard.css';

export default function StudentDashboard() {
    const stats = dashboardStats.student;

    const performanceData = [
        { month: 'Aug', marks: 72 },
        { month: 'Sep', marks: 78 },
        { month: 'Oct', marks: 75 },
        { month: 'Nov', marks: 82 },
        { month: 'Dec', marks: 79 },
        { month: 'Jan', marks: 85 },
    ];

    const upcomingItems = [
        { id: 1, type: 'test', title: 'Data Structures Mid Term', due: 'Tomorrow, 9:00 AM' },
        { id: 2, type: 'homework', title: 'SQL Assignment', due: 'In 2 days' },
        { id: 3, type: 'test', title: 'OOP Quiz', due: 'In 5 days' },
    ];

    const recentResults = [
        { id: 1, subject: 'Programming Fundamentals', type: 'Quiz', marks: 18, total: 20, grade: 'A' },
        { id: 2, subject: 'Data Structures', type: 'Assignment', marks: 42, total: 50, grade: 'A' },
        { id: 3, subject: 'Database Systems', type: 'Mid Term', marks: 38, total: 50, grade: 'B' },
    ];

    return (
        <div className="student-dashboard">
            <div className="page-header">
                <div>
                    <h1>Student Dashboard</h1>
                    <p>Welcome back! Here's your academic overview.</p>
                </div>
                <div className="semester-info">
                    <span className="semester-badge">Semester 3</span>
                    <span className="program-badge">BS Computer Science</span>
                </div>
            </div>

            <div className="stats-grid">
                <StatsCard
                    title="Attendance"
                    value={`${stats.attendance}%`}
                    icon={Calendar}
                    color="primary"
                    change="+2% this week"
                    changeType="increase"
                />
                <StatsCard
                    title="Pending Tests"
                    value={stats.pendingTests}
                    icon={BookOpen}
                    color="warning"
                />
                <StatsCard
                    title="Homework Due"
                    value={stats.homeworkDue}
                    icon={FileText}
                    color="secondary"
                />
                <StatsCard
                    title="Average Grade"
                    value={stats.averageGrade}
                    icon={Award}
                    color="success"
                />
            </div>

            <div className="dashboard-grid">
                <Card title="Performance Trend" subtitle="Your marks over time" className="chart-card">
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={250}>
                            <AreaChart data={performanceData}>
                                <defs>
                                    <linearGradient id="colorMarks" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#1e3a5f" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#1e3a5f" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                                <Tooltip
                                    contentStyle={{
                                        background: '#fff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="marks"
                                    stroke="#1e3a5f"
                                    strokeWidth={3}
                                    fill="url(#colorMarks)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card title="Upcoming" subtitle="Tests and assignments" className="upcoming-card">
                    <div className="upcoming-list">
                        {upcomingItems.map(item => (
                            <div key={item.id} className="upcoming-item">
                                <div className={`upcoming-icon ${item.type}`}>
                                    {item.type === 'test' ? <BookOpen size={18} /> : <FileText size={18} />}
                                </div>
                                <div className="upcoming-info">
                                    <span className="upcoming-title">{item.title}</span>
                                    <span className="upcoming-due">
                                        <Clock size={12} /> {item.due}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="Recent Results" subtitle="Your latest scores" className="results-card">
                    <div className="results-list">
                        {recentResults.map(result => (
                            <div key={result.id} className="result-item">
                                <div className="result-info">
                                    <span className="result-subject">{result.subject}</span>
                                    <span className="result-type">{result.type}</span>
                                </div>
                                <div className="result-score">
                                    <span className="score">{result.marks}/{result.total}</span>
                                    <span className={`grade grade-${result.grade}`}>{result.grade}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="Quick Actions" subtitle="Common tasks" className="actions-card">
                    <div className="quick-actions">
                        <button className="action-item">
                            <BookOpen size={24} />
                            <span>Take Test</span>
                        </button>
                        <button className="action-item">
                            <FileText size={24} />
                            <span>Submit Homework</span>
                        </button>
                        <button className="action-item">
                            <TrendingUp size={24} />
                            <span>View Results</span>
                        </button>
                        <button className="action-item">
                            <Calendar size={24} />
                            <span>Attendance</span>
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
