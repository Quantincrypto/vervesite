import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Logo } from '../components/Logo';
import { User, UserRole } from '../types';
import { cn } from '../lib/cn';

export const LoginView = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== 'verve123') {
      setError('Invalid password');
      return;
    }

    let role: UserRole = 'Free';
    let name = 'Free Member';

    if (email === 'admin@verve.com') {
      role = 'Admin';
      name = 'Admin User';
    } else if (email === 'paid@verve.com') {
      role = 'Paid';
      name = 'Paid Member';
    } else if (email === 'free@verve.com') {
      role = 'Free';
      name = 'Free Member';
    } else {
      setError('Invalid email address');
      return;
    }

    onLogin({ email, role, name });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-page-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-card-bg p-10 rounded-2xl border border-border-divider shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <Logo className="w-16 h-16 mb-4" />
          <h1 className="text-2xl font-bold text-text-emphasis">Welcome to Verve</h1>
          <p className="text-text-muted">Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              className={cn(
                "w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan transition-all outline-none",
                error && !email.includes('@') && "ring-2 ring-red-500"
              )}
              placeholder="name@company.com"
              required
            />
            {email && !email.includes('@') && (
              <p className="text-red-500/80 text-[10px] font-bold uppercase tracking-widest mt-1 ml-1">Please enter a valid email</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              className={cn(
                "w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan transition-all outline-none",
                error && "ring-2 ring-red-500"
              )}
              placeholder="••••••••"
              required
            />
            {password && password.length < 6 && (
              <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mt-1 ml-1">Minimum 6 characters</p>
            )}
            {error && <p className="text-red-500 text-sm mt-1 ml-1">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={!email.includes('@') || password.length < 6}
            className="w-full py-4 bg-primary-cyan hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-page-bg font-bold rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary-cyan/20"
          >
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  );
};
