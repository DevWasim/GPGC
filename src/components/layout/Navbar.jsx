import { useState } from 'react';
import { Menu, Bell, Search, ChevronDown, User, Settings, LogOut } from 'lucide-react';
import './Navbar.css';

export default function Navbar({
    user,
    onMenuClick,
    onLogout,
    sidebarCollapsed
}) {
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);

    const notifications = [
        { id: 1, title: 'New student enrolled', time: '2 min ago', unread: true },
        { id: 2, title: 'Homework submitted', time: '1 hour ago', unread: true },
        { id: 3, title: 'Test results published', time: '3 hours ago', unread: false },
    ];

    const unreadCount = notifications.filter(n => n.unread).length;

    return (
        <header className={`navbar ${sidebarCollapsed ? 'expanded' : ''}`}>
            <div className="navbar-left">
                <button className="menu-btn" onClick={onMenuClick}>
                    <Menu size={22} />
                </button>
                <div className="search-box">
                    <Search size={18} />
                    <input type="text" placeholder="Search..." />
                </div>
            </div>

            <div className="navbar-right">
                <div className="notification-wrapper">
                    <button
                        className="nav-btn notification-btn"
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
                    </button>

                    {showNotifications && (
                        <div className="dropdown notification-dropdown">
                            <div className="dropdown-header">
                                <h4>Notifications</h4>
                                <button className="mark-read">Mark all read</button>
                            </div>
                            <div className="notification-list">
                                {notifications.map(notif => (
                                    <div key={notif.id} className={`notification-item ${notif.unread ? 'unread' : ''}`}>
                                        <div className="notification-dot"></div>
                                        <div className="notification-content">
                                            <p>{notif.title}</p>
                                            <span>{notif.time}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="dropdown-footer">
                                <button>View all notifications</button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="profile-wrapper">
                    <button
                        className="profile-btn"
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                    >
                        <div className="profile-avatar">
                            {user?.avatar ? (
                                <img src={user.avatar} alt={user.name} />
                            ) : (
                                <span>{user?.name?.charAt(0) || 'U'}</span>
                            )}
                        </div>
                        <div className="profile-info">
                            <span className="profile-name">{user?.name || 'User'}</span>
                            <span className="profile-role">{user?.role || 'Role'}</span>
                        </div>
                        <ChevronDown size={16} />
                    </button>

                    {showProfileMenu && (
                        <div className="dropdown profile-dropdown">
                            <div className="dropdown-item">
                                <User size={18} />
                                <span>My Profile</span>
                            </div>
                            <div className="dropdown-item">
                                <Settings size={18} />
                                <span>Settings</span>
                            </div>
                            <div className="dropdown-divider"></div>
                            <div className="dropdown-item logout" onClick={onLogout}>
                                <LogOut size={18} />
                                <span>Logout</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
