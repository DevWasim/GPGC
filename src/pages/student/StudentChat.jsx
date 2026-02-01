import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Paperclip, X, Loader2, Download, FileText, Image } from 'lucide-react';
import { Card } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentPages.css';

export default function StudentChat() {
    const { user } = useAuth();
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [teachers, setTeachers] = useState([]);
    const [semester, setSemester] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [error, setError] = useState(null);

    // File upload
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Fetch teachers on mount
    useEffect(() => {
        fetchTeachers();
    }, []);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Fetch chat history when teacher is selected
    useEffect(() => {
        if (selectedTeacher) {
            fetchChatHistory(selectedTeacher.userId);
        }
    }, [selectedTeacher]);

    const fetchTeachers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/student/chat/teachers');
            if (response.data.success) {
                setTeachers(response.data.data.teachers || []);
                setSemester(response.data.data.semester || null);
            }
        } catch (err) {
            setError('Failed to load teachers');
            console.error('Error fetching teachers:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchChatHistory = async (teacherUserId) => {
        try {
            setLoadingMessages(true);
            const response = await api.get(`/student/chat/history/${teacherUserId}`);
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
        if (!selectedTeacher) return;

        try {
            setSending(true);

            const formData = new FormData();
            formData.append('message', newMessage.trim());
            formData.append('receiverId', selectedTeacher.userId);

            if (selectedFile) {
                formData.append('files', selectedFile);
            }

            const response = await api.post('/student/chat/send', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                setMessages(prev => [...prev, response.data.data.message]);
            }
            setNewMessage('');
            setSelectedFile(null);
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

    const currentUserId = user?.id;

    if (loading) {
        return (
            <div className="student-page chat-page">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading chat...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="student-page chat-page">
            <div className="page-header">
                <div>
                    <h1>Chat with Teachers</h1>
                    <p>Communicate with your course instructors{semester ? ` - ${semester.name}` : ''}</p>
                </div>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="chat-layout">
                <Card className="teacher-list-card">
                    <div className="list-header">
                        <h3>Teachers</h3>
                    </div>
                    <div className="teacher-list">
                        {teachers.length === 0 ? (
                            <div className="no-teachers">
                                <p>No teachers assigned to your semester</p>
                            </div>
                        ) : (
                            teachers.map(teacher => (
                                <div
                                    key={teacher.id}
                                    className={`teacher-item ${selectedTeacher?.id === teacher.id ? 'active' : ''}`}
                                    onClick={() => setSelectedTeacher(teacher)}
                                >
                                    <div className="teacher-avatar">{teacher.name?.charAt(0) || '?'}</div>
                                    <div className="teacher-info">
                                        <span className="teacher-name">{teacher.name}</span>
                                        <span className="teacher-dept">{teacher.designation || teacher.department || ''}</span>
                                    </div>
                                    <span className={`status-dot ${teacher.status === 'active' ? 'online' : 'offline'}`}></span>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <div className="chat-container">
                    {selectedTeacher ? (
                        <Card className="chat-box-card">
                            <div className="chat-header">
                                <div className="chat-recipient">
                                    <div className="recipient-avatar">
                                        <span>{selectedTeacher.name?.charAt(0) || '?'}</span>
                                    </div>
                                    <div className="recipient-info">
                                        <h4>{selectedTeacher.name}</h4>
                                        <div className="recipient-details">
                                            <span className="designation">{selectedTeacher.designation}</span>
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
                            <h3>Select a Teacher</h3>
                            <p>Choose a teacher from the list to start chatting</p>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
