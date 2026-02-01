import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Image, Smile } from 'lucide-react';
import './ChatBox.css';

export default function ChatBox({
    messages = [],
    currentUser,
    recipient,
    onSendMessage,
    onFileUpload,
}) {
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (newMessage.trim()) {
            onSendMessage?.(newMessage.trim());
            setNewMessage('');
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="chat-box">
            <div className="chat-header">
                <div className="chat-recipient">
                    <div className="recipient-avatar">
                        {recipient?.avatar ? (
                            <img src={recipient.avatar} alt={recipient.name} />
                        ) : (
                            <span>{recipient?.name?.charAt(0) || 'U'}</span>
                        )}
                        <span className="status-dot online"></span>
                    </div>
                    <div className="recipient-info">
                        <h4>{recipient?.name || 'Chat'}</h4>
                        <span className="recipient-status">Online</span>
                    </div>
                </div>
            </div>

            <div className="chat-messages">
                {messages.map((msg, index) => (
                    <div
                        key={msg.id || index}
                        className={`message ${msg.senderId === currentUser?.id ? 'sent' : 'received'}`}
                    >
                        {msg.senderId !== currentUser?.id && (
                            <div className="message-avatar">
                                {msg.senderAvatar ? (
                                    <img src={msg.senderAvatar} alt={msg.senderName} />
                                ) : (
                                    <span>{msg.senderName?.charAt(0) || 'U'}</span>
                                )}
                            </div>
                        )}
                        <div className="message-content">
                            <div className="message-bubble">
                                {msg.text}
                                {msg.file && (
                                    <div className="message-file">
                                        <Paperclip size={14} />
                                        <span>{msg.file.name}</span>
                                    </div>
                                )}
                            </div>
                            <span className="message-time">{formatTime(msg.timestamp)}</span>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input">
                <button className="input-action" onClick={() => onFileUpload?.()}>
                    <Paperclip size={20} />
                </button>
                <button className="input-action">
                    <Image size={20} />
                </button>
                <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    rows={1}
                />
                <button className="input-action">
                    <Smile size={20} />
                </button>
                <button
                    className="send-btn"
                    onClick={handleSend}
                    disabled={!newMessage.trim()}
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    );
}
