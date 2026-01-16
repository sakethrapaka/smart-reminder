import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import OTPInput from '../components/OTPInput';
import Input from '../components/Input';
import Button from '../components/Button';

const ResetPassword = () => {
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { resetPassword } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const mobile = location.state?.mobile;

    useEffect(() => {
        if (!mobile) {
            navigate('/login');
        }
    }, [mobile, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) return;
        if (otp.length !== 6) return; // Basic validation

        setLoading(true);
        const result = await resetPassword(mobile, otp, newPassword);
        setLoading(false);

        if (result.success) {
            navigate('/login');
        }
    };

    return (
        <AuthCard title="New Password" subtitle="Verify and set new password">
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">OTP sent to {mobile}</label>
                    <OTPInput length={6} onChange={setOtp} />
                </div>

                <Input
                    id="newPassword"
                    type="password"
                    label="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                    error={newPassword !== confirmPassword && confirmPassword ? "Passwords do not match" : ""}
                    required
                />

                <Button type="submit" isLoading={loading} disabled={otp.length !== 6}>
                    Reset Password
                </Button>
            </form>
        </AuthCard>
    );
};

export default ResetPassword;
