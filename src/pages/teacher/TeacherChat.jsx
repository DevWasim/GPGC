import { useState, useEffect, useRef } from 'react';
import { Users, MessageSquare, Send, Paperclip, X, Check, Loader2, Download, FileText, Image } from 'lucide-react';
import { Card, Select } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './TeacherPages.css';

export default function TeacherChat() {
    const { user } = useAuth();
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [selectedSemester, setSelectedSemester] = useState('all');
    const [semesters, setSemesters] = useState([]);
    const [students, setStudents] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [error, setError] = useState(null);

    // Broadcast mode
    const [broadcastMode, setBroadcastMode] = useState(false);
    const [broadcastSemester, setBroadcastSemester] = useState('');

    // File upload
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Fetch students on mount
    useEffect(() => {
        fetchStudents();
    }, []);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Fetch chat history when student is selected
    useEffect(() => {
        if (selectedStudent) {
            fetchChatHistory(selectedStudent.userId);
        }
    }, [selectedStudent]);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const response = await api.get('/teacher/chat/students');
            if (response.data.success) {
                setSemesters(response.data.data.semesters || []);
                setStudents(response.data.data.students || []);
                if (response.data.data.semesters?.length > 0) {
                    setSelectedSemester('all');
                }
            }
        } catch (err) {
            setError('Failed to load students');
            console.error('Error fetching students:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchChatHistory = async (studentUserId) => {
        try {
            setLoadingMessages(true);
            const response = await api.get(`/teacher/chat/history/${studentUserId}`);
            if (response.data.success) {
                setMessages(response.data.data.messages || []);
            }
        } catch (err) {
            console.error('Error fetching chat history:', err);
            setMessages([]);
        } finally {
            setLoadingMessages(false);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() && !selectedFile) return;
        if (!selectedStudent && !broadcastMode) return;

        try {
            setSending(true);

            const formData = new FormData();
            formData.append('message', newMessage.trim());

            if (selectedFile) {
                formData.append('files', selectedFile);
            }

            if (broadcastMode && broadcastSemester) {
                formData.append('semesterId', broadcastSemester);
                await api.post('/teacher/chat/broadcast', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                // Clear state after broadcast
                setNewMessage('');
                setSelectedFile(null);
                setBroadcastMode(false);
                setBroadcastSemester('');
            } else if (selectedStudent) {
                if (!selectedStudent.userId) {
                    setError('Student user ID is missing');
                    return;
                }
                formData.append('receiverId', selectedStudent.userId);
                const response = await api.post('/teacher/chat/send', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                if (response.data.success) {
                    // Add the new message to the list
                    setMessages(prev => [...prev, response.data.data.message]);
                }
                setNewMessage('');
                setSelectedFile(null);
            }
        } catch (err) {
            console.error('Error sending message:', err);
            const errorMsg = err.response?.data?.message || err.message || 'Failed to send message';
            setError(errorMsg);
        } finally {
            setSending(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (10MB max)
            if (file.size > 10 * 1024 * 1024) {
                setError('File size must be less than 10MB');
                return;
            }
            setSelectedFile(file);
        }
    };

    const removeSelectedFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        }
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getFileIcon = (fileType) => {
        if (fileType?.startsWith('image/')) {
            return <Image size={16} />;
        }
        return <FileText size={16} />;
    };

    // Filter students by selected semester
    const filteredStudents = selectedSemester === 'all'
        ? students
        : students.filter(s => s.semesterId === parseInt(selectedSemester));

    const semesterOptions = [
        { value: 'all', label: 'All Semesters' },
        ...semesters.map(s => ({ value: s.id.toString(), label: s.name }))
    ];

    // Get current user ID from auth context
    const currentUserId = user?.id;

    if (loading) {
        return (
            <div className="teacher-page chat-page">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading chat...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="teacher-page chat-page">
            <div className="page-header">
                <div>
                    <h1>Chat with Students</h1>
                    <p>Communicate with your students</p>
                </div>
                <button
                    className={`btn ${broadcastMode ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => setBroadcastMode(!broadcastMode)}
                >
                    {broadcastMode ? 'Cancel Broadcast' : 'Broadcast Message'}
                </button>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="chat-layout">
                <Card className="student-list-card">
                    <div className="list-header">
                        <h3><Users size={18} /> Students</h3>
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
                        {filteredStudents.length === 0 ? (
                            <div className="no-students">
                                <p>No students found</p>
                            </div>
                        ) : (
                            filteredStudents.map(student => (
                                <div
                                    key={student.id}
                                    className={`student-item ${selectedStudent?.id === student.id ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedStudent(student);
                                        setBroadcastMode(false);
                                    }}
                                >
                                    <div className="student-avatar">{student.name?.charAt(0) || '?'}</div>
                                    <div className="student-info">
                                        <span className="student-name">{student.name}</span>
                                        <span className="student-roll">{student.rollNo}</span>
                                        <span className="student-semester-badge">{student.semesterName}</span>
                                    </div>
                                    <span className={`status-dot ${student.status === 'active' ? 'online' : 'offline'}`}></span>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <div className="chat-container">
                    {broadcastMode ? (
                        <Card className="broadcast-card">
                            <div className="broadcast-header">
                                <MessageSquare size={24} />
                                <h3>Broadcast Message</h3>
                            </div>
                            <p>Send a message to all students in a semester</p>

                            <div className="broadcast-form">
                                <Select
                                    value={broadcastSemester}
                                    onChange={(e) => setBroadcastSemester(e.target.value)}
                                    options={[
                                        { value: '', label: 'Select Semester' },
                                        ...semesters.map(s => ({ value: s.id.toString(), label: s.name }))
                                    ]}
                                />

                                <div className="chat-input broadcast-input">
                                    {selectedFile && (
                                        <div className="selected-file">
                                            <span>{selectedFile.name}</span>
                                            <button onClick={removeSelectedFile}><X size={14} /></button>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileSelect}
                                        style={{ display: 'none' }}
                                    />
                                    <button
                                        className="input-action"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Paperclip size={20} />
                                    </button>
                                    <textarea
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="Type your broadcast message..."
                                        rows={3}
                                    />
                                    <button
                                        className="send-btn"
                                        onClick={handleSendMessage}
                                        disabled={(!newMessage.trim() && !selectedFile) || !broadcastSemester || sending}
                                    >
                                        {sending ? <Loader2 className="spin" size={18} /> : <Send size={18} />}
                                    </button>
                                </div>
                            </div>
                        </Card>
                    ) : selectedStudent ? (
                        <Card className="chat-box-card">
                            <div className="chat-header">
                                <div className="chat-recipient">
                                    <div className="recipient-avatar">
                                        <span>{selectedStudent.name?.charAt(0) || '?'}</span>
                                    </div>
                                    <div className="recipient-info">
                                        <h4>{selectedStudent.name}</h4>
                                        <div className="recipient-details">
                                            <span className="roll-number">{selectedStudent.rollNo}</span>
                                            <span className="semester-name">{selectedStudent.semesterName}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="chat-messages">
                                {loadingMessages ? (
                                    <div className="loading-messages">
                                        <Loader2 className="spin" size={24} />
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="no-messages">
                                        <MessageSquare size={48} />
                                        <p>No messages yet. Start the conversation!</p>
                                    </div>
                                ) : (
                                    messages.map((msg, index) => (
                                        <div
                                            key={msg.id || index}
                                            className={`message ${msg.senderId === currentUserId ? 'sent' : 'received'}`}
                                        >
                                            <div className="message-content">
                                                {msg.isBroadcast && (
                                                    <span className="broadcast-badge">Broadcast</span>
                                                )}
                                                <div className="message-bubble">
                                                    {msg.message}
                                                    {msg.fileUrl && (
                                                        <div className="message-file">
                                                            {getFileIcon(msg.fileType)}
                                                            <a
                                                                href={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${msg.fileUrl}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                download={msg.fileName}
                                                            >
                                                                {msg.fileName}
                                                            </a>
                                                            <Download size={14} />
                                                        </div>
                                                    )}
                                                </div>
                                                <span className="message-time">
                                                    {formatDate(msg.timestamp)} {formatTime(msg.timestamp)}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="chat-input">
                                {selectedFile && (
                                    <div className="selected-file">
                                        <span>{selectedFile.name}</span>
                                        <button onClick={removeSelectedFile}><X size={14} /></button>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    style={{ display: 'none' }}
                                />
                                <button
                                    className="input-action"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Paperclip size={20} />
                                </button>
                                <textarea
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Type a message..."
                                    rows={1}
                                />
                                <button
                                    className="send-btn"
                                    onClick={handleSendMessage}
                                    disabled={(!newMessage.trim() && !selectedFile) || sending}
                                >
                                    {sending ? <Loader2 className="spin" size={18} /> : <Send size={18} />}
                                </button>
                            </div>
                        </Card>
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
