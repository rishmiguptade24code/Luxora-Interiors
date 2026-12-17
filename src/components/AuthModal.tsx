import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { isValidIndianMobile } from '../lib/format';
import { LuxoraMonogram } from './LuxoraMonogram';

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
  } = useAuth();
  const { addToast } = useCart();

  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(authModalMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(authModalMode);
    setError('');
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      addToast('Welcome to LUXORA INTERIORS.', 'success');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
        addToast('Signed in successfully.', 'success');
      } else if (mode === 'signup') {
        if (fullName.trim().length < 2) {
          setError('Please enter your full name.');
          setLoading(false);
          return;
        }
        if (mobile && !isValidIndianMobile(mobile)) {
          setError('Please enter a valid 10-digit Indian mobile number.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }
        await signUpWithEmail(fullName, email, mobile, password);
        addToast('Account created! Welcome to LUXORA INTERIORS.', 'success');
      } else {
        await sendPasswordReset(email);
        addToast('Password reset link sent to your email.', 'success');
        setMode('login');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password login is not enabled yet in your Firebase Console (Authentication > Sign-in method > Email/Password). You can sign in immediately with Google below.'
        );
      } else {
        setError(msg.replace('Firebase: ', ''));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-[#0A1710] border border-[#C99A42]/35 rounded-lg p-7 shadow-2xl">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close"
          className="absolute top-4 right-4 text-[#BDB8AA] hover:text-[#E8C77E]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <LuxoraMonogram size={34} />
          <div>
            <h2 className="font-serif-display text-2xl text-[#F3EBDD]">
              {mode === 'login' ? 'Client Sign In' : mode === 'signup' ? 'Create LUXORA Account' : 'Reset Password'}
            </h2>
            <p className="text-xs text-[#BDB8AA]">
              Save room designs, track orders &amp; manage home projects
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full mb-4 py-2.5 px-4 rounded border border-[#C99A42]/45 bg-[#07130D] hover:bg-[#10251A] text-sm font-medium text-[#F3EBDD] flex items-center justify-center gap-2 transition-colors"
        >
          <span className="w-4 h-4 rounded-full bg-[#E8C77E] text-[#050705] text-[11px] font-bold flex items-center justify-center">
            G
          </span>
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3 my-4 text-[11px] uppercase tracking-widest text-[#BDB8AA]/60">
          <div className="flex-1 h-px bg-[#C99A42]/20" />
          <span>or email</span>
          <div className="flex-1 h-px bg-[#C99A42]/20" />
        </div>

        {error && (
          <div className="mb-4 p-3 rounded border border-red-400/40 bg-red-950/40 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs text-[#BDB8AA] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3.5 py-2 text-sm text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#BDB8AA] mb-1">Mobile Number (India)</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3.5 py-2 text-sm text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs text-[#BDB8AA] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3.5 py-2 text-sm text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs text-[#BDB8AA] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3.5 py-2 text-sm text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
              />
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label className="block text-xs text-[#BDB8AA] mb-1">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3.5 py-2 text-sm text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-gold-gradient py-2.5 rounded text-sm font-semibold tracking-wide"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-[#BDB8AA]">
          {mode === 'login' ? (
            <>
              <button type="button" onClick={() => setMode('signup')} className="hover:text-[#E8C77E]">
                New to LUXORA? Create account
              </button>
              <button type="button" onClick={() => setMode('reset')} className="hover:text-[#E8C77E]">
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setMode('login')} className="hover:text-[#E8C77E]">
              Already registered? Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
