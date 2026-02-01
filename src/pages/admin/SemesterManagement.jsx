import { useState, useEffect } from 'react';
import { Plus, BookOpen, Users } from 'lucide-react';
import { Button, Modal, Input } from '../../components';
import AdminService from '../../services/adminService';
import './SemesterManagement.css';

export default function SemesterManagement() {
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true);

    // Semester Add/Edit State
    const [showModal, setShowModal] = useState(false);
    const [selectedSemester, setSelectedSemester] = useState(null);
    const [formData, setFormData] = useState({ name: '' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Subject Management State
    const [showSubjectModal, setShowSubjectModal] = useState(false);
    const [subjectFormData, setSubjectFormData] = useState({ name: '', code: '', credit_hours: 3 });
    const [editingSubject, setEditingSubject] = useState(null);

    const fetchSemesters = async () => {
        try {
            setLoading(true);
            const data = await AdminService.getSemesters();
            setSemesters(data.semesters || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSemesters();
    }, []);

    // Semester Handlers
    const handleAdd = () => {
        setSelectedSemester(null);
        setFormData({ name: '' });
        setShowModal(true);
    };

    const handleEdit = (semester) => {
        setSelectedSemester(semester);
        setFormData({ name: semester.name });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        console.log('handleSubmit called, formData:', formData);
        setError('');
        setSubmitting(true);

        try {
            if (selectedSemester) {
                console.log('Updating semester:', selectedSemester.id);
                await AdminService.updateSemester(selectedSemester.id, formData);
            } else {
                console.log('Creating new semester');
                await AdminService.createSemester(formData);
            }
            console.log('Success!');
            fetchSemesters();
            setShowModal(false);
            setSelectedSemester(null);
        } catch (err) {
            console.error('Semester submit error:', err);
            setError(err.response?.data?.message || err.message || 'Failed to save semester');
        } finally {
            setSubmitting(false);
        }
    };

    // Subject Handlers
    const handleManageSubjects = (semester) => {
        setSelectedSemester(semester);
        setSubjectFormData({ name: '', code: '', credit_hours: 3 });
        setEditingSubject(null);
        setShowSubjectModal(true);
    };

    const handleSubjectSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...subjectFormData,
                semester_id: selectedSemester.id
            };

            if (editingSubject) {
                await AdminService.updateSubject(editingSubject.id, payload);
            } else {
                await AdminService.createSubject(payload);
            }

            fetchSemesters(); // Refresh full list
            setSubjectFormData({ name: '', code: '', credit_hours: 3 });
            setEditingSubject(null);
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditSubject = (subject) => {
        setEditingSubject(subject);
        setSubjectFormData({
            name: subject.name,
            code: subject.code || '',
            credit_hours: subject.credit_hours || 3
        });
    };

    const handleDeleteSubject = async (subjectId) => {
        if (!window.confirm("Are you sure you want to delete this subject?")) return;
        try {
            await AdminService.deleteSubject(subjectId);
            fetchSemesters();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="management-page">
            <div className="page-header">
                <div>
                    <h1>Semester Management</h1>
                    <p>Manage academic semesters and subjects</p>
                </div>
                <Button icon={Plus} onClick={handleAdd}>
                    Add Semester
                </Button>
            </div>

            <div className="semesters-grid">
                {semesters.map(semester => (
                    <div key={semester.id} className="semester-card">
                        <div className="semester-header">
                            <h3>{semester.name}</h3>
                            <div className="semester-actions">
                                <button
                                    className="action-btn edit"
                                    onClick={() => handleEdit(semester)}
                                >
                                    Edit
                                </button>
                            </div>
                        </div>
                        <div className="semester-stats">
                            <div className="stat">
                                <Users size={16} />
                                <span>{semester.studentCount || 0} Students</span>
                            </div>
                            <div className="stat">
                                <BookOpen size={16} />
                                <span>{semester.subjectCount || 0} Subjects</span>
                            </div>
                        </div>
                        <div className="semester-subjects">
                            <div className="subjects-header">
                                <h4>Subjects</h4>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleManageSubjects(semester)}
                                >
                                    Manage Subjects
                                </Button>
                            </div>
                            <div className="subjects-list">
                                {semester.subjects && semester.subjects.length > 0 ? (
                                    semester.subjects.slice(0, 5).map((subject, index) => (
                                        <span key={index} className="subject-tag">
                                            {subject.name}
                                        </span>
                                    ))
                                ) : (
                                    <span className="no-data">No subjects added</span>
                                )}
                                {semester.subjects && semester.subjects.length > 5 && (
                                    <span className="more-tag">+{semester.subjects.length - 5} more</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add/Edit Semester Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); setError(''); }}
                title={selectedSemester ? "Edit Semester" : "Add New Semester"}
                size="sm"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => { setShowModal(false); setError(''); }} disabled={submitting}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSubmit} loading={submitting} disabled={submitting}>
                            {selectedSemester ? "Update" : "Add Semester"}
                        </Button>
                    </>
                }
            >
                <form className="modal-form" onSubmit={handleSubmit}>
                    {error && <div className="error-message" style={{ color: 'red', marginBottom: '1rem', padding: '0.5rem', background: '#fee', borderRadius: '4px' }}>{error}</div>}
                    <Input
                        label="Semester Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Semester 1"
                        required
                    />
                </form>
            </Modal>

            {/* Subject Management Modal */}
            <Modal
                isOpen={showSubjectModal}
                onClose={() => setShowSubjectModal(false)}
                title={`Manage Subjects - ${selectedSemester?.name}`}
                size="lg"
                footer={
                    <Button variant="ghost" onClick={() => setShowSubjectModal(false)}>
                        Close
                    </Button>
                }
            >
                <div className="subject-management">
                    {/* Add/Edit Subject Form */}
                    <form className="subject-form" onSubmit={handleSubjectSubmit}>
                        <div className="form-row">
                            <Input
                                placeholder="Subject Name"
                                value={subjectFormData.name}
                                onChange={(e) => setSubjectFormData({ ...subjectFormData, name: e.target.value })}
                                required
                            />
                            <Input
                                placeholder="Code (e.g. CS101)"
                                value={subjectFormData.code}
                                onChange={(e) => setSubjectFormData({ ...subjectFormData, code: e.target.value })}
                                style={{ width: '150px' }}
                            />
                            <Input
                                type="number"
                                placeholder="Cr. Hrs"
                                value={subjectFormData.credit_hours}
                                onChange={(e) => setSubjectFormData({ ...subjectFormData, credit_hours: e.target.value })}
                                style={{ width: '100px' }}
                                required
                            />
                            <Button type="submit" variant="secondary">
                                {editingSubject ? 'Update' : 'Add'}
                            </Button>
                            {editingSubject && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => {
                                        setEditingSubject(null);
                                        setSubjectFormData({ name: '', code: '', credit_hours: 3 });
                                    }}
                                >
                                    Cancel
                                </Button>
                            )}
                        </div>
                    </form>

                    {/* Subjects List Table */}
                    <div className="subjects-table-container">
                        <table className="subjects-table">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Name</th>
                                    <th>Cr. Hrs</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedSemester?.subjects?.map(subject => (
                                    <tr key={subject.id}>
                                        <td>{subject.code || '-'}</td>
                                        <td>{subject.name}</td>
                                        <td>{subject.credit_hours || '-'}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <button className="action-btn edit" onClick={() => handleEditSubject(subject)}>
                                                    <div className="icon">✎</div>
                                                </button>
                                                <button className="action-btn delete" onClick={() => handleDeleteSubject(subject.id)}>
                                                    <div className="icon">🗑</div>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {(!selectedSemester?.subjects || selectedSemester.subjects.length === 0) && (
                                    <tr>
                                        <td colSpan="4" className="text-center">No subjects found for this semester</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
