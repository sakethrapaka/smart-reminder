import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import Input from '../components/Input';
import Button from '../components/Button';

const CreatePassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { createPassword } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const mobile = location.state?.mobile;

    useEffect(() => {
        if (!mobile) {
            navigate('/register');
        }
    }, [mobile, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            // Simple error handling, could use toast
            return;
        }

        setLoading(true);
        const result = await createPassword(mobile, password);
        setLoading(false);

        if (result.success) {
            navigate('/login');
        }
    };

    return (
        <AuthCard title="Secure Account" subtitle="Step 3 of 3: Create Password">
            <form onSubmit={handleSubmit}>
                <Input
                    id="password"
                    type="password"
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                />

                <Input
                    id="confirmPassword"
                    type="password"
                    label="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    error={password !== confirmPassword && confirmPassword ? "Passwords do not match" : ""}
                    required
                />

                <Button type="submit" isLoading={loading}>
                    Create Account
                </Button>
            </form>
        </AuthCard>
    );
};

export default CreatePassword;
