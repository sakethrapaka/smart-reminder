import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import Input from '../components/Input';
import Button from '../components/Button';

const Login = () => {
    const [formData, setFormData] = useState({
        mobile: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await login(formData.mobile, formData.password);
        setLoading(false);

        if (result.success) {
            navigate('/reminders');
        }
    };

    return (
        <AuthCard title="Welcome Back" subtitle="Log in to your account">
            <form onSubmit={handleSubmit}>
                <Input
                    id="mobile"
                    type="tel"
                    label="Mobile Number"
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="+1234567890"
                    required
                />
                <Input
                    id="password"
                    type="password"
                    label="Password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                />

                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                        {/* Remember me could go here */}
                    </div>

                    <div className="text-sm">
                        <Link to="/forgot-password" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                            Forgot password?
                        </Link>
                    </div>
                </div>

                <Button type="submit" isLoading={loading}>
                    Log In
                </Button>

                <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                    Don't have an account?{' '}
                    <Link
                        to="/register"
                        className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                    >
                        Sign up
                    </Link>
                </div>
            </form>
        </AuthCard>
    );
};

export default Login;
