'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn, Mail, Lock } from 'lucide-react';

export default function Login() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Clear form data on mount to prevent showing cached/autofilled data
    setFormData({
      email: '',
      password: '',
    });
    setError('');
  }, []);

  // Clear form when component unmounts (user navigates away)
  useEffect(() => {
    return () => {
      setFormData({
        email: '',
        password: '',
      });
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate that email and password are not empty
    const trimmedEmail = formData.email.trim();
    const trimmedPassword = formData.password.trim();
    
    if (!trimmedEmail || !trimmedPassword) {
      setError(mounted ? t('auth.loginError') : 'Invalid email or password');
      setLoading(false);
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError(mounted ? t('auth.loginError') : 'Invalid email or password');
      setLoading(false);
      return;
    }

    // Validate password has minimum length
    if (trimmedPassword.length < 6) {
      setError(mounted ? t('auth.loginError') : 'Invalid email or password');
      setLoading(false);
      return;
    }

    try {
      // Simulate API call - in production, call your backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Store user session (in production, use proper auth)
      localStorage.setItem('user', JSON.stringify({ email: trimmedEmail }));
      // Dispatch event for navbar update
      window.dispatchEvent(new Event('userChanged'));
      
      router.push('/');
    } catch (err) {
      setError(mounted ? t('auth.loginError') : 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // Prevent hydration mismatch by using default text until mounted
  const getText = (key: string, defaultValue: string) => mounted ? t(key) : defaultValue;
  
  const loginTitle = getText('auth.loginTitle', 'Login to Your Account');
  const emailLabel = getText('auth.email', 'Email');
  const passwordLabel = getText('auth.password', 'Password');
  const forgotPassword = getText('auth.forgotPassword', 'Forgot Password?');
  const signIn = getText('auth.signIn', 'Sign In');
  const loadingText = getText('common.loading', 'Loading...');
  const noAccount = getText('auth.noAccount', "Don't have an account?");
  const signUp = getText('auth.signUp', 'Sign Up');
  const loginError = getText('auth.loginError', 'Invalid email or password');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
              <LogIn className="w-8 h-8 text-primary-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">
              {loginTitle}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {emailLabel}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  onBlur={(e) => {
                    // Trim whitespace on blur
                    setFormData({ ...formData, email: e.target.value.trim() });
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="your@email.com"
                  required
                  autoComplete="off"
                  autoFocus={false}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {passwordLabel}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  onBlur={(e) => {
                    // Trim whitespace on blur
                    setFormData({ ...formData, password: e.target.value.trim() });
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">
                <Link href="/forgot-password" className="text-primary-600 hover:text-primary-700">
                  {forgotPassword}
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 px-6 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? loadingText : signIn}
            </button>

            <div className="text-center text-sm text-gray-600">
              {noAccount}{' '}
              <Link href="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                {signUp}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


