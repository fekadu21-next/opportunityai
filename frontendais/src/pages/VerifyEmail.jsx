import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowRight, RefreshCw, Edit3, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Button } from '../components/Button';

export const VerifyEmail = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [isVerified, setIsVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState('');
  const [resendError, setResendError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Email Change State
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState(user?.email || '');
  const [changingEmailLoading, setChangingEmailLoading] = useState(false);
  const [changeEmailError, setChangeEmailError] = useState('');

  // Dev Quick Verify State
  const [quickVerifying, setQuickVerifying] = useState(false);

  // Check URL query parameters or user object
  useEffect(() => {
    const urlStatus = searchParams.get('status');
    if (urlStatus === 'verified' || user?.email_verified) {
      setIsVerified(true);
    }
  }, [searchParams, user]);

  // Periodic polling check to automatically advance if verified in another window
  useEffect(() => {
    if (isVerified) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get('/email/status');
        if (res.data.verified) {
          setIsVerified(true);
          if (user) {
            setUser({ ...user, email_verified: true });
          }
        }
      } catch (err) {
        // Silent polling
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isVerified, user, setUser]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    setResendSuccess('');
    setResendError('');

    try {
      const res = await api.post('/email/verification-notification');
      if (res.data.verified) {
        setIsVerified(true);
      } else {
        setResendSuccess(res.data.message || 'Verification link sent to your email address.');
        setCooldown(60); // 60 second rate-limit cooldown
      }
    } catch (err) {
      if (err.response?.status === 429) {
        setResendError('Too many attempts. Please wait a minute before requesting another link.');
        setCooldown(60);
      } else {
        setResendError(err.response?.data?.message || 'Failed to resend verification email.');
      }
    } finally {
      setResending(false);
    }
  };

  const handleChangeEmailSubmit = async (e) => {
    e.preventDefault();
    if (!newEmail || newEmail === user?.email) {
      setIsChangingEmail(false);
      return;
    }

    setChangingEmailLoading(true);
    setChangeEmailError('');

    try {
      const res = await api.post('/email/change', { email: newEmail });
      if (user) {
        setUser({ ...user, email: newEmail, email_verified: false });
      }
      setIsChangingEmail(false);
      setResendSuccess(`Email updated to ${newEmail}. Verification link sent.`);
      setCooldown(60);
    } catch (err) {
      setChangeEmailError(err.response?.data?.message || 'Failed to update email address.');
    } finally {
      setChangingEmailLoading(false);
    }
  };

  const handleDevQuickVerify = async () => {
    setQuickVerifying(true);
    try {
      await api.post('/email/quick-verify');
      setIsVerified(true);
      if (user) {
        setUser({ ...user, email_verified: true });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setQuickVerifying(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8 bg-slate-50/50">
      {/* Decorative Orbs */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />

      <div className="relative w-full max-w-lg">
        <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-8 sm:p-10 shadow-2xl shadow-slate-200/50 backdrop-blur-xl">

          {/* Stepper Indicator */}
          <div className="mb-8 flex items-center justify-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">1</span>
            <div className="h-1 w-8 rounded-full bg-blue-600" />
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-500">2</span>
            <div className="h-1 w-8 rounded-full bg-slate-200" />
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-500">3</span>
          </div>

          {/* Verification Success View */}
          {isVerified ? (
            <div className="text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-xl shadow-emerald-500/10">
                <CheckCircle2 className="h-10 w-10 stroke-[2.2]" />
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" /> Email Verified
                </span>
                <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Account Verified Successfully!
                </h2>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
                  Your email is now verified. Let's set up your education and background so OpportunityAI can match the best opportunities for you.
                </p>
              </div>

              <div className="pt-2">
                <Button
                  onClick={() => navigate('/onboarding/profile')}
                  className="w-full py-3.5 text-sm font-bold shadow-lg shadow-blue-600/25"
                  icon={ArrowRight}
                >
                  Continue to Tell Us About Yourself
                </Button>
              </div>
            </div>
          ) : (
            /* Pending Verification View */
            <div className="space-y-6">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-inner">
                  <Mail className="h-8 w-8 stroke-[2]" />
                </div>
                <h1 className="mt-5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Check your inbox
                </h1>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
                  We sent a verification link to your email address. Verify your account to continue setting up your profile.
                </p>
              </div>

              {/* Current Email Badge & Change Option */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="text-sm font-bold text-slate-800 truncate">
                      {user?.email || 'your-email@example.com'}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setIsChangingEmail(!isChangingEmail);
                      setNewEmail(user?.email || '');
                      setChangeEmailError('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline shrink-0 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {isChangingEmail ? 'Cancel' : 'Change'}
                  </button>
                </div>

                {/* Inline Change Email Form */}
                {isChangingEmail && (
                  <form onSubmit={handleChangeEmailSubmit} className="mt-4 pt-3 border-t border-slate-200 space-y-3 animate-in fade-in">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">New Email Address</label>
                      <input
                        type="email"
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="new-email@example.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    {changeEmailError && (
                      <p className="text-xs font-semibold text-red-600">{changeEmailError}</p>
                    )}
                    <Button
                      type="submit"
                      isLoading={changingEmailLoading}
                      className="w-full text-xs py-2"
                    >
                      Update Email & Resend Link
                    </Button>
                  </form>
                )}
              </div>

              {/* Feedback Alerts */}
              {resendSuccess && (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-xs font-medium text-emerald-800 animate-in fade-in">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{resendSuccess}</span>
                </div>
              )}

              {resendError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3.5 text-xs font-medium text-red-700 animate-in fade-in">
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{resendError}</span>
                </div>
              )}

              {/* Resend Section */}
              <div className="text-center pt-2 space-y-3">
                <p className="text-xs text-slate-500">Didn't receive the email?</p>
                <Button
                  variant="outline"
                  onClick={handleResend}
                  isLoading={resending}
                  disabled={cooldown > 0}
                  className="w-full justify-center text-xs font-bold py-2.5"
                >
                  <RefreshCw className={`mr-2 h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                  {cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification email'}
                </Button>
              </div>

              {/* Local Dev Instant Verification Helper */}
              <div className="mt-6 pt-4 border-t border-dashed border-slate-200 text-center">
                <button
                  type="button"
                  onClick={handleDevQuickVerify}
                  disabled={quickVerifying}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  Simulate Email Verification (Instant Dev Test)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
