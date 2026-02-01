import { useState, useEffect } from 'react';
import { Save, Download, BarChart2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import { Card, Button, Select, Input, Table } from '../../components';
import './TeacherPages.css';

export default function MarksEntry() {
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [semesters, setSemesters] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [marks, setMarks] = useState({});

    // Fetch Semesters on Mount
    useEffect(() => {
        const fetchSemesters = async () => {
            try {
                const response = await api.get('/teacher/semesters');
                if (response.data.success) {
                    const sems = response.data.data.semesters;
                    setSemesters(sems.map(s => ({ value: s.id, label: s.name })));
                    if (sems.length > 0) setSelectedSemester(sems[0].id);
                }
            } catch (error) {
                console.error('Failed to fetch semesters:', error);
                toast.error('Failed to load semesters');
            }
        };
        fetchSemesters();
    }, []);

    // Fetch Subjects when Semester changes
    useEffect(() => {
        if (!selectedSemester) return;
        const fetchSubjects = async () => {
            try {
                const response = await api.get(`/teacher/semesters/${selectedSemester}/subjects`);
                if (response.data.success) {
                    const subs = response.data.data.subjects;
                    setSubjects(subs.map(s => ({ value: s.id, label: s.name })));
                    if (subs.length > 0) setSelectedSubject(subs[0].id);
                    else setSelectedSubject('');
                }
            } catch (error) {
                console.error('Failed to fetch subjects:', error);
            }
        };
        fetchSubjects();
    }, [selectedSemester]);

    // Fetch Marks/Students when Subject changes
    useEffect(() => {
        if (!selectedSemester || !selectedSubject) return;

        const fetchMarks = async () => {
            setLoading(true);
            try {
                const response = await api.get('/teacher/marks', {
                    params: { semester_id: selectedSemester, subject_id: selectedSubject }
                });
                if (response.data.success) {
                    const studentData = response.data.data.students;
                    setStudents(studentData);

                    // Initialize marks state
                    const initialMarks = {};
                    studentData.forEach(s => {
                        initialMarks[s.id] = {
                            midterm: s.midterm,
                            assignments: s.assignments,
                            final: s.final
                        };
                    });
                    setMarks(initialMarks);
                }
            } catch (error) {
                console.error('Failed to fetch marks:', error);
                toast.error('Failed to load marks');
            } finally {
                setLoading(false);
            }
        };
        fetchMarks();
    }, [selectedSemester, selectedSubject]);

    const updateMarks = (studentId, field, value) => {
        setMarks(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], [field]: value }
        }));
    };

    const handleSave = async () => {
        if (!selectedSemester || !selectedSubject) return;
        setSaving(true);
        try {
            const marksData = Object.keys(marks).map(studentId => ({
                student_id: parseInt(studentId),
                midterm: marks[studentId].midterm,
                assignments: marks[studentId].assignments,
                final: marks[studentId].final
            }));

            await api.post('/teacher/marks', {
                semester_id: selectedSemester,
                subject_id: selectedSubject,
                marks: marksData
            });

            toast.success('Marks saved successfully');

            // Refresh data to get calculated totals/grades
            const response = await api.get('/teacher/marks', {
                params: { semester_id: selectedSemester, subject_id: selectedSubject }
            });
            if (response.data.success) {
                setStudents(response.data.data.students);
            }

        } catch (error) {
            console.error('Failed to save marks:', error);
            toast.error('Failed to save marks');
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        {
            header: 'Student',
            accessor: 'name',
            render: (row) => (
                <div className="student-cell">
                    <span className="student-name">{row.name}</span>
                    <span className="student-roll">{row.rollNo}</span>
                </div>
            )
        },
        {
            header: 'Mid Term (50)',
            accessor: 'midterm',
            render: (row) => (
                <input
                    type="number"
                    className="marks-input"
                    placeholder="0"
                    max="50"
                    min="0"
                    value={marks[row.id]?.midterm || 0}
                    onChange={(e) => updateMarks(row.id, 'midterm', e.target.value)}
                />
            )
        },
        {
            header: 'Assignments (30)',
            accessor: 'assignments',
            render: (row) => (
                <input
                    type="number"
                    className="marks-input"
                    placeholder="0"
                    max="30"
                    min="0"
                    value={marks[row.id]?.assignments || 0}
                    onChange={(e) => updateMarks(row.id, 'assignments', e.target.value)}
                />
            )
        },
        {
            header: 'Final (100)',
            accessor: 'final',
            render: (row) => (
                <input
                    type="number"
                    className="marks-input"
                    placeholder="0"
                    max="100"
                    min="0"
                    value={marks[row.id]?.final || 0}
                    onChange={(e) => updateMarks(row.id, 'final', e.target.value)}
                />
            )
        },
        {
            header: 'Total',
            accessor: 'total',
            render: (row) => {
                // Calculate local total for immediate feedback
                const m = marks[row.id] || {};
                const localTotal = (parseFloat(m.midterm) || 0) + (parseFloat(m.assignments) || 0) + (parseFloat(m.final) || 0);
                return <span className="total-marks">{localTotal}</span>;
            }
        },
        {
            header: 'Grade',
            accessor: 'grade',
            render: (row) => {
                // Calculate local grade for immediate feedback
                const m = marks[row.id] || {};
                const total = (parseFloat(m.midterm) || 0) + (parseFloat(m.assignments) || 0) + (parseFloat(m.final) || 0);
                const percentage = (total / 180) * 100;
                let grade = 'F';
                if (percentage >= 90) grade = 'A+';
                else if (percentage >= 80) grade = 'A';
                else if (percentage >= 70) grade = 'B';
                else if (percentage >= 60) grade = 'C';
                else if (percentage >= 50) grade = 'D';

                return <span className={`grade-badge ${grade.replace('+', '-plus')}`}>{grade}</span>;
            }
        },
    ];

    const calculateClassAverage = () => {
        if (students.length === 0) return '0%';
        const totalScore = students.reduce((acc, curr) => acc + (parseFloat(curr.total) || 0), 0);
        // Assuming total possible marks per student is 180
        const avgPercentage = (totalScore / (students.length * 180)) * 100;
        return `${Math.round(avgPercentage)}%`;
    };

    return (
        <div className="teacher-page">
            <div className="page-header">
                <div>
                    <h1>Marks & Results</h1>
                    <p>Enter and manage student marks</p>
                </div>
                <div className="header-actions">
                    <Button variant="outline" icon={Download}>Export</Button>
                    <Button variant="primary" icon={Save} onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : 'Save Marks'}
                    </Button>
                </div>
            </div>

            <Card className="marks-card">
                <div className="marks-toolbar">
                    <Select
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        options={semesters}
                        placeholder="Select Semester"
                    />
                    <Select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        options={subjects}
                        placeholder="Select Subject"
                        disabled={!selectedSemester}
                    />
                    <div className="marks-stats">
                        <div className="stat-item">
                            <BarChart2 size={18} />
                            <span>Class Average: <strong>{calculateClassAverage()}</strong></span>
                        </div>
                    </div>
                </div>

                <Table
                    columns={columns}
                    data={students}
                    emptyMessage={loading ? "Loading..." : "No students found"}
                />
            </Card>
        </div>
    );
}
