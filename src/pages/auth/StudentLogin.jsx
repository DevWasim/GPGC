import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, GraduationCap } from 'lucide-react';
import { Button, Input } from '../../components';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

export default function StudentLogin() {
    const [email, setEmail] = useState('usman@student.gpgc.edu.pk');
    const [password, setPassword] = useState('password');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await login(email, password, 'student');

            if (result.success) {
                navigate('/student');
            } else {
                setError(result.error);
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-header">
                <div className="login-icon student">
                    <GraduationCap size={28} />
                </div>
                <h2>Student Login</h2>
                <p>Sign in to access your portal</p>
            </div>

            {error && (
                <div className="login-error">
                    {error}
                </div>
            )}

            <form className="login-form" onSubmit={handleSubmit}>
                <Input
                    label="Email / Roll Number"
                    type="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email or roll number"
                    icon={Mail}
                    required
                />

                <Input
                    label="Password"
                    type="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    icon={Lock}
                    required
                />

                <div className="login-options">
                    <label className="remember-me">
                        <input type="checkbox" defaultChecked />
                        <span>Remember me</span>
                    </label>
                    <a href="#" className="forgot-link">Forgot password?</a>
                </div>

                <Button
                    type="submit"
                    variant="warning"
                    size="lg"
                    fullWidth
                    loading={loading}
                >
                    Sign In
                </Button>
            </form>

            <div className="login-footer">
                <Link to="/" className="back-link">← Back to role selection</Link>
            </div>


        </div>
    );
}
