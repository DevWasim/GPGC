import { useState } from 'react';
import { Users, MessageSquare } from 'lucide-react';
import { Card, ChatBox, Select } from '../../components';
import { mockStudents, mockChatMessages } from '../../data/mockData';
import './TeacherPages.css';

export default function TeacherChat() {
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [selectedSemester, setSelectedSemester] = useState('3');
    const [messages, setMessages] = useState([
        { id: 1, senderId: 1, text: 'Hello sir, I have a question about the assignment.', timestamp: new Date().toISOString() },
        { id: 2, senderId: 'teacher', text: 'Sure, what would you like to know?', timestamp: new Date().toISOString() },
        { id: 3, senderId: 1, text: 'Can we extend the deadline by 2 days?', timestamp: new Date().toISOString() },
    ]);

    const students = mockStudents.filter(s => s.semester === parseInt(selectedSemester));

    const handleSendMessage = (text) => {
        setMessages(prev => [...prev, {
            id: Date.now(),
            senderId: 'teacher',
            text,
            timestamp: new Date().toISOString(),
        }]);
    };

    const semesterOptions = [
        { value: '1', label: 'Semester 1' },
        { value: '2', label: 'Semester 2' },
        { value: '3', label: 'Semester 3' },
    ];

    return (
        <div className="teacher-page chat-page">
            <div className="page-header">
                <div>
                    <h1>Chat with Students</h1>
                    <p>Communicate with your students</p>
                </div>
            </div>

            <div className="chat-layout">
                <Card className="student-list-card">
                    <div className="list-header">
                        <h3>Students</h3>
                        <Select
                            value={selectedSemester}
                            onChange={(e) => {
                                setSelectedSemester(e.target.value);
                                setSelectedStudent(null);
                            }}
                            options={semesterOptions}
                        />
                    </div>
                    <div className="student-list">
                        {students.map(student => (
                            <div
                                key={student.id}
                                className={`student-item ${selectedStudent?.id === student.id ? 'active' : ''}`}
                                onClick={() => setSelectedStudent(student)}
                            >
                                <div className="student-avatar">{student.name.charAt(0)}</div>
                                <div className="student-info">
                                    <span className="student-name">{student.name}</span>
                                    <span className="student-roll">{student.rollNo}</span>
                                </div>
                                <span className="online-dot"></span>
                            </div>
                        ))}
                    </div>
                </Card>

                <div className="chat-container">
                    {selectedStudent ? (
                        <ChatBox
                            messages={messages}
                            currentUser={{ id: 'teacher', name: 'Teacher' }}
                            recipient={selectedStudent}
                            onSendMessage={handleSendMessage}
                        />
                    ) : (
                        <Card className="no-chat">
                            <MessageSquare size={48} />
                            <h3>Select a Student</h3>
                            <p>Choose a student from the list to start chatting</p>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
