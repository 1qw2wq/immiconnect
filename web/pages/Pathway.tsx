import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';

import AIChatCTA from '../components/AIChatCTA';

const Pathway: React.FC = () => {
  const steps = [
    {
      id: 1,
      title: "Preparation & Eligibility",
      description: "Determine which visa program fits your profile. Evaluate your education, work experience, and language skills.",
      items: [
        "Language Test (IELTS/CELPIP or TOEFL)",
        "Educational Credential Assessment (ECA)",
        "Proof of Funds determination"
      ],
      icon: "task_alt"
    },
    {
      id: 2,
      title: "Express Entry Profile",
      description: "Create your online profile and enter the candidate pool. Your CRS score will determine your ranking.",
      items: [
        "Create IRCC account",
        "Submit Profile to Pool",
        "Monitor CRS cut-offs"
      ],
      icon: "person_search"
    },
    {
      id: 3,
      title: "Invitation to Apply (ITA)",
      description: "Once invited, you have 60 days to submit a complete application with all supporting documentation.",
      items: [
        "Receive ITA via email",
        "Gather police certificates",
        "Upfront medical exam"
      ],
      icon: "mail"
    },
    {
      id: 4,
      title: "Final Application Submission",
      description: "Upload all required documents and pay the processing fees. This starts the final review process.",
      items: [
        "Biometrics collection",
        "Background check review",
        "Final approval (COPR)"
      ],
      icon: "fact_check"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-6 md:px-10 py-16 w-full flex-1">
        <header className="mb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest mb-6 inline-block">The Journey</span>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-8 tracking-tight">Your Pathway Guide</h1>
            <p className="text-slate-500 dark:text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed font-medium">
              We've broken down the complex immigration process into clear, manageable steps to help you reach your destination.
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 relative">
          {/* Timeline Line (Desktop) */}
          <div className="hidden lg:block absolute left-[45px] top-40 bottom-40 w-1 bg-slate-200 dark:bg-slate-800 rounded-full" />

          {/* Steps */}
          <div className="lg:col-span-8 space-y-24 relative z-10">
            {steps.map((step, i) => (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex gap-8 group"
              >
                <div className="shrink-0 size-24 rounded-[32px] bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800 flex items-center justify-center text-primary transform group-hover:scale-110 transition-transform duration-500">
                  <span className="material-symbols-outlined text-4xl">{step.icon}</span>
                  <div className="absolute -top-3 -right-3 size-10 rounded-2xl bg-primary text-white text-sm font-black flex items-center justify-center shadow-lg">
                    {step.id}
                  </div>
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">{step.title}</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-lg mb-8 leading-relaxed font-medium">
                    {step.description}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {step.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm border-l-[6px] border-l-primary/20">
                        <span className="material-symbols-outlined text-green-500 text-xl">check_circle</span>
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Sidebar Tools */}
          <aside className="lg:col-span-4 lg:sticky lg:top-32 h-fit space-y-8">
            <AIChatCTA />

            <div className="bg-white dark:bg-slate-900 rounded-[48px] p-10 border border-slate-100 dark:border-slate-800 shadow-sm">
               <h3 className="text-xl font-black text-slate-900 dark:text-white mb-6">Need expert help?</h3>
               <div className="space-y-6">
                  <div className="flex items-center gap-4">
                     <div className="size-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                        <span className="material-symbols-outlined">person</span>
                     </div>
                     <div>
                        <p className="text-sm font-black text-slate-900 dark:text-white">Expert Mentors</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Connect for 1-on-1 advice</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="size-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                        <span className="material-symbols-outlined">forum</span>
                     </div>
                     <div>
                        <p className="text-sm font-black text-slate-900 dark:text-white">Community Support</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ask experienced newcomers</p>
                     </div>
                  </div>
               </div>
               <button className="w-full mt-10 py-5 border-2 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white rounded-2xl font-black text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                  Book a Consultation
               </button>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Pathway;
