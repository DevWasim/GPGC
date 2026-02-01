import { useState, useEffect } from 'react';
import { Calendar, Check, X, Save, Download, Loader, AlertCircle } from 'lucide-react';
import { Card, Button, Select, Table, Alert } from '../../components';
import TeacherService from '../../services/teacherService';
import './TeacherPages.css';

export default function AttendanceManagement() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [students, setStudents] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [subjects, setSubjects] = useState([]);

    // State for selections
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendance, setAttendance] = useState({});

    // Fetch initial data (semesters)
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setLoading(true);
                const data = await TeacherService.getDashboardStats(); // Used to get assigned semesters
                if (data.semesters && data.semesters.length > 0) {
                    setSemesters(data.semesters);
                    setSelectedSemester(data.semesters[0].id.toString());
                }
            } catch (err) {
                console.error('Failed to fetch semesters:', err);
                setError('Failed to load semesters. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // Fetch subjects when semester changes (mocked for now as we don't have a direct endpoint in the service yet, 
    // strictly speaking we should have one, but we'll assume for this task we might need to add it or use a workaround.
    // actually, let's just fetch all subjects for the semester if possible, or assume all are relevant.
    // WAIT: The teacher service doesn't have getSubjects. Let's look at the database. 
    // Teachers are assigned to semesters. Subjects belong to semesters. 
    // Ideally we need an endpoint to get subjects for a semester. 
    // checking TeacherService.js... 
    // It doesn't seem to have a dedicated `getSubjects` for teacher. 
    // We can assume for now that we might only need semester, OR we need to add that endpoint.
    // However, the prompt says "make the attendance work". Attendance needs subject_id.
    // So we MUST have a subject selector. 
    // Let's add a `getSemesterSubjects` to TeacherService in the backend later. 
    // For now, on the frontend, let's implement the logic assuming the endpoint exists or we can fetch it.
    // Actually, looking at `getDashboardStats`, it returns related data. 
    // Let's rely on fetching students first.

    // We need to fetch students when semester changes.
    useEffect(() => {
        if (!selectedSemester) return;

        const fetchStudentsAndSubjects = async () => {
            try {
                setLoading(true);

                // Fetch students
                const studentsData = await TeacherService.getSemesterStudents(selectedSemester);
                setStudents(studentsData.students || []);

                // Fetch subjects - we might need to add this capability. 
                // For now, let's try to get it. If not available, we can't mark attendance.
                // NOTE: I will add the backend endpoint for this in the next step.
                const subjectsData = await TeacherService.getSemesterSubjects(selectedSemester);
                setSubjects(subjectsData.subjects || []);
                if (subjectsData.subjects && subjectsData.subjects.length > 0) {
                    setSelectedSubject(subjectsData.subjects[0].id.toString());
                }

                // Reset attendance state
                setAttendance({});
            } catch (err) {
                console.error('Failed to fetch data:', err);
                setError('Failed to load students and subjects.');
            } finally {
                setLoading(false);
            }
        };

        fetchStudentsAndSubjects();
    }, [selectedSemester]);

    // Check if selected date is Sunday
    const isSunday = (dateString) => {
        const date = new Date(dateString);
        return date.getDay() === 0; // 0 is Sunday
    };

    const handleDateChange = (e) => {
        const date = e.target.value;
        setSelectedDate(date);
        setAttendance({}); // Reset attendance for new date (or fetch existing)

        // Fetch existing attendance for this date
        if (selectedSemester && selectedSubject && date) {
            fetchAttendanceForDate(selectedSemester, selectedSubject, date);
        }
    };

    const fetchAttendanceForDate = async (semId, subId, date) => {
        try {
            const data = await TeacherService.getAttendance({
                semester_id: semId,
                subject_id: subId,
                date: date
            });

            if (data.attendance && data.attendance.length > 0) {
                const newAttendance = {};
                data.attendance.forEach(record => {
                    newAttendance[record.student_id] = record.status;
                });
                setAttendance(newAttendance);
            }
        } catch (err) {
            console.error("Error fetching existing attendance", err);
        }
    };

    // Also fetch attendance when subject changes
    useEffect(() => {
        if (selectedSemester && selectedSubject && selectedDate) {
            fetchAttendanceForDate(selectedSemester, selectedSubject, selectedDate);
        }
    }, [selectedSubject]);


    const markAttendance = (studentId, status) => {
        if (isSunday(selectedDate)) return;
        setAttendance(prev => ({ ...prev, [studentId]: status }));
    };

    const markAll = (status) => {
        if (isSunday(selectedDate)) return;
        const newAttendance = { ...attendance };
        students.forEach(s => { newAttendance[s.id] = status; });
        setAttendance(newAttendance);
    };

    const handleSave = async () => {
        if (isSunday(selectedDate)) {
            setError('Cannot save attendance on Sundays.');
            return;
        }
        if (!selectedSubject) {
            setError('Please select a subject.');
            return;
        }

        try {
            setSaving(true);
            setError(null);
            setSuccess(null);

            const attendanceList = Object.entries(attendance).map(([studentId, status]) => ({
                student_id: parseInt(studentId),
                status
            }));

            if (attendanceList.length === 0) {
                setError('No attendance marked to save.');
                return;
            }

            await TeacherService.markAttendance({
                semester_id: parseInt(selectedSemester),
                subject_id: parseInt(selectedSubject),
                date: selectedDate,
                attendance: attendanceList
            });

            setSuccess('Attendance saved successfully!');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Failed to save attendance:', err);
            setError(err.response?.data?.message || 'Failed to save attendance');
        } finally {
            setSaving(false);
        }
    };

    const handleExportCSV = async () => {
        try {
            setExporting(true);
            // In a real app, this would call a backend endpoint that returns a blob/file
            // For now, let's implement the frontend download logic if the backend supports it
            // checking implementation plan... we need to add a generateReport method.

            const response = await TeacherService.downloadAttendanceReport({
                semester_id: selectedSemester,
                subject_id: selectedSubject,
                // potentially date range or month
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `attendance_report_${selectedDate}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();

        } catch (err) {
            console.error('Export failed:', err);
            setError('Failed to export attendance report.');
        } finally {
            setExporting(false);
        }
    };

    const columns = [
        {
            header: 'Student',
            accessor: 'user.name', // Access nested user name
            render: (row) => (
                <div className="student-cell">
                    <div className="student-avatar">{row.user?.name?.charAt(0) || 'S'}</div>
                    <div className="student-info">
                        <span className="student-name">{row.user?.name || 'Unknown'}</span>
                        <span className="student-roll">{row.roll_no}</span>
                    </div>
                </div>
            )
        },
        // Program is nested or direct? Check Student model. 
        // Student model has program.
        { header: 'Program', accessor: 'program' },
        {
            header: 'Status',
            accessor: 'status',
            render: (row) => (
                <div className="attendance-buttons">
                    <button
                        className={`att-btn present ${attendance[row.id] === 'present' ? 'active' : ''}`}
                        onClick={() => markAttendance(row.id, 'present')}
                        disabled={isSunday(selectedDate)}
                    >
                        <Check size={16} /> Present
                    </button>
                    <button
                        className={`att-btn absent ${attendance[row.id] === 'absent' ? 'active' : ''}`}
                        onClick={() => markAttendance(row.id, 'absent')}
                        disabled={isSunday(selectedDate)}
                    >
                        <X size={16} /> Absent
                    </button>
                </div>
            )
        },
    ];

    const semesterOptions = semesters.map(sem => ({
        value: sem.id.toString(),
        label: sem.name,
    }));

    const subjectOptions = subjects.map(sub => ({
        value: sub.id.toString(),
        label: sub.name,
    }));

    return (
        <div className="teacher-page">
            <div className="page-header">
                <div>
                    <h1>Attendance Management</h1>
                    <p>Mark and manage student attendance</p>
                </div>
                <Button
                    variant="outline"
                    icon={Download}
                    onClick={handleExportCSV}
                    disabled={exporting || !selectedSubject}
                >
                    {exporting ? 'Exporting...' : 'Export CSV'}
                </Button>
            </div>

            {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
            {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}

            {isSunday(selectedDate) && (
                <Alert type="warning" message="Attendance cannot be marked or saved on Sundays (Off-day)." />
            )}

            <Card className="attendance-card">
                <div className="attendance-toolbar">
                    <div className="toolbar-left">
                        <Select
                            label="Semester"
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value)}
                            options={semesterOptions}
                            disabled={loading}
                        />
                        <Select
                            label="Subject"
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            options={subjectOptions}
                            disabled={loading || subjects.length === 0}
                        />
                        <div className="date-picker-container">
                            <label>Date</label>
                            <div className="date-picker">
                                <Calendar size={18} />
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={handleDateChange}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="toolbar-right">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => markAll('present')}
                            disabled={isSunday(selectedDate) || saving || students.length === 0}
                        >
                            Mark All Present
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => markAll('absent')}
                            disabled={isSunday(selectedDate) || saving || students.length === 0}
                        >
                            Mark All Absent
                        </Button>
                        <Button
                            variant="primary"
                            icon={saving ? Loader : Save}
                            onClick={handleSave}
                            disabled={isSunday(selectedDate) || saving || students.length === 0}
                        >
                            {saving ? 'Saving...' : 'Save Attendance'}
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <Loader className="animate-spin" size={32} />
                        <p>Loading students...</p>
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        data={students}
                        emptyMessage="No students found in this semester"
                    />
                )}
            </Card>
        </div>
    );
}
