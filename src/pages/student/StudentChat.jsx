import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { Card, ChatBox } from '../../components';
import { mockTeachers } from '../../data/mockData';
import './StudentPages.css';

export default function StudentChat() {
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [messages, setMessages] = useState([
        { id: 1, senderId: 't1', text: 'Hello! How can I help you today?', timestamp: new Date().toISOString() },
        { id: 2, senderId: 'student', text: 'Sir, I have a question about the assignment deadline.', timestamp: new Date().toISOString() },
        { id: 3, senderId: 't1', text: 'Sure, what would you like to know?', timestamp: new Date().toISOString() },
    ]);

    const teachers = mockTeachers.filter(t => t.semesters.includes(3));

    const handleSendMessage = (text) => {
        setMessages(prev => [...prev, {
            id: Date.now(),
            senderId: 'student',
            text,
            timestamp: new Date().toISOString(),
        }]);
    };

    return (
        <div className="student-page chat-page">
            <div className="page-header">
                <h1>Chat with Teachers</h1>
                <p>Communicate with your course instructors</p>
            </div>

            <div className="chat-layout">
                <Card className="teacher-list-card">
                    <div className="list-header">
                        <h3>Teachers</h3>
                    </div>
                    <div className="teacher-list">
                        {teachers.map(teacher => (
                            <div
                                key={teacher.id}
                                className={`teacher-item ${selectedTeacher?.id === teacher.id ? 'active' : ''}`}
                                onClick={() => setSelectedTeacher(teacher)}
                            >
                                <div className="teacher-avatar">{teacher.name.charAt(0)}</div>
                                <div className="teacher-info">
                                    <span className="teacher-name">{teacher.name}</span>
                                    <span className="teacher-dept">{teacher.department}</span>
                                </div>
                                <span className="online-dot"></span>
                            </div>
                        ))}
                    </div>
                </Card>

                <div className="chat-container">
                    {selectedTeacher ? (
                        <ChatBox
                            messages={messages}
                            currentUser={{ id: 'student', name: 'Student' }}
                            recipient={selectedTeacher}
                            onSendMessage={handleSendMessage}
                        />
                    ) : (
                        <Card className="no-chat">
                            <MessageSquare size={48} />
                            <h3>Select a Teacher</h3>
                            <p>Choose a teacher from the list to start chatting</p>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
