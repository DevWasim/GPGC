import { useState } from 'react';
import {
    Calendar,
    GraduationCap,
    ClipboardList,
    FileText,
    TrendingUp,
    Clock,
    CheckCircle,
    AlertCircle
} from 'lucide-react';
import { StatsCard, Card, Select } from '../../components';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { dashboardStats, mockSemesters, mockStudents, mockTests, mockHomework } from '../../data/mockData';
import './TeacherDashboard.css';

export default function TeacherDashboard() {
    const [selectedSemester, setSelectedSemester] = useState('3');
    const stats = dashboardStats.teacher;

    const assignedSemesters = [1, 2, 3]; // Mock assigned semesters

    const semesterOptions = assignedSemesters.map(sem => ({
        value: sem.toString(),
        label: `Semester ${sem}`,
    }));

    const studentsInSemester = mockStudents.filter(s => s.semester === parseInt(selectedSemester));

    const attendanceData = [
        { day: 'Mon', present: 32, absent: 3 },
        { day: 'Tue', present: 30, absent: 5 },
        { day: 'Wed', present: 33, absent: 2 },
        { day: 'Thu', present: 28, absent: 7 },
        { day: 'Fri', present: 25, absent: 10 },
    ];

    const pendingItems = [
        { id: 1, type: 'homework', title: 'Binary Search Tree', students: 5, due: 'Today' },
        { id: 2, type: 'test', title: 'Mid Term Evaluation', students: 35, due: 'Tomorrow' },
        { id: 3, type: 'homework', title: 'SQL Queries', students: 12, due: 'In 2 days' },
    ];

    const upcomingClasses = [
        { id: 1, subject: 'Data Structures', time: '09:00 AM', room: 'CS-101', semester: 3 },
        { id: 2, subject: 'Programming Fundamentals', time: '11:00 AM', room: 'CS-102', semester: 1 },
        { id: 3, subject: 'OOP Concepts', time: '02:00 PM', room: 'CS-103', semester: 2 },
    ];

    return (
        <div className="teacher-dashboard">
            <div className="page-header">
                <div>
                    <h1>Teacher Dashboard</h1>
                    <p>Welcome back! Here's your teaching overview.</p>
                </div>
                <div className="semester-selector">
                    <label>Current Semester:</label>
                    <Select
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        options={semesterOptions}
                    />
                </div>
            </div>

            <div className="stats-grid">
                <StatsCard
                    title="Assigned Semesters"
                    value={stats.assignedSemesters}
                    icon={Calendar}
                    color="primary"
                />
                <StatsCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon={GraduationCap}
                    color="secondary"
                />
                <StatsCard
                    title="Pending Evaluations"
                    value={stats.pendingEvaluations}
                    icon={ClipboardList}
                    color="warning"
                />
                <StatsCard
                    title="Submitted Homework"
                    value={stats.submittedHomework}
                    icon={FileText}
                    color="success"
                />
            </div>

            <div className="dashboard-grid">
                <Card title="Weekly Attendance" subtitle={`Semester ${selectedSemester}`} className="chart-card">
                    <div className="chart-container">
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
                    </div>
                </Card>

                <Card title="Pending Evaluations" subtitle="Items requiring attention" className="pending-card">
                    <div className="pending-list">
                        {pendingItems.map(item => (
                            <div key={item.id} className="pending-item">
                                <div className={`pending-icon ${item.type}`}>
                                    {item.type === 'homework' ? <FileText size={18} /> : <ClipboardList size={18} />}
                                </div>
                                <div className="pending-info">
                                    <span className="pending-title">{item.title}</span>
                                    <span className="pending-meta">{item.students} students pending</span>
                                </div>
                                <div className="pending-due">
                                    <Clock size={14} />
                                    {item.due}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="Today's Schedule" subtitle="Upcoming classes" className="schedule-card">
                    <div className="schedule-list">
                        {upcomingClasses.map(cls => (
                            <div key={cls.id} className="schedule-item">
                                <div className="schedule-time">{cls.time}</div>
                                <div className="schedule-info">
                                    <span className="schedule-subject">{cls.subject}</span>
                                    <span className="schedule-room">Room: {cls.room} • Sem {cls.semester}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="Quick Stats" subtitle={`Semester ${selectedSemester}`} className="quick-card">
                    <div className="quick-stats-grid">
                        <div className="quick-stat-item">
                            <div className="stat-icon success"><CheckCircle size={20} /></div>
                            <div className="stat-content">
                                <span className="stat-value">{studentsInSemester.length}</span>
                                <span className="stat-label">Students</span>
                            </div>
                        </div>
                        <div className="quick-stat-item">
                            <div className="stat-icon warning"><AlertCircle size={20} /></div>
                            <div className="stat-content">
                                <span className="stat-value">3</span>
                                <span className="stat-label">Low Attendance</span>
                            </div>
                        </div>
                        <div className="quick-stat-item">
                            <div className="stat-icon primary"><TrendingUp size={20} /></div>
                            <div className="stat-content">
                                <span className="stat-value">85%</span>
                                <span className="stat-label">Avg. Performance</span>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
