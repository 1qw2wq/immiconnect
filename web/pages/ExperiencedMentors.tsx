import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../services/AuthContext';

interface Mentor {
  id: string;
  name: string;
  role: string;
  company: string;
  experience: string;
  location: string;
  specialty: string[];
  rating: number;
  photo: string;
  sessions: number;
}

const ExperiencedMentors: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [realMentors, setRealMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  
  // Mock data for experienced mentors
  const mockMentors: Mentor[] = [
    {
      id: 'm1',
      name: 'Sarah Chen',
      role: 'Principal Immigration Attorney',
      company: 'Chen & Associates',
      experience: '15+ Years',
      location: 'Vancouver, BC',
      specialty: ['Busienss Visa', 'Start-up Visa', 'Investment'],
      rating: 4.9,
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
      sessions: 420
    },
    {
      id: 'm2',
      name: 'Michael Rodriguez',
      role: 'Former IRCC Senior Officer',
      company: 'Global Pathway',
      experience: '20+ Years',
      location: 'Toronto, ON',
      specialty: ['Express Entry', 'Policy Compliance', 'Refusal Appeals'],
      rating: 5.0,
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
      sessions: 850
    },
    {
      id: 'm3',
      name: 'Dr. Elizabeth Thorne',
      role: 'Academic & Research Consultant',
      company: 'U-Education Group',
      experience: '12 Years',
      location: 'Sydney, AU',
      specialty: ['PhD Pathway', 'Post-doc Visa', 'Scholarships'],
      rating: 4.8,
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      sessions: 310
    },
    {
      id: 'm4',
      name: 'James Wilson',
      role: 'Tech Talent Strategist',
      company: 'Nexus Silicon',
      experience: '10 Years',
      location: 'San Francisco, CA',
      specialty: ['O-1 Visa', 'H-1B', 'Tech Transfers'],
      rating: 4.9,
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      sessions: 560
    },
    {
      id: 'm5',
      name: 'Amara Okafor',
      role: 'Cultural Integration Expert',
      company: 'Bridge Connect',
      experience: '8 Years',
      location: 'London, UK',
      specialty: ['Skilled Worker', 'Settlement', 'EU Citizenship'],
      rating: 4.7,
      photo: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=200',
      sessions: 240
    }
  ];

  // Fetch real mentors from the public profiles collection
  useEffect(() => {
    const q = query(
      collection(db, 'profiles'),
      where('role', '==', 'mentor')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mentorsData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.displayName || 'Unnamed Mentor',
          role: data.jobTitle || data.title || 'Expert Mentor',
          company: data.company || 'ImmiConnect',
          experience: data.experience || '10+ Years',
          location: data.location || 'Global',
          specialty: data.tags || data.specialty || ['Legal', 'Career Advice'],
          rating: data.rating || 4.9,
          photo: data.photoURL || `https://picsum.photos/seed/${doc.id}/200/200`,
          sessions: data.sessions || Math.floor(Math.random() * 500) + 100
        };
      });
      setRealMentors(mentorsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'profiles');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const allMentors = [...mockMentors, ...realMentors];

  const filteredMentors = allMentors.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.specialty.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 font-sans">
      <Navbar />
      
      <main className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-primary"></span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Prestige Network</span>
          </div>
          <h1 className="text-5xl lg:text-6xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">
            Experienced <span className="text-primary italic">Mentors</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xl max-w-2xl leading-relaxed font-medium">
            Our most seasoned advisors with a decade-plus track record of successful immigration guidance.
          </p>
        </header>

        {/* Search and Filters */}
        <div className="mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative group w-full md:w-96">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">search</span>
            <input 
              type="text" 
              placeholder="Search by expertise, name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl pl-12 pr-4 text-sm font-medium focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
            />
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            {['All', 'Legal', 'Tech', 'Student', 'Investment'].map(filter => (
              <button 
                key={filter}
                className={`h-10 px-6 rounded-full text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                  filter === 'All' 
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' 
                  : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-100 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Table View */}
        <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-50 dark:border-slate-800">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Mentor Profile</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Expertise</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Experience</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Success Rating</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Connect</th>
              </tr>
            </thead>
            <tbody>
              {filteredMentors.map((mentor, i) => (
                <motion.tr 
                  key={mentor.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors cursor-default"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img 
                          src={mentor.photo} 
                          alt={mentor.name} 
                          className="w-14 h-14 rounded-2xl object-cover ring-4 ring-slate-50 dark:ring-slate-800 group-hover:ring-primary/5 transition-all"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-green-500 border-2 border-white dark:border-slate-900"></div>
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 dark:text-white mb-0.5">{mentor.name}</h4>
                        <div className="flex items-center gap-2">
                           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">{mentor.role}</p>
                           <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">{mentor.company}</p>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-wrap gap-1.5">
                      {mentor.specialty.map(s => (
                        <span key={s} className="px-3 py-1 bg-blue-50 dark:bg-primary/10 text-primary text-[9px] font-black rounded-full uppercase tracking-tighter">
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-700 dark:text-slate-300">{mentor.experience}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{mentor.location}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 mb-1">
                        <span className="material-symbols-outlined text-amber-400 text-lg fill-current">star</span>
                        <span className="text-sm font-black text-slate-900 dark:text-white">{mentor.rating.toFixed(1)}</span>
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{mentor.sessions}+ Sessions</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button 
                      type="button"
                      onClick={() => setSelectedMentor(mentor)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-black rounded-xl hover:translate-y-[-2px] hover:shadow-lg transition-all active:scale-95"
                    >
                      View Details
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          
          {filteredMentors.length === 0 && (
            <div className="py-20 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-200 mb-4 font-light italic">search_off</span>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No matching elites found</p>
            </div>
          )}
        </div>

        {/* Bottom Banner */}
        <div className="mt-16 p-10 rounded-[48px] bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex-1">
             <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Want to join the Elite Network?</h3>
             <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Experienced consultants and mentors can apply for the Prestige Program to access exclusive clients.</p>
          </div>
          <button 
            type="button"
            onClick={() => navigate('/register/mentor/step1')}
            className="px-10 py-5 bg-primary text-white text-base font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
          >
            Apply for Elite Status
          </button>
        </div>
      </main>

      {/* Fake Profile Modal */}
      <AnimatePresence>
        {selectedMentor && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setSelectedMentor(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              {/* Header Cover */}
              <div className="h-32 bg-gradient-to-r from-primary to-blue-400 relative">
                 <button 
                   type="button"
                   onClick={() => setSelectedMentor(null)}
                   className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-white/20 hover:bg-white/40 text-white rounded-full transition-colors backdrop-blur-md"
                 >
                   <span className="material-symbols-outlined text-sm">close</span>
                 </button>
              </div>
              
              <div className="px-8 pb-8 pt-0 relative">
                 <img 
                   src={selectedMentor.photo} 
                   alt={selectedMentor.name} 
                   className="w-24 h-24 rounded-2xl object-cover ring-4 ring-white dark:ring-slate-900 absolute -top-12 shadow-lg"
                 />
                 
                 <div className="pt-16">
                   <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">{selectedMentor.name}</h2>
                   <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{selectedMentor.role} • {selectedMentor.company}</p>
                   
                   <div className="mt-8 space-y-6">
                     <div>
                       <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">About (Preview)</h3>
                       <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                         This is a placeholder profile for <span className="font-bold text-slate-900 dark:text-white">{selectedMentor.name}</span>. In the full application, this page will display their comprehensive biography, availability schedule, reviews, and provide options to book a consultation.
                       </p>
                     </div>
                     
                     <div>
                       <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Key Stats</h3>
                       <div className="grid grid-cols-2 gap-4">
                         <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                           <div className="text-2xl font-black text-slate-900 dark:text-white mb-1">{selectedMentor.experience}</div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Experience</div>
                         </div>
                         <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                           <div className="text-2xl font-black text-slate-900 dark:text-white mb-1">{selectedMentor.rating} <span className="text-amber-400 text-sm material-symbols-outlined align-middle">star</span></div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedMentor.sessions} Sessions</div>
                         </div>
                       </div>
                     </div>
                     
                     <button 
                       type="button"
                       onClick={() => setSelectedMentor(null)}
                       className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-black text-sm shadow-xl active:scale-95 transition-all"
                     >
                       Close Preview
                     </button>
                   </div>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExperiencedMentors;
