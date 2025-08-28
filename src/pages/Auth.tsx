import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Truck, X, ArrowLeft, RefreshCw } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PhoneInput } from "@/components/ui/phone-input";
import { authService } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import { getUserSession, setUserSession as setSession } from '@/utils/session';
import { storage } from '@/services/storage';
import { configureAndroidCredentialManager } from '@/utils/androidCredentials';

type AuthView = 'login' | 'register' | 'forgotPassword' | 'verifyOtp' | 'resetPassword';

const Auth = () => {
  const [currentView, setCurrentView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setName] = useState('');
  const [userType, setUserType] = useState<'client' | 'driver'>('client');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpValues, setOtpValues] = useState(['', '', '', '']);
  const [isResendLoading, setIsResendLoading] = useState(false);
  const [isLogoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const otpInputRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  useEffect(() => {
    const checkSession = async () => {
      try {
        // Check if user already has a valid session
        const session = await getUserSession();
        if (session?.token && session?.userType) {
          navigate(`/${session.userType}`);
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setIsChecking(false);
      }
    };

    checkSession();
    
    // Configure Android credential manager for password saving
    configureAndroidCredentialManager();
  }, [navigate]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await authService.login({ email, password });
      if (response.userType && response.token) {
        await setSession(response.userType, response.token);
        navigate(response.userType === 'driver' ? '/driver' : '/client');
      } else {
        // If userType is not set, redirect to user type selection
        await storage.setItem('token', response.token);
        navigate('/user-type');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Authentication failed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await authService.register({ email, password, username, phone, userType });
      if (response.token) {
        await setSession(userType, response.token);
        navigate(userType === 'driver' ? '/driver' : '/client');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Registration failed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(email);
      setCurrentView('verifyOtp');
      toast({
        title: "OTP Sent",
        description: "A 4-digit OTP has been sent to your email.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send OTP. Please check your email and try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const otp = otpValues.join('');
    
    try {
      await authService.verifyOtp(email, otp);
      setCurrentView('resetPassword');
      toast({
        title: "OTP Verified",
        description: "Please reset your password.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Invalid OTP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    const otp = otpValues.join('');
    
    try {
      await authService.resetPassword(email, password, otp);
      setCurrentView('login');
      toast({
        title: "Success",
        description: "Password reset successful. Please login with your new password.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setIsResendLoading(true);
    try {
      await authService.forgotPassword(email);
      toast({
        title: "OTP Resent",
        description: "A new OTP has been sent to your email.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resend OTP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsResendLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    // Only allow numbers and limit to one character
    if (value && !/^\d$/.test(value)) return;
    
    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);
    
    // Auto focus to next input if a value is entered
    if (value !== '' && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace to move to previous input
    if (e.key === 'Backspace' && otpValues[index] === '' && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
    
    // Handle left arrow key
    if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
    
    // Handle right arrow key
    if (e.key === 'ArrowRight' && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault();
      setLogoutConfirmOpen(true);
    };

    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleLogoutConfirm = () => {
    window.removeEventListener('popstate', () => {});
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    window.history.go(-1);
  };

  const renderForm = () => {
    switch (currentView) {
      case 'login':
        return (
          <form onSubmit={handleLoginSubmit} className="space-y-4" id="login-form" autoComplete="on">
            <div className="space-y-2">
              <Label htmlFor="email" className="dark:text-gray-300">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
            <div className="space-y-2 relative">
              <Label htmlFor="password" className="dark:text-gray-300">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentView('forgotPassword')}
                className="text-sm text-[#7FFF00] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <Button 
              type="submit" 
              className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
              isLoading={isSubmitting}
            >
              Sign In
            </Button>
          </form>
        );
      case 'register':
        return (
          <form onSubmit={handleRegisterSubmit} className="space-y-4" id="register-form" autoComplete="on">
            <div className="space-y-2">
              <Label htmlFor="email" className="dark:text-gray-300">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
            <div className="space-y-2 relative">
              <Label htmlFor="password" className="dark:text-gray-300">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="dark:text-gray-300">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="dark:text-gray-300">Phone Number</Label>
              <PhoneInput
                id="phone"
                placeholder="Enter your phone number"
                value={phone}
                onChange={setPhone}
                defaultCountry="KE"
                autoComplete="tel"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="userType" className="dark:text-gray-300">User Type</Label>
              <Select
                value={userType}
                onValueChange={(value) => setUserType(value as 'client' | 'driver')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="client">Client</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              type="submit" 
              className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
              isLoading={isSubmitting}
            >
              Create Account
            </Button>
          </form>
        );
      case 'forgotPassword':
        return (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="dark:text-gray-300">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
              isLoading={isSubmitting}
            >
              Send OTP
            </Button>
            <Button 
              type="button" 
              variant="outline"
              className="w-full flex items-center justify-center gap-2"
              onClick={() => setCurrentView('login')}
            >
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Button>
          </form>
        );
      case 'verifyOtp':
        return (
          <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp" className="dark:text-gray-300">Enter 4-Digit OTP</Label>
              <div className="flex justify-between gap-2">
                {[0, 1, 2, 3].map((index) => (
                  <Input
                    key={index}
                    ref={otpInputRefs[index]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className="w-14 h-14 text-center text-xl font-bold"
                    value={otpValues[index]}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    required
                  />
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-1 text-start">A 4-digit OTP has been sent to {email} if you do not see it check in your spam emails</p>
            </div>
            <div className="flex flex-col gap-3">
              <Button 
                type="submit" 
                className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
                isLoading={isSubmitting}
              >
                Verify OTP
              </Button>
              <Button 
                type="button" 
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
                onClick={handleResendOtp}
                isLoading={isResendLoading}
                disabled={isResendLoading}
              >
                <RefreshCw className="w-4 h-4" /> Resend OTP
              </Button>
              <Button 
                type="button" 
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
                onClick={() => setCurrentView('forgotPassword')}
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
            </div>
          </form>
        );
      case 'resetPassword':
        return (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            <div className="space-y-2 relative">
              <Label htmlFor="newPassword" className="dark:text-gray-300">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div className="space-y-2 relative">
              <Label htmlFor="confirmPassword" className="dark:text-gray-300">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
              isLoading={isSubmitting}
            >
              Reset Password
            </Button>
            <Button 
              type="button" 
              variant="outline"
              className="w-full flex items-center justify-center gap-2"
              onClick={() => setCurrentView('verifyOtp')}
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          </form>
        );
      default:
        return null;
    }
  };

  const getTitleAndDescription = () => {
    switch (currentView) {
      case 'login':
        return {
          title: 'Welcome Back',
          description: 'Sign in to your account to continue'
        };
      case 'register':
        return {
          title: 'Create Account',
          description: 'Sign up to start using our service'
        };
      case 'forgotPassword':
        return {
          title: 'Forgot Password',
          description: 'Enter your email to receive a verification code'
        };
      case 'verifyOtp':
        return {
          title: 'Verify OTP',
          description: 'Enter the 4-digit code sent to your email'
        };
      case 'resetPassword':
        return {
          title: 'Reset Password',
          description: 'Create a new password for your account'
        };
      default:
        return { title: '', description: '' };
    }
  };

  const { title, description } = getTitleAndDescription();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#7FFF00]/20 to-white dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="flex flex-col items-center space-y-4">
          <div className=" p-2 w-20 h-20">
          <img
          src={'/assets/logo-bg.png'}
          alt="logo"
         />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">GoParcel</h1>
        </div>
        
        <Card className="w-full animate-scale-in dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-center dark:text-white">
              {title}
            </CardTitle>
            <CardDescription className="text-center dark:text-gray-300">
              {description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderForm()}
          </CardContent>
          {(currentView === 'login' || currentView === 'register') && (
            <CardFooter className="flex flex-col space-y-4">
              <div className="text-sm text-gray-500 text-center dark:text-gray-300">
                {currentView === 'login' ? "Don't have an account?" : 'Already have an account?'}
                <button
                  onClick={() => setCurrentView(currentView === 'login' ? 'register' : 'login')}
                  className="ml-1 text-[#7FFF00] hover:underline"
                >
                  {currentView === 'login' ? 'Sign Up' : 'Sign In'}
                </button>
              </div>
            </CardFooter>
          )}
        </Card>
      </div>
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-[90%] max-w-md animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold dark:text-white">Leave Page</h3>
              <button 
                onClick={() => setLogoutConfirmOpen(false)} 
                className="text-gray-500 dark:text-gray-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Are you sure you want to leave this page?
            </p>
            <div className="flex justify-end mt-4 space-x-2">
              <Button
                onClick={() => setLogoutConfirmOpen(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg text-black dark:text-white"
                isLoading={false}
              >
                Cancel
              </Button>
              <Button
                onClick={handleLogoutConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
                isLoading={false}
              >
                Leave
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;

