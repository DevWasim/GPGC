import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar, Navbar } from '../components';
import { useAuth } from '../context/AuthContext';
import './DashboardLayout.css';

export default function DashboardLayout({ children }) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const toggleSidebar = () => {
        if (window.innerWidth <= 991) {
            setSidebarOpen(!sidebarOpen);
        } else {
            setSidebarCollapsed(!sidebarCollapsed);
        }
    };

    return (
        <div className={`dashboard-layout ${sidebarOpen ? 'sidebar-open' : ''}`}>
            <Sidebar
                role={user?.role}
                collapsed={sidebarCollapsed}
                onToggle={toggleSidebar}
                onLogout={handleLogout}
            />

            {sidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            )}

            <Navbar
                user={user}
                onMenuClick={toggleSidebar}
                onLogout={handleLogout}
                sidebarCollapsed={sidebarCollapsed}
            />

            <main className={`dashboard-content ${sidebarCollapsed ? 'expanded' : ''}`}>
                <div className="content-wrapper">
                    {children || <Outlet />}
                </div>
            </main>
        </div>
    );
}
