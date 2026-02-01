import { useState, useEffect } from 'react';
import { Shield, ToggleLeft, ToggleRight, Search, Users, GraduationCap, Check, X } from 'lucide-react';
import { Card, Table, Select, Button } from '../../components';
import AdminService from '../../services/adminService';
import './AccessControl.css';

export default function AccessControl() {
    const [activeTab, setActiveTab] = useState('teachers');
    const [filterSemester, setFilterSemester] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const [teachers, setTeachers] = useState([]);
    const [students, setStudents] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [teachersData, studentsData, semestersData] = await Promise.all([
                    AdminService.getUsers({ role: 'teacher', limit: 100 }),
                    AdminService.getUsers({ role: 'student', limit: 100 }),
                    AdminService.getSemesters()
                ]);

                setTeachers(teachersData.users || []);
                setStudents(studentsData.users || []);
                setSemesters(semestersData.semesters || []);
            } catch (err) {
                console.error("Failed to load access control data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Helper to check if teacher has access to semester (using teacher profile's assignments)
    // For now, we'll assume 'active' status means access is granted to the system.
    // Granular semester access might need a different UI approach if not directly in user object.

    const toggleStatus = async (user, type) => {
        try {
            const newStatus = user.status === 'active' ? 'inactive' : 'active';
            await AdminService.updateUser(user.id, { status: newStatus });

            // Update local state
            if (type === 'teacher') {
                setTeachers(teachers.map(t => t.id === user.id ? { ...t, status: newStatus } : t));
            } else {
                setStudents(students.map(s => s.id === user.id ? { ...s, status: newStatus } : s));
            }
        } catch (err) {
            console.error('Failed to toggle status', err);
        }
    };

    const semesterOptions = [
        { value: '', label: 'All Semesters' },
        ...semesters.map(s => ({ value: s.id.toString(), label: s.name }))
    ];

    const filteredTeachers = teachers.filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
        // For teachers, finding by semester is tricky without complex data structure.
        // We'll skip semester filter for teachers for now or implement if needed.
        return matchesSearch;
    });

    const filteredStudents = students.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSemester = !filterSemester || (s.studentProfile?.semester?.id.toString() === filterSemester);
        return matchesSearch && matchesSemester;
    });

    return (
        <div className="access-page">
            <div className="page-header">
                <div>
                    <h1>Access Control</h1>
                    <p>Manage access permissions for teachers and students</p>
                </div>
                <div className="access-info">
                    <Shield size={20} />
                    <span>Control semester access</span>
                </div>
            </div>

            <div className="access-tabs">
                <button
                    className={`access-tab ${activeTab === 'teachers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('teachers')}
                >
                    <Users size={18} />
                    Teachers
                    <span className="count">{teachers.length}</span>
                </button>
                <button
                    className={`access-tab ${activeTab === 'students' ? 'active' : ''}`}
                    onClick={() => setActiveTab('students')}
                >
                    <GraduationCap size={18} />
                    Students
                    <span className="count">{students.length}</span>
                </button>
            </div>

            <Card className="access-card">
                <div className="access-toolbar">
                    <div className="search-input">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder={`Search ${activeTab}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select
                        value={filterSemester}
                        onChange={(e) => setFilterSemester(e.target.value)}
                        options={semesterOptions}
                        className="filter-select"
                    />
                </div>

                {activeTab === 'teachers' && (
                    <div className="access-list">
                        {filteredTeachers.map(teacher => (
                            <div key={teacher.id} className="access-item">
                                <div className="access-user">
                                    <div className="user-avatar">{teacher.name.charAt(0)}</div>
                                    <div className="user-info">
                                        <span className="user-name">{teacher.name}</span>
                                        <span className="user-detail">{teacher.teacherProfile?.designation || 'Teacher'}</span>
                                    </div>
                                </div>

                                <div className="access-semesters">
                                    {/* Simplified view: Just show status toggle for now */}
                                    <span className={`status-badge ${teacher.status}`}>
                                        {teacher.status}
                                    </span>
                                </div>

                                <button
                                    className={`access-toggle ${teacher.status === 'active' ? 'active' : ''}`}
                                    onClick={() => toggleStatus(teacher, 'teacher')}
                                >
                                    {teacher.status === 'active' ? (
                                        <ToggleRight size={28} />
                                    ) : (
                                        <ToggleLeft size={28} />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'students' && (
                    <div className="access-list">
                        {filteredStudents.map(student => (
                            <div key={student.id} className="access-item student">
                                <div className="access-user">
                                    <div className="user-avatar student">{student.name.charAt(0)}</div>
                                    <div className="user-info">
                                        <span className="user-name">{student.name}</span>
                                        <span className="user-detail">{student.studentProfile?.roll_no || 'N/A'}</span>
                                    </div>
                                </div>

                                <div className="student-semester">
                                    <span className="semester-label">
                                        {student.studentProfile?.semester?.name || 'Unassigned'}
                                    </span>
                                </div>

                                <button
                                    className={`access-toggle ${student.status === 'active' ? 'active' : ''}`}
                                    onClick={() => toggleStatus(student, 'student')}
                                >
                                    {student.status === 'active' ? (
                                        <ToggleRight size={28} />
                                    ) : (
                                        <ToggleLeft size={28} />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}
