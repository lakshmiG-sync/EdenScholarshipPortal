import React, { useRef } from 'react';
import './OTPInput.css';

const OTPInput = ({ length = 6, value = '', onChange }) => {
  const inputsRef = useRef([]);

  const handleInputChange = (e, index) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    const newOtp = value.split('');
    newOtp[index] = val.slice(-1) || '';
    const updatedValue = newOtp.join('');
    onChange(updatedValue);

    // Auto-focus next input box if typed
    if (val && index < length - 1) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, length);
    onChange(pastedData);
  };

  return (
    <div className="otp-container" onPaste={handlePaste}>
      {Array.from({ length }).map((_, idx) => (
        <input
          key={idx}
          ref={(el) => (inputsRef.current[idx] = el)}
          type="text"
          maxLength={1}
          value={value[idx] || ''}
          onChange={(e) => handleInputChange(e, idx)}
          onKeyDown={(e) => handleKeyDown(e, idx)}
          className={`otp-digit-box ${value[idx] ? 'filled' : ''}`}
        />
      ))}
    </div>
  );
};

export default OTPInput;
