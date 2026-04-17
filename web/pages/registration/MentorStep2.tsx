import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../services/AuthContext';

const MentorStep2: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUserProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [location, setLocation] = useState(user?.location || 'Canada');
  const [experience, setExperience] = useState(user?.experience?.split(' ')[0] || '8');
  const [selectedTags, setSelectedTags] = useState<string[]>(user?.tags || ['Legal', 'Career Advice']);

  React.useEffect(() => {
    if (!user) {
      navigate('/signup?role=mentor');
    }
  }, [user, navigate]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateUserProfile({
        location,
        experience: `${experience} Years`,
        tags: selectedTags,
        onboarded: true
      });
      navigate('/mentor/dashboard');
    } catch (error) {
      console.error("Error updating mentor step 2:", error);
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
        <div className="w-8"></div>
      </header>

      <main className="flex-1 flex flex-col items-center pt-16 px-4 pb-20">
        <div className="w-full max-w-2xl">
          <div className="flex justify-between items-center mb-6">
            <span className="text-[11px] font-black text-primary uppercase tracking-[0.2em]">Step 2 of 2</span>
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Experience & Expertise</span>
          </div>
          <div className="h-1 w-full bg-slate-100 rounded-full mb-12 overflow-hidden">
            <div className="h-full w-full bg-primary rounded-full shadow-[0_0_8px_rgba(19,127,236,0.4)]"></div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-10 md:p-14"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight leading-tight">Expertise Details</h1>
                <p className="text-slate-500 mb-10 text-lg font-medium leading-relaxed">Share your experience and areas where you can help mentees localizing.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Current Residence</label>
                  <div className="relative">
                    <select 
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 font-medium text-slate-900 outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                    >
                      <option value="">Select current location</option>
                      <option value="Canada">Canada</option>
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Australia">Australia</option>
                      <option value="Germany">Germany</option>
                      <option value="UAE">United Arab Emirates</option>
                      <option value="France">France</option>
                      <option value="Netherlands">Netherlands</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Years of Mentorship</label>
                  <input 
                    type="number" 
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 font-medium focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" 
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest block">Mentorship Specialties</label>
                <div className="flex flex-wrap gap-3">
                  {[
                    'PR Pathway', 'Study Permits', 'Employer Sponsorship', 
                    'Express Entry', 'Investor Visas', 'Settlement Advice', 
                    'Housing & Rentals', 'Career Coaching', 'Cultural Integration'
                  ].map((tag) => (
                    <label key={tag} className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="hidden peer" 
                        checked={selectedTags.includes(tag)}
                        onChange={() => toggleTag(tag)}
                      />
                      <span className="px-5 py-2 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-500 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-all shadow-sm">
                        {tag}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-slate-50 flex justify-between items-center">
                <button type="button" onClick={() => navigate('/register/mentor/step1')} className="text-slate-400 font-black text-sm hover:text-slate-900 transition-colors uppercase tracking-widest">Back</button>
                <button type="submit" disabled={loading} className="px-10 py-5 bg-primary text-white rounded-2xl font-black text-base shadow-2xl shadow-primary/30 hover:bg-primary-dark transition-all transform active:scale-95 disabled:opacity-50">
                  {loading ? 'Completing...' : 'Complete & Enter Workspace'}
                </button>
              </div>
            </form>
          </motion.div>
          <p className="text-center mt-12 text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">© 2024 ImmiConnect Inc. Secure & Encrypted.</p>
        </div>
      </main>
    </div>
  );
};

export default MentorStep2;
