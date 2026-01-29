import { useState, useEffect } from 'react';
import { User, Lock, Bell, Palette, Save, Camera } from 'lucide-react';
import { Card, Button, Input, Select, Alert } from '../../components';
import { useAuth } from '../../context/AuthContext';
import AdminService from '../../services/adminService';
import './Settings.css';

export default function AdminSettings() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState(null);

    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        department: 'Administration',
        designation: 'Principal / HOD',
    });

    useEffect(() => {
        if (user) {
            setProfile(prev => ({
                ...prev,
                name: user.name,
                email: user.email,
                // Add other fields if available in user object
            }));
        }
    }, [user]);

    const [security, setSecurity] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const handleSaveProfile = async () => {
        try {
            await AdminService.updateUser(user.id, {
                name: profile.name,
                email: profile.email
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            setError(err.message);
            setTimeout(() => setError(null), 3000);
        }
    };

    const handleUpdatePassword = async () => {
        if (security.newPassword !== security.confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        try {
            await AdminService.updateUserPassword(user.id, security.newPassword);
            setSaved(true);
            setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette },
    ];

    return (
        <div className="settings-page">
            <div className="page-header">
                <h1>Settings</h1>
                <p>Manage your account settings and preferences</p>
            </div>

            {saved && (
                <Alert
                    type="success"
                    message="Settings saved successfully!"
                    onDismiss={() => setSaved(false)}
                />
            )}

            <div className="settings-layout">
                <div className="settings-sidebar">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="settings-content">
                    {activeTab === 'profile' && (
                        <Card title="Profile Information" subtitle="Update your personal details">
                            <div className="profile-avatar-section">
                                <div className="profile-avatar-large">
                                    <span>{profile.name.charAt(0)}</span>
                                    <button className="avatar-upload">
                                        <Camera size={16} />
                                    </button>
                                </div>
                                <div className="avatar-info">
                                    <h4>{profile.name}</h4>
                                    <p>{profile.designation}</p>
                                </div>
                            </div>

                            <form className="settings-form">
                                <div className="form-row">
                                    <Input
                                        label="Full Name"
                                        value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                    />
                                    <Input
                                        label="Email Address"
                                        type="email"
                                        value={profile.email}
                                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                    />
                                </div>
                                <div className="form-row">
                                    <Input
                                        label="Phone Number"
                                        value={profile.phone}
                                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                    />
                                    <Input
                                        label="Department"
                                        value={profile.department}
                                        onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                                    />
                                </div>
                                <Input
                                    label="Designation"
                                    value={profile.designation}
                                    onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                                />
                                <div className="form-actions">
                                    <Button variant="primary" icon={Save} onClick={handleSaveProfile}>
                                        Save Changes
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'security' && (
                        <Card title="Change Password" subtitle="Update your password to keep your account secure">
                            <form className="settings-form">
                                <Input
                                    label="Current Password"
                                    type="password"
                                    value={security.currentPassword}
                                    onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                                    placeholder="Enter current password"
                                />
                                <Input
                                    label="New Password"
                                    type="password"
                                    value={security.newPassword}
                                    onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                                    placeholder="Enter new password"
                                />
                                <Input
                                    label="Confirm New Password"
                                    type="password"
                                    value={security.confirmPassword}
                                    onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                                    placeholder="Confirm new password"
                                />
                                <div className="form-actions">
                                    <Button variant="primary" icon={Save} onClick={handleUpdatePassword}>
                                        Update Password
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'notifications' && (
                        <Card title="Notification Preferences" subtitle="Manage how you receive notifications">
                            <div className="notification-settings">
                                {[
                                    { label: 'Email Notifications', description: 'Receive email updates about new enrollments' },
                                    { label: 'Push Notifications', description: 'Receive push notifications in browser' },
                                    { label: 'Weekly Reports', description: 'Get weekly summary reports via email' },
                                    { label: 'System Alerts', description: 'Critical system and security alerts' },
                                ].map((item, idx) => (
                                    <div key={idx} className="notification-item">
                                        <div className="notification-info">
                                            <span className="notification-label">{item.label}</span>
                                            <span className="notification-desc">{item.description}</span>
                                        </div>
                                        <label className="toggle-switch">
                                            <input type="checkbox" defaultChecked={idx < 2} />
                                            <span className="toggle-slider"></span>
                                        </label>
                                    </div>
                                ))}
                            </div>
                            <div className="form-actions">
                                <Button variant="primary" icon={Save} onClick={handleSave}>
                                    Save Preferences
                                </Button>
                            </div>
                        </Card>
                    )}

                    {activeTab === 'appearance' && (
                        <Card title="Appearance Settings" subtitle="Customize your dashboard appearance">
                            <div className="appearance-settings">
                                <div className="setting-group">
                                    <label>Theme</label>
                                    <div className="theme-options">
                                        <button className="theme-option active">
                                            <div className="theme-preview light"></div>
                                            <span>Light</span>
                                        </button>
                                        <button className="theme-option">
                                            <div className="theme-preview dark"></div>
                                            <span>Dark</span>
                                        </button>
                                        <button className="theme-option">
                                            <div className="theme-preview auto"></div>
                                            <span>Auto</span>
                                        </button>
                                    </div>
                                </div>
                                <div className="setting-group">
                                    <label>Sidebar Style</label>
                                    <Select
                                        options={[
                                            { value: 'expanded', label: 'Expanded' },
                                            { value: 'collapsed', label: 'Collapsed' },
                                            { value: 'auto', label: 'Auto-collapse' },
                                        ]}
                                        value="expanded"
                                        onChange={() => { }}
                                    />
                                </div>
                            </div>
                            <div className="form-actions">
                                <Button variant="primary" icon={Save} onClick={handleSave}>
                                    Save Appearance
                                </Button>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
