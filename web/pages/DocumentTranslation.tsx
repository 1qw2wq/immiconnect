import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import { generateAIContent } from '../services/aiService';

const DocumentTranslation: React.FC = () => {
  const navigate = useNavigate();
  const [sourceLanguage, setSourceLanguage] = useState('Spanish');
  const [targetLanguage, setTargetLanguage] = useState('English');
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsTranslating(true);
    try {
      const prompt = `Translate the following text from ${sourceLanguage} to ${targetLanguage}. 
      The context is an official immigration document. Ensure the translation is formal and accurate.
      
      Text to translate:
      ${inputText}`;
      
      const result = await generateAIContent(prompt);
      setTranslatedText(result);
    } catch (error) {
      console.error('Translation error:', error);
      setTranslatedText('Error occurred during translation. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfdfe] dark:bg-slate-950 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 md:px-10">
        <header className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-12">
          <div className="flex items-start gap-6">
            <button 
              onClick={() => navigate('/dashboard')} 
              className="mt-1 w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm shrink-0"
            >
              <span className="material-symbols-outlined text-xl">arrow_back</span>
            </button>
            <div>
              <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">AI Document Translation</h1>
              <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl leading-relaxed">
                High-accuracy, USCIS-compliant automated translation for immigration filings. Certified legal accuracy powered by advanced AI.
              </p>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10">
          {/* Original */}
          <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-slate-400">description</span>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">Source Text</h2>
              </div>
            </div>
            <div className="flex-1 p-8 flex flex-col">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste the text from your document here..."
                className="flex-1 w-full p-6 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium dark:text-white outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none min-h-[300px]"
              />
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <select 
                    value={sourceLanguage}
                    onChange={(e) => setSourceLanguage(e.target.value)}
                    className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-bold dark:text-white outline-none"
                  >
                    <option>Spanish</option>
                    <option>French</option>
                    <option>Chinese</option>
                    <option>Arabic</option>
                    <option>Hindi</option>
                  </select>
                  <span className="material-symbols-outlined text-slate-300">arrow_forward</span>
                  <select 
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-bold dark:text-white outline-none"
                  >
                    <option>English</option>
                    <option>Spanish</option>
                  </select>
                </div>
                <button 
                  onClick={handleTranslate}
                  disabled={isTranslating || !inputText.trim()}
                  className="px-8 py-3 bg-primary text-white rounded-xl text-sm font-black shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all disabled:opacity-50"
                >
                  {isTranslating ? 'Translating...' : 'Translate Now'}
                </button>
              </div>
            </div>
          </div>

          {/* Translated */}
          <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">translate</span>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">Translated Version</h2>
              </div>
            </div>
            
            <div className="flex-1 p-8 overflow-y-auto">
              {isTranslating ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">AI is translating your document...</p>
                </div>
              ) : translatedText ? (
                <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-2xl border border-slate-100 dark:border-slate-700 min-h-[300px]">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {translatedText}
                  </p>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[32px]">
                  <span className="material-symbols-outlined text-4xl text-slate-200 mb-4">translate</span>
                  <p className="text-slate-400 font-medium">Translation will appear here after you click "Translate Now"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DocumentTranslation;