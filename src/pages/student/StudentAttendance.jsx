import { useState } from 'react';
import { Calendar, CheckCircle, X, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, Select } from '../../components';
import { mockAttendance } from '../../data/mockData';
import './StudentPages.css';

export default function StudentAttendance() {
    const [selectedMonth, setSelectedMonth] = useState('january');

    const monthOptions = [
        { value: 'january', label: 'January 2025' },
        { value: 'december', label: 'December 2024' },
        { value: 'november', label: 'November 2024' },
    ];

    // Generate calendar days
    const generateCalendarDays = () => {
        const days = [];
        for (let i = 1; i <= 31; i++) {
            const dayOfWeek = new Date(2025, 0, i).getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Skip weekends
                days.push({
                    date: i,
                    status: Math.random() > 0.15 ? 'present' : 'absent',
                });
            }
        }
        return days.slice(0, 22); // Limit to working days
    };

    const calendarDays = generateCalendarDays();
    const presentDays = calendarDays.filter(d => d.status === 'present').length;
    const absentDays = calendarDays.filter(d => d.status === 'absent').length;
    const attendancePercentage = Math.round((presentDays / calendarDays.length) * 100);

    return (
        <div className="student-page">
            <div className="page-header">
                <h1>Attendance</h1>
                <p>View your attendance records</p>
            </div>

            <div className="attendance-summary">
                <Card className="att-summary-card primary">
                    <div className="att-summary-icon">
                        <Calendar size={28} />
                    </div>
                    <div className="att-summary-content">
                        <span className="att-summary-value">{attendancePercentage}%</span>
                        <span className="att-summary-label">Overall Attendance</span>
                    </div>
                    {attendancePercentage >= 75 ? (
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
                        <span className="att-summary-value">{presentDays}</span>
                        <span className="att-summary-label">Present Days</span>
                    </div>
                </Card>
                <Card className="att-summary-card danger">
                    <div className="att-summary-icon">
                        <X size={28} />
                    </div>
                    <div className="att-summary-content">
                        <span className="att-summary-value">{absentDays}</span>
                        <span className="att-summary-label">Absent Days</span>
                    </div>
                </Card>
            </div>

            <Card className="calendar-card">
                <div className="calendar-header">
                    <h3>Attendance Calendar</h3>
                    <Select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        options={monthOptions}
                    />
                </div>

                <div className="calendar-legend">
                    <div className="legend-item">
                        <span className="legend-dot present"></span>
                        <span>Present</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-dot absent"></span>
                        <span>Absent</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-dot weekend"></span>
                        <span>Weekend/Holiday</span>
                    </div>
                </div>

                <div className="calendar-grid">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => (
                        <div key={day} className="calendar-day-header">{day}</div>
                    ))}
                    {calendarDays.map((day, idx) => (
                        <div
                            key={idx}
                            className={`calendar-day ${day.status}`}
                        >
                            <span className="day-number">{day.date}</span>
                            {day.status === 'present' ? (
                                <CheckCircle size={14} />
                            ) : (
                                <X size={14} />
                            )}
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
}
