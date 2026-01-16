import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import Input from '../components/Input';
import Button from '../components/Button';

const ForgotPassword = () => {
    const [mobile, setMobile] = useState('');
    const [loading, setLoading] = useState(false);
    const { forgotPassword } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await forgotPassword(mobile);
        setLoading(false);

        if (result.success) {
            navigate('/reset-password', { state: { mobile } });
        }
    };

    return (
        <AuthCard title="Reset Password" subtitle="Enter your mobile number">
            <form onSubmit={handleSubmit}>
                <Input
                    id="mobile"
                    type="tel"
                    label="Mobile Number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+1234567890"
                    required
                />

                <div className="mt-4">
                    <Button type="submit" isLoading={loading}>
                        Send OTP
                    </Button>
                </div>
            </form>
        </AuthCard>
    );
};

export default ForgotPassword;
