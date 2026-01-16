import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import Input from '../components/Input';
import Button from '../components/Button';

const Register = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        mobile: ''
    });
    const [loading, setLoading] = useState(false);
    const { registerInit } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const success = await registerInit(formData.firstName, formData.lastName, formData.mobile);
        setLoading(false);

        if (success) {
            navigate('/verify-otp-signup', { state: { mobile: formData.mobile } });
        }
    };

    return (
        <AuthCard title="Create Account" subtitle="Step 1 of 3: Personal Details">
            <form onSubmit={handleSubmit}>
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Input
                            id="firstName"
                            label="First Name"
                            value={formData.firstName}
                            onChange={handleChange}
                            placeholder="John"
                            required
                        />
                    </div>
                    <div className="flex-1">
                        <Input
                            id="lastName"
                            label="Last Name"
                            value={formData.lastName}
                            onChange={handleChange}
                            placeholder="Doe"
                            required
                        />
                    </div>
                </div>

                <Input
                    id="mobile"
                    type="tel"
                    label="Mobile Number"
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="+1234567890"
                    required
                />

                <div className="mt-6">
                    <Button type="submit" isLoading={loading}>
                        Next
                    </Button>
                </div>

                <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                    >
                        Log in
                    </Link>
                </div>
            </form>
        </AuthCard>
    );
};

export default Register;
