import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import { Button, Input } from '../../components';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await login(email, password);

            if (result.success) {
                // Redirect based on role
                switch (result.user.role) {
                    case 'admin':
                        navigate('/admin');
                        break;
                    case 'teacher':
                        navigate('/teacher');
                        break;
                    case 'student':
                        navigate('/student');
                        break;
                    default:
                        navigate('/');
                }
            } else {
                setError(result.error || 'Login failed');
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-header">
                <div className="login-icon accent">
                    <LogIn size={28} />
                </div>
                <h2>Welcome Back</h2>
                <p>Sign in to your account</p>
            </div>

            {error && (
                <div className="login-error">
                    {error}
                </div>
            )}

            <form className="login-form" onSubmit={handleSubmit}>
                <Input
                    label="Email Address"
                    type="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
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
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={loading}
                >
                    Sign In
                </Button>
            </form>

            <div className="login-footer">
                <Link to="/" className="back-link">← Back to home</Link>
            </div>

            <div className="demo-credentials">
                <p><strong>Admin:</strong> admin@gpgc.edu.pk / admin123</p>
            </div>
        </div>
    );
}
