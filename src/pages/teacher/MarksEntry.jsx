import { useState } from 'react';
import { Save, Download, BarChart2 } from 'lucide-react';
import { Card, Button, Select, Input, Table } from '../../components';
import { mockStudents, mockSemesters } from '../../data/mockData';
import './TeacherPages.css';

export default function MarksEntry() {
    const [selectedSemester, setSelectedSemester] = useState('3');
    const [selectedSubject, setSelectedSubject] = useState('data-structures');
    const [marks, setMarks] = useState({});

    const students = mockStudents.filter(s => s.semester === parseInt(selectedSemester));

    const updateMarks = (studentId, field, value) => {
        setMarks(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], [field]: value }
        }));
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
                    value={marks[row.id]?.midterm || ''}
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
                    value={marks[row.id]?.assignments || ''}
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
                    value={marks[row.id]?.final || ''}
                    onChange={(e) => updateMarks(row.id, 'final', e.target.value)}
                />
            )
        },
        {
            header: 'Total',
            accessor: 'total',
            render: (row) => {
                const m = marks[row.id] || {};
                const total = (parseInt(m.midterm) || 0) + (parseInt(m.assignments) || 0) + (parseInt(m.final) || 0);
                return <span className="total-marks">{total || '-'}</span>;
            }
        },
        {
            header: 'Grade',
            accessor: 'grade',
            render: (row) => {
                const m = marks[row.id] || {};
                const total = (parseInt(m.midterm) || 0) + (parseInt(m.assignments) || 0) + (parseInt(m.final) || 0);
                const percentage = (total / 180) * 100;
                let grade = '-';
                if (total > 0) {
                    if (percentage >= 90) grade = 'A+';
                    else if (percentage >= 80) grade = 'A';
                    else if (percentage >= 70) grade = 'B';
                    else if (percentage >= 60) grade = 'C';
                    else if (percentage >= 50) grade = 'D';
                    else grade = 'F';
                }
                return <span className={`grade-badge ${grade.replace('+', '-plus')}`}>{grade}</span>;
            }
        },
    ];

    const semesterOptions = mockSemesters.slice(0, 3).map(sem => ({
        value: sem.id.toString(),
        label: `Semester ${sem.id}`,
    }));

    const subjectOptions = [
        { value: 'data-structures', label: 'Data Structures' },
        { value: 'oop', label: 'Object Oriented Programming' },
        { value: 'dld', label: 'Digital Logic Design' },
        { value: 'discrete', label: 'Discrete Mathematics' },
    ];

    return (
        <div className="teacher-page">
            <div className="page-header">
                <div>
                    <h1>Marks & Results</h1>
                    <p>Enter and manage student marks</p>
                </div>
                <div className="header-actions">
                    <Button variant="outline" icon={Download}>Export</Button>
                    <Button variant="primary" icon={Save}>Save Marks</Button>
                </div>
            </div>

            <Card className="marks-card">
                <div className="marks-toolbar">
                    <Select
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        options={semesterOptions}
                    />
                    <Select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        options={subjectOptions}
                    />
                    <div className="marks-stats">
                        <div className="stat-item">
                            <BarChart2 size={18} />
                            <span>Class Average: <strong>72%</strong></span>
                        </div>
                    </div>
                </div>

                <Table
                    columns={columns}
                    data={students}
                    emptyMessage="No students found"
                />
            </Card>
        </div>
    );
}
