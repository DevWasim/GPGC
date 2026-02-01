import { useState, useEffect } from 'react';
import {
    Users,
    GraduationCap,
    Calendar,
    BookOpen,
    TrendingUp,
    UserPlus,
    Clock,
    CheckCircle
} from 'lucide-react';
import { StatsCard, Card } from '../../components';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import AdminService from '../../services/adminService';
import './AdminDashboard.css';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalTeachers: 0,
        totalStudents: 0,
        totalSemesters: 0,
        totalSubjects: 0,
        activeClasses: 0, // Not yet in backend
        pendingApprovals: 0, // Not yet in backend
        recentEnrollments: 0 // Not yet in backend
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await AdminService.getStats();
                setStats(prev => ({
                    ...prev,
                    totalTeachers: data.totalTeachers,
                    totalStudents: data.totalStudents,
                    totalSemesters: data.totalSemesters,
                    totalSubjects: data.totalSubjects,
                    enrollmentTrends: data.enrollmentTrends,
                    departmentDistribution: data.departmentDistribution,
                    attendanceData: data.attendanceData,
                    recentActivity: data.recentActivity
                }));
            } catch (err) {
                console.error("Failed to fetch stats", err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);



    return (
        <div className="admin-dashboard">
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Welcome back! Here's an overview of your college.</p>
            </div>

            <div className="stats-grid">
                <StatsCard
                    title="Total Teachers"
                    value={loading ? "..." : stats.totalTeachers}
                    icon={Users}
                    color="primary"
                    change="+3 this month"
                    changeType="increase"
                />
                <StatsCard
                    title="Total Students"
                    value={loading ? "..." : stats.totalStudents}
                    icon={GraduationCap}
                    color="secondary"
                    change="+12 this month"
                    changeType="increase"
                />
                <StatsCard
                    title="Total Semesters"
                    value={loading ? "..." : stats.totalSemesters}
                    icon={Calendar}
                    color="accent"
                />
                <StatsCard
                    title="Total Subjects"
                    value={loading ? "..." : stats.totalSubjects}
                    icon={BookOpen}
                    color="success"
                    change="+2 this week"
                    changeType="increase"
                />
            </div>

            <div className="dashboard-grid">
                <Card title="Enrollment Trends" subtitle="Monthly student enrollment" className="chart-card">
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={stats.enrollmentTrends || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} />
                                <Tooltip
                                    contentStyle={{
                                        background: '#fff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="students"
                                    stroke="#1e3a5f"
                                    strokeWidth={3}
                                    dot={{ fill: '#1e3a5f', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, fill: '#c9a227' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card title="Department Distribution" subtitle="Students per department" className="chart-card">
                    <div className="chart-container pie-chart">
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={stats.departmentDistribution || []}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    dataKey="value"
                                >
                                    {(stats.departmentDistribution || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: '#fff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pie-legend">
                            {(stats.departmentDistribution || []).map((item, index) => (
                                <div key={index} className="legend-item">
                                    <span className="legend-color" style={{ background: item.color }}></span>
                                    <span className="legend-label">{item.name}</span>
                                    <span className="legend-value">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>

                <Card title="Weekly Attendance" subtitle="Attendance overview" className="chart-card">
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={stats.attendanceData || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} />
                                <Tooltip
                                    contentStyle={{
                                        background: '#fff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Bar dataKey="present" fill="#10b981" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card title="Recent Activity" subtitle="Latest updates" className="activity-card">
                    <div className="activity-list">
                        {(stats.recentActivity || []).map((activity) => (
                            <div key={activity.id} className="activity-item">
                                <div className={`activity-icon ${activity.type}`}>
                                    {activity.type === 'enrollment' && <UserPlus size={16} />}
                                    {activity.type === 'assignment' && <Users size={16} />}
                                    {activity.type === 'update' && <TrendingUp size={16} />}
                                    {activity.type === 'access' && <CheckCircle size={16} />}
                                </div>
                                <div className="activity-content">
                                    <p className="activity-action">{activity.action}</p>
                                    <p className="activity-name">{activity.name}</p>
                                </div>
                                <div className="activity-time">
                                    <Clock size={12} />
                                    <span>{activity.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            <div className="quick-stats">
                <div className="quick-stat">
                    <div className="stat-info">
                        <span className="stat-label">Pending Approvals</span>
                        <span className="stat-number">{stats.pendingApprovals}</span>
                    </div>
                    <div className="stat-bar">
                        <div className="stat-fill warning" style={{ width: '30%' }}></div>
                    </div>
                </div>
                <div className="quick-stat">
                    <div className="stat-info">
                        <span className="stat-label">Recent Enrollments</span>
                        <span className="stat-number">{stats.recentEnrollments}</span>
                    </div>
                    <div className="stat-bar">
                        <div className="stat-fill success" style={{ width: '75%' }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
