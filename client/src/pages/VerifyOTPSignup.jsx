import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import OTPInput from '../components/OTPInput';
import Button from '../components/Button';

const VerifyOTPSignup = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const { verifyOTP } = useAuth(); // We can reuse verifyOTP or make a specific one if needed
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
        if (otp.length !== 6) return;

        setLoading(true);
        const result = await verifyOTP(mobile, otp);
        setLoading(false);

        if (result.success) {
            navigate('/create-password', { state: { mobile } });
        }
    };

    return (
        <AuthCard title="Verification" subtitle="Step 2 of 3: Enter OTP">
            <form onSubmit={handleSubmit}>
                <div className="flex justify-center mb-6">
                    <p className="text-sm text-gray-500">
                        Code sent to <strong>{mobile}</strong>
                    </p>
                </div>

                <OTPInput length={6} onChange={setOtp} />

                <Button type="submit" isLoading={loading} disabled={otp.length !== 6}>
                    Verify
                </Button>
            </form>
        </AuthCard>
    );
};

export default VerifyOTPSignup;
