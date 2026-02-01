import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    Calendar,
    Shield,
    Settings,
    Activity,
    BookOpen,
    ClipboardList,
    FileText,
    BarChart2,
    MessageSquare,
    CheckSquare,
    ChevronLeft,
    LogOut,
    Home
} from 'lucide-react';
import './Sidebar.css';

const menuItems = {
    admin: [
        { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
        { path: '/admin/teachers', icon: Users, label: 'Teachers' },
        { path: '/admin/students', icon: GraduationCap, label: 'Students' },
        { path: '/admin/semesters', icon: Calendar, label: 'Semesters' },
        { path: '/admin/access', icon: Shield, label: 'Access Control' },
        { path: '/admin/audit-logs', icon: Activity, label: 'Audit Logs' },
        { path: '/admin/settings', icon: Settings, label: 'Settings' },
    ],
    teacher: [
        { path: '/teacher', icon: LayoutDashboard, label: 'Dashboard', exact: true },
        { path: '/teacher/attendance', icon: CheckSquare, label: 'Attendance' },
        { path: '/teacher/tests', icon: ClipboardList, label: 'Tests & Papers' },
        { path: '/teacher/homework', icon: FileText, label: 'Homework' },
        { path: '/teacher/marks', icon: BarChart2, label: 'Marks & Results' },
        { path: '/teacher/chat', icon: MessageSquare, label: 'Chat' },
    ],
    student: [
        { path: '/student', icon: LayoutDashboard, label: 'Dashboard', exact: true },
        { path: '/student/tests', icon: ClipboardList, label: 'Tests & Papers' },
        { path: '/student/homework', icon: FileText, label: 'Homework' },
        { path: '/student/results', icon: BarChart2, label: 'Results' },
        { path: '/student/attendance', icon: CheckSquare, label: 'Attendance' },
        { path: '/student/chat', icon: MessageSquare, label: 'Chat' },
    ],
};

export default function Sidebar({ role, collapsed, onToggle, onLogout }) {
    const location = useLocation();
    const items = menuItems[role] || [];

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="logo-icon">
                        <GraduationCap size={28} />
                    </div>
                    {!collapsed && (
                        <div className="logo-text">
                            <h1>GPGC</h1>
                            <span>Bannu</span>
                        </div>
                    )}
                </div>
                <button className="sidebar-toggle" onClick={onToggle}>
                    <ChevronLeft size={20} />
                </button>
            </div>

            <nav className="sidebar-nav">
                <ul className="nav-list">
                    {items.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    `nav-link ${isActive && (item.exact ? location.pathname === item.path : true) ? 'active' : ''}`
                                }
                                end={item.exact}
                            >
                                <item.icon size={20} />
                                {!collapsed && <span>{item.label}</span>}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <NavLink to="/" className="nav-link home-link">
                    <Home size={20} />
                    {!collapsed && <span>Role Select</span>}
                </NavLink>
                <button className="logout-btn" onClick={onLogout}>
                    <LogOut size={20} />
                    {!collapsed && <span>Logout</span>}
                </button>
            </div>
        </aside>
    );
}
