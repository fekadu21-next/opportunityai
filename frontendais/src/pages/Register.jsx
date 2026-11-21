import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  // Helper function to gauge password strength
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    switch (score) {
      case 1:
      case 2:
        return { score, label: 'Weak', color: 'bg-red-500' };
      case 3:
        return { score, label: 'Medium', color: 'bg-amber-500' };
      case 4:
        return { score, label: 'Strong', color: 'bg-emerald-500' };
      default:
        return { score: 0, label: '', color: 'bg-slate-200' };
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.password_confirmation) {
      return setError('Passwords do not match.');
    }

    if (!agreedToTerms) {
      return setError('You must agree to the Terms of Service to register.');
    }

    setError('');
    setIsLoading(true);

    try {
      await register(
        formData.name,
        formData.email,
        formData.password,
        formData.password_confirmation
      );
      navigate('/verify-email');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      {/* Background Decorative Blur Orbs */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        {/* Main Glass Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-8 shadow-2xl shadow-slate-200/50 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">

          {/* Header */}
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 shadow-inner">
              <UserPlus className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Create an account
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-500 hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          {/* Registration Form */}
          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50/80 p-4 text-xs font-medium text-red-600 backdrop-blur-sm animate-in fade-in">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <Input
              id="name"
              type="text"
              label="Full Name"
              placeholder="John Doe"
              icon={User}
              required
              value={formData.name}
              onChange={handleChange}
            />

            <Input
              id="email"
              type="email"
              label="Email Address"
              placeholder="name@company.com"
              icon={Mail}
              required
              value={formData.email}
              onChange={handleChange}
            />

            <div className="space-y-1.5">
              <Input
                id="password"
                type="password"
                label="Password"
                placeholder="Create a strong password"
                icon={Lock}
                required
                value={formData.password}
                onChange={handleChange}
              />

              {/* Dynamic Password Strength Meter */}
              {formData.password && (
                <div className="space-y-1 pt-1 animate-in fade-in">
                  <div className="flex h-1.5 w-full gap-1 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.score >= 1 ? 'w-1/3' : 'w-0'}`} />
                    <div className={`h-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.score >= 3 ? 'w-1/3' : 'w-0'}`} />
                    <div className={`h-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.score >= 4 ? 'w-1/3' : 'w-0'}`} />
                  </div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Strength: <span className="text-slate-700">{passwordStrength.label}</span>
                  </p>
                </div>
              )}
            </div>

            <Input
              id="password_confirmation"
              type="password"
              label="Confirm Password"
              placeholder="Repeat password"
              icon={Lock}
              required
              value={formData.password_confirmation}
              onChange={handleChange}
              error={
                formData.password_confirmation && formData.password !== formData.password_confirmation
                  ? 'Passwords do not match'
                  : ''
              }
            />

            {/* Terms & Conditions Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
                />
                <span>
                  I agree to the{' '}
                  <a href="#terms" className="font-semibold text-blue-600 hover:underline">Terms of Service</a>
                  {' '}and{' '}
                  <a href="#privacy" className="font-semibold text-blue-600 hover:underline">Privacy Policy</a>.
                </span>
              </label>
            </div>

            <Button
              type="submit"
              className="w-full mt-2 shadow-lg shadow-blue-600/20"
              isLoading={isLoading}
              icon={ArrowRight}
            >
              Create Account
            </Button>
          </form>

          {/* Guarantee Footer */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>

        </div>
      </div>
    </div>
  );
};