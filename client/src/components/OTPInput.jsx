import { useState, useRef, useEffect } from 'react';

const OTPInput = ({ length = 6, onChange }) => {
    const [otp, setOtp] = useState(new Array(length).fill(""));
    const inputRefs = useRef([]);

    useEffect(() => {
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
    }, []);

    const handleChange = (element, index) => {
        const value = element.value;
        if (isNaN(value)) return false;

        const newOtp = [...otp];
        // Allow only last digit if user types multiple in one box (except paste which is handled separate usually)
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);
        onChange(newOtp.join(""));

        // Focus next
        if (value && index < length - 1 && inputRefs.current[index + 1]) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace") {
            if (!otp[index] && index > 0 && inputRefs.current[index - 1]) {
                // Move back if empty
                inputRefs.current[index - 1].focus();
            }
        }
    };

    // Handle paste to fill all
    const handlePaste = (e) => {
        e.preventDefault();
        const data = e.clipboardData.getData("text").slice(0, length).split("");
        if (data.length > 0) {
            const newOtp = [...otp];
            data.forEach((val, i) => {
                if (i < length && !isNaN(val)) newOtp[i] = val;
            });
            setOtp(newOtp);
            onChange(newOtp.join(""));
            // Focus last filled
            const lastIndex = Math.min(data.length, length) - 1;
            if (inputRefs.current[lastIndex]) inputRefs.current[lastIndex].focus();
        }
    }

    return (
        <div className="flex justify-between gap-2 mb-6" onPaste={handlePaste}>
            {otp.map((data, index) => (
                <input
                    key={index}
                    type="text"
                    maxLength="1"
                    ref={(input) => (inputRefs.current[index] = input)}
                    value={data}
                    onChange={(e) => handleChange(e.target, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="w-10 h-12 md:w-12 md:h-14 border border-gray-300 dark:border-gray-600 rounded-lg text-center text-xl font-bold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all shadow-sm"
                />
            ))}
        </div>
    );
};

export default OTPInput;
