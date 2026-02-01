import { useState, useEffect } from 'react';
import { User, Lock, Bell, Palette, Save, Camera } from 'lucide-react';
import { Card, Button, Input, Select, Alert } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './Settings.css';

export default function AdminSettings() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    // Profile state
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        department: 'Administration',
        designation: 'Principal / HOD',
    });

    // Security state
    const [security, setSecurity] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    // Notifications state (stored in localStorage)
    const [notifications, setNotifications] = useState({
        emailNotifications: true,
        pushNotifications: true,
        weeklyReports: false,
        systemAlerts: true,
    });

    // Appearance state (stored in localStorage)
    const [appearance, setAppearance] = useState({
        theme: 'light',
        sidebarStyle: 'expanded',
    });

    // Load user data
    useEffect(() => {
        if (user) {
            setProfile(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || '',
            }));
        }

        // Load notifications from localStorage
        const savedNotifications = localStorage.getItem('notificationPrefs');
        if (savedNotifications) {
            setNotifications(JSON.parse(savedNotifications));
        }

        // Load appearance from localStorage
        const savedAppearance = localStorage.getItem('appearancePrefs');
        if (savedAppearance) {
            setAppearance(JSON.parse(savedAppearance));
        }
    }, [user]);

    // Show success message
    const showSuccess = (message = 'Settings saved successfully!') => {
        setSaved(message);
        setTimeout(() => setSaved(false), 3000);
    };

    // Show error message
    const showError = (message) => {
        setError(message);
        setTimeout(() => setError(null), 5000);
    };

    // Handle profile save
    const handleSaveProfile = async () => {
        setLoading(true);
        setError(null);
        try {
            await api.put(`/admin/users/${user.id}`, {
                name: profile.name,
                email: profile.email,
            });

            // Update localStorage with new user data
            const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
            storedUser.name = profile.name;
            storedUser.email = profile.email;
            localStorage.setItem('user', JSON.stringify(storedUser));

            showSuccess('Profile updated successfully!');
        } catch (err) {
            showError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    // Handle password change
    const handleUpdatePassword = async () => {
        // Validation
        if (!security.currentPassword || !security.newPassword || !security.confirmPassword) {
            showError('Please fill in all password fields');
            return;
        }

        if (security.newPassword !== security.confirmPassword) {
            showError('New passwords do not match');
            return;
        }

        if (security.newPassword.length < 6) {
            showError('New password must be at least 6 characters');
            return;
        }

        setLoading(true);
        setError(null);
        try {
            await api.post('/auth/change-password', {
                currentPassword: security.currentPassword,
                newPassword: security.newPassword,
            });

            setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' });
            showSuccess('Password updated successfully!');
        } catch (err) {
            showError(err.response?.data?.message || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    // Handle notification preferences save
    const handleSaveNotifications = () => {
        localStorage.setItem('notificationPrefs', JSON.stringify(notifications));
        showSuccess('Notification preferences saved!');
    };

    // Handle appearance save
    const handleSaveAppearance = () => {
        localStorage.setItem('appearancePrefs', JSON.stringify(appearance));

        // Apply theme immediately
        document.documentElement.setAttribute('data-theme', appearance.theme);

        // Apply sidebar style immediately
        document.documentElement.setAttribute('data-sidebar', appearance.sidebarStyle);

        showSuccess('Appearance settings saved!');
    };

    // Handle theme change
    const handleThemeChange = (theme) => {
        setAppearance(prev => ({ ...prev, theme }));
    };

    // Handle notification toggle
    const handleNotificationToggle = (key) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette },
    ];

    const notificationItems = [
        { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive email updates about new enrollments' },
        { key: 'pushNotifications', label: 'Push Notifications', description: 'Receive push notifications in browser' },
        { key: 'weeklyReports', label: 'Weekly Reports', description: 'Get weekly summary reports via email' },
        { key: 'systemAlerts', label: 'System Alerts', description: 'Critical system and security alerts' },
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
                    message={typeof saved === 'string' ? saved : 'Settings saved successfully!'}
                    onDismiss={() => setSaved(false)}
                />
            )}

            {error && (
                <Alert
                    type="error"
                    message={error}
                    onDismiss={() => setError(null)}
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
                                    <button className="avatar-upload" title="Avatar upload coming soon">
                                        <Camera size={16} />
                                    </button>
                                </div>
                                <div className="avatar-info">
                                    <h4>{profile.name}</h4>
                                    <p>{profile.designation}</p>
                                </div>
                            </div>

                            <form className="settings-form" onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }}>
                                <div className="form-row">
                                    <Input
                                        label="Full Name"
                                        value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                        required
                                    />
                                    <Input
                                        label="Email Address"
                                        type="email"
                                        value={profile.email}
                                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-row">
                                    <Input
                                        label="Phone Number"
                                        value={profile.phone}
                                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                        placeholder="Enter phone number"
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
                                    <Button variant="primary" icon={Save} type="submit" loading={loading} disabled={loading}>
                                        Save Changes
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'security' && (
                        <Card title="Change Password" subtitle="Update your password to keep your account secure">
                            <form className="settings-form" onSubmit={(e) => { e.preventDefault(); handleUpdatePassword(); }}>
                                <Input
                                    label="Current Password"
                                    type="password"
                                    value={security.currentPassword}
                                    onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                                    placeholder="Enter current password"
                                    required
                                />
                                <Input
                                    label="New Password"
                                    type="password"
                                    value={security.newPassword}
                                    onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                                    placeholder="Enter new password (min 6 characters)"
                                    required
                                />
                                <Input
                                    label="Confirm New Password"
                                    type="password"
                                    value={security.confirmPassword}
                                    onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                                    placeholder="Confirm new password"
                                    required
                                />
                                <div className="form-actions">
                                    <Button variant="primary" icon={Save} type="submit" loading={loading} disabled={loading}>
                                        Update Password
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'notifications' && (
                        <Card title="Notification Preferences" subtitle="Manage how you receive notifications">
                            <div className="notification-settings">
                                {notificationItems.map((item) => (
                                    <div key={item.key} className="notification-item">
                                        <div className="notification-info">
                                            <span className="notification-label">{item.label}</span>
                                            <span className="notification-desc">{item.description}</span>
                                        </div>
                                        <label className="toggle-switch">
                                            <input
                                                type="checkbox"
                                                checked={notifications[item.key]}
                                                onChange={() => handleNotificationToggle(item.key)}
                                            />
                                            <span className="toggle-slider"></span>
                                        </label>
                                    </div>
                                ))}
                            </div>
                            <div className="form-actions">
                                <Button variant="primary" icon={Save} onClick={handleSaveNotifications}>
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
                                        <button
                                            className={`theme-option ${appearance.theme === 'light' ? 'active' : ''}`}
                                            onClick={() => handleThemeChange('light')}
                                        >
                                            <div className="theme-preview light"></div>
                                            <span>Light</span>
                                        </button>
                                        <button
                                            className={`theme-option ${appearance.theme === 'dark' ? 'active' : ''}`}
                                            onClick={() => handleThemeChange('dark')}
                                        >
                                            <div className="theme-preview dark"></div>
                                            <span>Dark</span>
                                        </button>
                                        <button
                                            className={`theme-option ${appearance.theme === 'auto' ? 'active' : ''}`}
                                            onClick={() => handleThemeChange('auto')}
                                        >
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
                                        value={appearance.sidebarStyle}
                                        onChange={(e) => setAppearance({ ...appearance, sidebarStyle: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="form-actions">
                                <Button variant="primary" icon={Save} onClick={handleSaveAppearance}>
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
