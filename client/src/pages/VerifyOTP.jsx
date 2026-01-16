import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import OTPInput from '../components/OTPInput';
import Button from '../components/Button';

const VerifyOTP = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const { verifyOTP, resendOTP } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email;

    useEffect(() => {
        if (!email) {
            navigate('/login');
        }
    }, [email, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (otp.length !== 6) return;

        setLoading(true);
        const { success } = await verifyOTP(email, otp);
        setLoading(false);

        if (success) {
            navigate('/reminders');
        }
    };

    const handleResend = async () => {
        await resendOTP(email);
    };

    return (
        <AuthCard title="Verify Account" subtitle={`Enter the code sent to your registered number`}>
            <form onSubmit={handleSubmit}>
                <div className="flex justify-center mb-2">
                    <p className="text-sm text-gray-500 mb-4">Code sent to account associated with {email}</p>
                </div>

                <OTPInput length={6} onChange={setOtp} />

                <Button type="submit" isLoading={loading} disabled={otp.length !== 6}>
                    Verify Authorization Code
                </Button>

                <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                    Didn't receive the code?{' '}
                    <button
                        type="button"
                        onClick={handleResend}
                        className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 focus:outline-none"
                    >
                        Resend Code
                    </button>
                </div>
            </form>
        </AuthCard>
    );
};

export default VerifyOTP;
