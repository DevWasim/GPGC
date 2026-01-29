import { useNavigate } from 'react-router-dom';
import { UserCog, GraduationCap, Users } from 'lucide-react';
import './RoleSelect.css';

const roles = [
    {
        id: 'admin',
        title: 'Administrator',
        subtitle: 'HOD / Principal',
        description: 'Full system access and control over teachers, students, and semesters.',
        icon: UserCog,
        color: 'primary',
        path: '/login',
    },
    {
        id: 'teacher',
        title: 'Teacher',
        subtitle: 'Faculty Member',
        description: 'Manage attendance, tests, homework, and student evaluations.',
        icon: Users,
        color: 'secondary',
        path: '/login',
    },
    {
        id: 'student',
        title: 'Student',
        subtitle: 'Enrolled Student',
        description: 'Access tests, submit homework, view results and attendance.',
        icon: GraduationCap,
        color: 'accent',
        path: '/login',
    },
];

export default function RoleSelect() {
    const navigate = useNavigate();

    return (
        <div className="role-select">
            <div className="role-header">
                <h2>Welcome to GPGC Bannu</h2>
                <p>Select your role to continue</p>
            </div>

            <div className="role-cards">
                {roles.map((role) => (
                    <div
                        key={role.id}
                        className={`role-card role-${role.color}`}
                        onClick={() => navigate(role.path)}
                    >
                        <div className="role-icon">
                            <role.icon size={32} />
                        </div>
                        <h3>{role.title}</h3>
                        <span className="role-subtitle">{role.subtitle}</span>
                        <p>{role.description}</p>
                        <div className="role-arrow">→</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
