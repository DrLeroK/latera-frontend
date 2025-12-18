// src/app/(auth)/verify-email/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthFooter from '@/components/auth/AuthFooter';
import OTPInput from '@/components/auth/OTPInput';
import Button from '@/components/ui/Button';
import { Mail, Clock, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { verifyEmail, resendOTP, isLoading } = useAuth();
  
  const email = searchParams.get('email') || '';
  const [otp, setOtp] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for resend OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      await verifyEmail({ email, otp });
    } catch (error) {
      console.error('Verification error:', error);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) {
      toast.error(`Please wait ${countdown} seconds before resending`);
      return;
    }

    setIsResending(true);
    try {
      const response = await resendOTP(email);
      if (response.status === 200) {
        setCountdown(60); // 60 seconds cooldown
        toast.success('OTP sent successfully!');
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <AuthHeader
        title="Verify Your Email"
        subtitle={`Enter the 6-digit code sent to ${email}`}
        showBackButton={true}
      />
      
      <div className="space-y-6">
        {/* Email Display */}
        <div className="flex items-center justify-center gap-3 p-4 bg-gray-50 rounded-lg">
          <Mail className="h-5 w-5 text-gray-600" />
          <span className="font-medium">{email}</span>
          <button
            onClick={() => router.push('/login')}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Change
          </button>
        </div>

        {/* OTP Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
            Enter verification code
          </label>
          <OTPInput 
            length={6} 
            onChange={setOtp} 
            disabled={isLoading} 
          />
          <p className="mt-2 text-sm text-gray-500 text-center">
            Code expires in 10 minutes
          </p>
        </div>

        {/* Resend OTP */}
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={handleResendOTP}
            disabled={isResending || countdown > 0}
            className="inline-flex items-center text-sm text-black hover:text-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            {isResending ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : countdown > 0 ? (
              <>
                <Clock className="mr-2 h-4 w-4" />
                Resend in {countdown}s
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Resend Code
              </>
            )}
          </button>
        </div>

        {/* Verify Button */}
        <Button
          onClick={handleVerify}
          variant="primary"
          size="lg"
          className="w-full"
          loading={isLoading}
          disabled={otp.length !== 6}
        >
          Verify Email
        </Button>

        {/* Instructions */}
        <div className="p-4 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-sm mb-2 text-blue-900">Didn't receive the code?</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Check your spam or junk folder</li>
            <li>• Make sure you entered the correct email address</li>
            <li>• Wait a few minutes and try again</li>
            <li>• Contact support if the issue persists</li>
          </ul>
        </div>
      </div>
      
      <AuthFooter type="verify" />
    </div>
  );
}