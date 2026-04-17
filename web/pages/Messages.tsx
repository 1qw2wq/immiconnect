import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';
import { useAuth, handleFirestoreError, OperationType } from '../services/AuthContext';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, limit } from 'firebase/firestore';
import { db } from '../firebase';

const Messages: React.FC = () => {
  const { firebaseUser, user } = useAuth();
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [messageText, setMessageText] = useState('');
  const [chats, setChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Fetch contacts for the sidebar
  useEffect(() => {
    if (!firebaseUser || !user) return;

    if (user.role === 'mentor') {
      // If mentor, fetch immigrants who have messaged them
      // For simplicity in a demo, we fetch all immigrants or those with active chat
      const q = query(
        collection(db, 'users'), // Mentors might need to see immigrant users
        where('role', '==', 'immigrant'),
        limit(20)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const menteesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setChats(menteesData);
        setLoadingChats(false);
        if (menteesData.length > 0 && !selectedChat) {
          setSelectedChat(menteesData[0]);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      });
      return () => unsubscribe();
    } else {
      // If immigrant, fetch mentors
      const q = query(
        collection(db, 'profiles'),
        where('role', '==', 'mentor')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const mentorsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setChats(mentorsData);
        setLoadingChats(false);
        if (mentorsData.length > 0 && !selectedChat) {
          setSelectedChat(mentorsData[0]);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'profiles');
      });
      return () => unsubscribe();
    }
  }, [firebaseUser, user]);

  // Fetch messages for selected chat
  useEffect(() => {
    if (!firebaseUser || !selectedChat) return;

    setLoadingMessages(true);
    const q = query(
      collection(db, 'messages'),
      where('participants', 'array-contains', firebaseUser.uid),
      orderBy('sentAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgsData = snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        .filter((msg: any) => 
          (msg.senderUid === firebaseUser.uid && msg.receiverUid === selectedChat.id) ||
          (msg.senderUid === selectedChat.id && msg.receiverUid === firebaseUser.uid)
        );
      
      setMessages(msgsData);
      setLoadingMessages(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });

    return () => unsubscribe();
  }, [firebaseUser, selectedChat]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageText.trim() || !firebaseUser || !selectedChat) return;

    const text = messageText;
    setMessageText('');

    try {
      await addDoc(collection(db, 'messages'), {
        senderUid: firebaseUser.uid,
        receiverUid: selectedChat.id,
        participants: [firebaseUser.uid, selectedChat.id],
        content: text,
        sentAt: serverTimestamp(),
        type: 'text'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  return (
    <div className="h-screen bg-[#f8fafc] dark:bg-background-dark flex flex-col overflow-hidden font-sans">
      <Navbar />

      <main className="flex-1 flex overflow-hidden w-full">
        {/* Left Sidebar */}
        <aside className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900 shrink-0">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-xl font-black text-slate-900 dark:text-white">
                {user?.role === 'mentor' ? 'Mentee Messages' : 'Mentor Messages'}
              </h1>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {loadingChats ? (
              <div className="flex justify-center py-10">
                <span className="animate-spin material-symbols-outlined text-primary">sync</span>
              </div>
            ) : chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                className={`w-full p-4 flex gap-4 transition-all border-l-4 ${
                  selectedChat?.id === chat.id 
                    ? 'bg-blue-50/50 dark:bg-primary/5 border-primary' 
                    : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="relative shrink-0">
                  <img src={chat.photoURL || `https://picsum.photos/seed/${chat.id}/150/150`} alt={chat.displayName} className="w-12 h-12 rounded-full object-cover shadow-sm" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">{chat.displayName}</h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate leading-tight">
                    {chat.jobTitle || 'Expert Mentor'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat Window */}
        <div className="flex-1 flex flex-col bg-slate-50/20 dark:bg-slate-950/20 overflow-hidden relative">
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <header className="h-[72px] bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img src={selectedChat.photoURL || `https://picsum.photos/seed/${selectedChat.id}/150/150`} alt={selectedChat.displayName} className="w-10 h-10 rounded-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{selectedChat.displayName}</h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{selectedChat.jobTitle || 'Mentor'}</p>
                  </div>
                </div>
              </header>

              {/* Messages Content */}
              <div className="flex-1 overflow-y-auto p-10 space-y-6 custom-scrollbar">
                {loadingMessages ? (
                  <div className="flex justify-center py-10">
                    <span className="animate-spin material-symbols-outlined text-primary">sync</span>
                  </div>
                ) : messages.length > 0 ? (
                  messages.map((msg) => (
                    <motion.div 
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-4 ${msg.senderUid === firebaseUser?.uid ? 'flex-row-reverse' : 'flex-row'}`}
                    >
                      <img 
                        src={msg.senderUid === firebaseUser?.uid ? (user?.photoURL || 'https://picsum.photos/seed/user/150/150') : (selectedChat.photoURL || `https://picsum.photos/seed/${selectedChat.id}/150/150`)} 
                        className="w-8 h-8 rounded-full object-cover shrink-0 mt-1" 
                        alt="Avatar" 
                        referrerPolicy="no-referrer"
                      />
                      
                      <div className={`flex flex-col max-w-[65%] space-y-1 ${msg.senderUid === firebaseUser?.uid ? 'items-end' : 'items-start'}`}>
                        <div className={`p-4 rounded-2xl text-sm font-medium shadow-sm leading-relaxed ${
                          msg.senderUid === firebaseUser?.uid 
                          ? 'bg-primary text-white' 
                          : 'bg-[#f1f5f9] dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                        }`}>
                          {msg.content}
                        </div>
                        <span className="text-[9px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest pt-0.5">
                          {msg.sentAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Just now'}
                        </span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20">
                    <p className="text-slate-400 text-sm">No messages yet. Say hello to {selectedChat.displayName}!</p>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="p-8 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <div className="relative flex items-center gap-2 bg-[#f1f5f9] dark:bg-slate-800 p-2 rounded-[20px]">
                  <input 
                    type="text" 
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Type your message to ${selectedChat.displayName.split(' ')[0]}...`} 
                    className="flex-1 h-11 bg-transparent border-none text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:ring-0 outline-none px-4"
                  />
                  <button 
                    type="submit"
                    disabled={!messageText.trim()}
                    className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                      messageText.trim() ? 'bg-primary text-white shadow-lg' : 'bg-transparent text-slate-300'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[26px]">send</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-slate-400">Select a mentor to start chatting</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Messages;
