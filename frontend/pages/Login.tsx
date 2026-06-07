import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import Toast from '../components/ui/Toast';
import { ICONS } from '../constants';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const { login, loginWithGoogle } = useAuth();

  const validateForm = (): boolean => {
    const newErrors = { email: '', password: '' };
    let isValid = true;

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
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setIsLoading(true);
    try {
      await login(email, password);
      setToast({ message: 'Login successful!', type: 'success' });
      // The redirect is handled by the PublicRoute component
    } catch (error) {
      setToast({ message: 'Login failed. Please check your credentials.', type: 'error' });
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle();
      setToast({ message: 'Login successful!', type: 'success' });
    } catch (error) {
      setToast({ message: 'Google login failed. Please try again.', type: 'error' });
      setIsGoogleLoading(false);
    }
  };

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          id="email"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          error={errors.email}
        />
        <Input
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          error={errors.password}
        />
        <div className="flex items-center justify-end">
          <div className="text-sm">
            <a href="#" className="font-medium text-emerald-green hover:text-emerald-green/80">
              Forgot password?
            </a>
          </div>
        </div>
        <Button type="submit" className="w-full" isLoading={isLoading}>
          {isLoading ? 'Signing In...' : 'Sign In'}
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
          {isGoogleLoading ? 'Redirecting...' : 'Sign in with Google'}
        </Button>
      </div>

      <p className="text-center text-sm text-slate-dark dark:text-slate-light mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-emerald-green hover:text-emerald-green/80">
          Create an account
        </Link>
      </p>
    </>
  );
};

export default Login;