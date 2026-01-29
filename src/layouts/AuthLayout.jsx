import { Outlet } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import './AuthLayout.css';

export default function AuthLayout({ children }) {
    return (
        <div className="auth-layout">
            <div className="auth-background">
                <div className="bg-gradient"></div>
                <div className="bg-pattern"></div>
            </div>

            <div className="auth-container">
                <div className="auth-branding">
                    <div className="auth-logo">
                        <GraduationCap size={48} />
                    </div>
                    <h1>GPGC Bannu</h1>
                    <p>Government Post Graduate College</p>
                    <p className="tagline">Excellence in Education Since 1951</p>
                </div>

                <div className="auth-content">
                    {children || <Outlet />}
                </div>
            </div>

            <footer className="auth-footer">
                <p>© 2024 Government Post Graduate College, Bannu. All rights reserved.</p>
            </footer>
        </div>
    );
}
