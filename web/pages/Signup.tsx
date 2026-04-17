import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../services/AuthContext';

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signupWithEmail, loginWithGoogle, user } = useAuth();
  const [role, setRole] = useState<'immigrant' | 'mentor'>((searchParams.get('role') as 'immigrant' | 'mentor') || 'immigrant');
  
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleGoogleSignup = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle(role);
    } catch (error: any) {
      setError(error.message || "Google Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signupWithEmail(email, password, name, role);
    } catch (error: any) {
      if (error.code === 'auth/operation-not-allowed') {
        setError("Email/Password is not enabled in Firebase Console. Please ask the developer to enable it.");
      } else {
        setError(error.message || "Email Signup failed");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.onboarded) {
        navigate(user.role === 'mentor' ? '/mentor/dashboard' : '/dashboard');
      } else {
        if (user.role === 'mentor') {
          navigate('/register/mentor/step1');
        } else {
          navigate('/register/immigrant/step1');
        }
      }
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] dark:bg-background-dark px-4 font-sans py-20">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mb-8"
      >
        <button 
          type="button"
          onClick={() => navigate('/onboarding')}
          className="flex items-center gap-2 text-slate-400 font-black text-sm hover:text-primary transition-colors uppercase tracking-widest group"
        >
          <span className="material-symbols-outlined text-xl transition-transform group-hover:-translate-x-1">arrow_back</span>
          Back to role selection
        </button>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white dark:bg-[#1a2632] p-10 rounded-[40px] shadow-xl border border-slate-200 dark:border-slate-700"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 mb-6">
            <span className="material-symbols-outlined text-3xl font-bold">
              {role === 'mentor' ? 'school' : 'public'}
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Join as a {role === 'mentor' ? 'Mentor' : 'Immigrant'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Create your account to get started</p>
        </div>

        <div className="flex p-1.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl mb-10">
          <button 
            type="button"
            onClick={() => setRole('immigrant')}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
              role === 'immigrant' 
                ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Immigrant
          </button>
          <button 
            type="button"
            onClick={() => setRole('mentor')}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
              role === 'mentor' 
                ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Mentor
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-sm font-bold flex items-center gap-3">
            <span className="material-symbols-outlined">error</span>
            {error}
          </div>
        )}

        <form onSubmit={handleEmailSignup} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-widest ml-2">Full Name</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">person</span>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full h-14 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all dark:text-white font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-widest ml-2">Email Address</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">mail</span>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-14 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all dark:text-white font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-widest ml-2">Password</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">lock</span>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="min. 8 characters"
                className="w-full h-14 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all dark:text-white font-medium"
                required
                minLength={8}
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-primary text-white rounded-2xl font-black text-base shadow-2xl shadow-primary/30 hover:bg-primary-dark transition-all transform active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="relative flex items-center py-8">
          <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
          <span className="flex-shrink mx-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">or sign up with</span>
          <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
        </div>

        <button 
          type="button"
          onClick={handleGoogleSignup}
          disabled={loading}
          className="w-full flex items-center justify-center gap-4 py-5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-2xl font-black text-base transition-all shadow-xl border border-slate-200 dark:border-slate-700 transform active:scale-95 disabled:opacity-50"
        >
          {loading ? (
            <span className="animate-spin material-symbols-outlined">sync</span>
          ) : (
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
          )}
          {loading ? 'Connecting...' : 'Google Account'}
        </button>

        <div className="mt-10 pt-8 border-t border-slate-50 dark:border-slate-700 text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-black uppercase tracking-widest text-xs ml-1">Log in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Signup;
