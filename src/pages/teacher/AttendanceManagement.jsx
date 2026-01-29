import { useState } from 'react';
import { Calendar, Check, X, Save, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, Button, Select, Table } from '../../components';
import { mockStudents, mockSemesters } from '../../data/mockData';
import './TeacherPages.css';

export default function AttendanceManagement() {
    const [selectedSemester, setSelectedSemester] = useState('3');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendance, setAttendance] = useState({});

    const students = mockStudents.filter(s => s.semester === parseInt(selectedSemester));

    const markAttendance = (studentId, status) => {
        setAttendance(prev => ({ ...prev, [studentId]: status }));
    };

    const markAll = (status) => {
        const newAttendance = {};
        students.forEach(s => { newAttendance[s.id] = status; });
        setAttendance(newAttendance);
    };

    const columns = [
        {
            header: 'Student',
            accessor: 'name',
            render: (row) => (
                <div className="student-cell">
                    <div className="student-avatar">{row.name.charAt(0)}</div>
                    <div className="student-info">
                        <span className="student-name">{row.name}</span>
                        <span className="student-roll">{row.rollNo}</span>
                    </div>
                </div>
            )
        },
        { header: 'Program', accessor: 'program' },
        {
            header: 'Current Attendance',
            accessor: 'attendance',
            render: (row) => <span className="attendance-percent">{row.attendance}%</span>
        },
        {
            header: 'Today\'s Status',
            accessor: 'status',
            render: (row) => (
                <div className="attendance-buttons">
                    <button
                        className={`att-btn present ${attendance[row.id] === 'present' ? 'active' : ''}`}
                        onClick={() => markAttendance(row.id, 'present')}
                    >
                        <Check size={16} /> Present
                    </button>
                    <button
                        className={`att-btn absent ${attendance[row.id] === 'absent' ? 'active' : ''}`}
                        onClick={() => markAttendance(row.id, 'absent')}
                    >
                        <X size={16} /> Absent
                    </button>
                </div>
            )
        },
    ];

    const semesterOptions = mockSemesters.slice(0, 3).map(sem => ({
        value: sem.id.toString(),
        label: `Semester ${sem.id}`,
    }));

    return (
        <div className="teacher-page">
            <div className="page-header">
                <div>
                    <h1>Attendance Management</h1>
                    <p>Mark and manage student attendance</p>
                </div>
            </div>

            <Card className="attendance-card">
                <div className="attendance-toolbar">
                    <div className="toolbar-left">
                        <Select
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value)}
                            options={semesterOptions}
                        />
                        <div className="date-picker">
                            <Calendar size={18} />
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="toolbar-right">
                        <Button variant="outline" size="sm" onClick={() => markAll('present')}>
                            Mark All Present
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => markAll('absent')}>
                            Mark All Absent
                        </Button>
                        <Button variant="primary" icon={Save}>
                            Save Attendance
                        </Button>
                    </div>
                </div>

                <Table
                    columns={columns}
                    data={students}
                    emptyMessage="No students found in this semester"
                />
            </Card>
        </div>
    );
}
