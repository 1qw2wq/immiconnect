import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../services/AuthContext';

const MentorStep1: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUserProfile, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [firstName, setFirstName] = useState(user?.firstName || user?.displayName?.split(' ')[0] || '');
  const [lastName, setLastName] = useState(user?.lastName || user?.displayName?.split(' ').slice(1).join(' ') || '');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle || '');
  const [company, setCompany] = useState(user?.company || '');

  React.useEffect(() => {
    if (!user) {
      navigate('/signup?role=mentor');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateUserProfile({
        firstName,
        lastName,
        displayName: `${firstName} ${lastName}`.trim(),
        jobTitle,
        company
      });
      navigate('/register/mentor/step2');
    } catch (error) {
      console.error("Error updating mentor step 1:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      <header className="px-6 md:px-16 py-6 border-b border-slate-100 flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white text-xl font-bold">flight_takeoff</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">ImmiConnect</h2>
        </div>
        <button 
          type="button"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
          className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
          Exit
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center pt-16 px-4 pb-20">
        <div className="w-full max-w-2xl">
          <div className="flex justify-between items-center mb-6">
            <span className="text-[11px] font-black text-primary uppercase tracking-[0.2em]">Step 1 of 2</span>
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Professional Identity</span>
          </div>
          <div className="h-1 w-full bg-slate-100 rounded-full mb-12 overflow-hidden">
            <div className="h-full w-1/2 bg-primary rounded-full shadow-[0_0_8px_rgba(19,127,236,0.4)]"></div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-10 md:p-14"
          >
            <div className="space-y-8">
              <div>
                <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight leading-tight">Professional Bio</h1>
                <p className="text-slate-500 mb-10 text-lg font-medium leading-relaxed">Tell us who you are and what you do professionally.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest">First Name</label>
                    <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 font-medium focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" required />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Last Name</label>
                    <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 font-medium focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" required />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Professional Title</label>
                  <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Senior Immigration Consultant" className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 font-medium focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" required />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Company / Organization</label>
                  <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. ImmiGuide Global" className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 font-medium focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" required />
                </div>

                <div className="pt-8 border-t border-slate-50 flex justify-between items-center">
                  <button type="button" onClick={async () => { await logout(); navigate('/'); }} className="text-slate-400 font-black text-sm hover:text-slate-900 transition-colors uppercase tracking-widest">Cancel</button>
                  <button 
                    type="submit"
                    disabled={loading || !firstName || !lastName || !jobTitle || !company}
                    className="px-10 py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary-dark transition-all shadow-xl shadow-primary/20 flex items-center gap-3 transform active:scale-95 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Next Step'}
                    <span className="material-symbols-outlined text-xl">arrow_forward</span>
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
          <p className="text-center mt-12 text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">© 2024 ImmiConnect Inc. Secure & Encrypted.</p>
        </div>
      </main>
    </div>
  );
};

export default MentorStep1;
