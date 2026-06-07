import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Toast from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { ICONS } from '../constants';

const Register: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [errors, setErrors] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const { register, loginWithGoogle } = useAuth();
    const navigate = useNavigate();

  const validateForm = (): boolean => {
    const newErrors = { name: '', email: '', password: '', confirmPassword: '' };
    let isValid = true;

    if (!name.trim()) {
      newErrors.name = 'Full Name is required.';
      isValid = false;
    }

    if (!email) {
      newErrors.email = 'Email Address is required.';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email address is invalid.';
      isValid = false;
    }

    if (!password) {
      newErrors.password = 'Password is required.';
      isValid = false;
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long.';
      isValid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.';
      isValid = false;
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!validateForm()) return;
  setIsLoading(true);
  try {
    await register(name, email, password);  // ✅ Pass all form fields
    setToast({ message: "Registration successful! Please log in.", type: "success" });
    setTimeout(() => navigate("/login"), 1500);
  } catch (error) {
    setToast({ message: "Registration failed. Please try again.", type: "error" });
  } finally {
    setIsLoading(false);
  }
};

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
        await loginWithGoogle();
        setToast({ message: 'Account created successfully!', type: 'success' });
        // The redirect is handled by PublicRoute
    } catch (error) {
        setToast({ message: 'Google sign up failed. Please try again.', type: 'error' });
        setIsGoogleLoading(false);
    }
  };

  return (
    <>
     {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          id="name"
          label="Full Name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          error={errors.name}
        />
        <Input
          id="email-register"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          error={errors.email}
        />
        <Input
          id="password-register"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          error={errors.password}
        />
        <Input
          id="confirm-password"
          label="Confirm Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          autoComplete="new-password"
          error={errors.confirmPassword}
        />
        <Button type="submit" className="w-full" isLoading={isLoading}>
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-gray-300 dark:border-gray-600" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white/80 dark:bg-navy-light/80 text-slate-dark dark:text-slate-light rounded-full">
            OR
          </span>
        </div>
      </div>

      <div>
        <Button
          variant="secondary"
          className="w-full"
          onClick={handleGoogleLogin}
          isLoading={isGoogleLoading}
          disabled={isLoading}
        >
          {!isGoogleLoading && <span className="mr-2">{ICONS.google}</span>}
          {isGoogleLoading ? 'Redirecting...' : 'Sign up with Google'}
        </Button>
      </div>
      
      <p className="text-center text-sm text-slate-dark dark:text-slate-light mt-6">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-emerald-green hover:text-emerald-green/80">
          Sign in
        </Link>
      </p>
    </>
  );
};

export default Register;