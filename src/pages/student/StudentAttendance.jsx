import { useState, useEffect } from 'react';
import { Calendar, CheckCircle, X, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import { Card, Select } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentPages.css';

export default function StudentAttendance() {
    const { user } = useAuth();
    const [attendance, setAttendance] = useState({ records: [], summary: {} });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAttendance();
    }, []);

    const fetchAttendance = async () => {
        try {
            setLoading(true);
            const response = await api.get('/student/attendance');
            if (response.data.success) {
                setAttendance(response.data.data || { records: [], summary: {} });
            }
        } catch (err) {
            setError('Failed to load attendance');
            console.error('Error fetching attendance:', err);
        } finally {
            setLoading(false);
        }
    };

    const { records = [], summary = {} } = attendance;
    const { totalClasses = 0, present = 0, absent = 0, percentage = 0 } = summary;

    // Group attendance by subject
    const subjectWise = {};
    records.forEach(record => {
        const subjectName = record.subject?.name || record.subjectName || 'Unknown';
        if (!subjectWise[subjectName]) {
            subjectWise[subjectName] = { present: 0, absent: 0, total: 0 };
        }
        subjectWise[subjectName].total++;
        if (record.status === 'present' || record.is_present) {
            subjectWise[subjectName].present++;
        } else {
            subjectWise[subjectName].absent++;
        }
    });

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    if (loading) {
        return (
            <div className="student-page">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading attendance...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="student-page">
            <div className="page-header">
                <h1>Attendance</h1>
                <p>View your attendance records</p>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="attendance-summary">
                <Card className={`att-summary-card ${percentage >= 75 ? 'primary' : 'danger'}`}>
                    <div className="att-summary-icon">
                        <Calendar size={28} />
                    </div>
                    <div className="att-summary-content">
                        <span className="att-summary-value">{percentage}%</span>
                        <span className="att-summary-label">Overall Attendance</span>
                    </div>
                    {percentage >= 75 ? (
                        <TrendingUp className="trend-icon up" size={24} />
                    ) : (
                        <TrendingDown className="trend-icon down" size={24} />
                    )}
                </Card>
                <Card className="att-summary-card success">
                    <div className="att-summary-icon">
                        <CheckCircle size={28} />
                    </div>
                    <div className="att-summary-content">
                        <span className="att-summary-value">{present}</span>
                        <span className="att-summary-label">Present Days</span>
                    </div>
                </Card>
                <Card className="att-summary-card danger">
                    <div className="att-summary-icon">
                        <X size={28} />
                    </div>
                    <div className="att-summary-content">
                        <span className="att-summary-value">{absent}</span>
                        <span className="att-summary-label">Absent Days</span>
                    </div>
                </Card>
            </div>

            {/* Subject-wise Attendance */}
            <Card className="subject-attendance-card">
                <h3>Subject-wise Attendance</h3>
                {Object.keys(subjectWise).length === 0 ? (
                    <div className="empty-state">
                        <p>No attendance records available</p>
                    </div>
                ) : (
                    <div className="subject-attendance-list">
                        {Object.entries(subjectWise).map(([subject, data]) => {
                            const subjectPercent = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;
                            return (
                                <div key={subject} className="subject-attendance-item">
                                    <div className="subject-info">
                                        <span className="subject-name">{subject}</span>
                                        <span className="subject-stats">
                                            {data.present}/{data.total} classes
                                        </span>
                                    </div>
                                    <div className="subject-progress">
                                        <div
                                            className={`progress-bar ${subjectPercent >= 75 ? 'good' : 'low'}`}
                                            style={{ width: `${subjectPercent}%` }}
                                        ></div>
                                    </div>
                                    <span className={`subject-percent ${subjectPercent >= 75 ? 'good' : 'low'}`}>
                                        {subjectPercent}%
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {/* Recent Attendance Records */}
            <Card className="recent-attendance-card">
                <h3>Recent Records</h3>
                {records.length === 0 ? (
                    <div className="empty-state">
                        <p>No recent attendance records</p>
                    </div>
                ) : (
                    <div className="attendance-records-list">
                        {records.slice(0, 20).map((record, idx) => (
                            <div key={record.id || idx} className={`attendance-record ${record.status || (record.is_present ? 'present' : 'absent')}`}>
                                <div className="record-date">
                                    {formatDate(record.date)}
                                </div>
                                <div className="record-subject">
                                    {record.subject?.name || record.subjectName || 'N/A'}
                                </div>
                                <div className={`record-status ${record.status || (record.is_present ? 'present' : 'absent')}`}>
                                    {record.status === 'present' || record.is_present ? (
                                        <><CheckCircle size={14} /> Present</>
                                    ) : (
                                        <><X size={14} /> Absent</>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}
