import React, { useEffect, useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth, handleFirestoreError, OperationType } from '../services/AuthContext';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { StorageService } from '../services/StorageService';

const Documents: React.FC = () => {
  const { firebaseUser, handleStorageError } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!firebaseUser) return;

    const q = query(
      collection(db, 'documents'),
      where('ownerUid', '==', firebaseUser.uid),
      orderBy('uploadedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDocuments(docsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'documents');
    });

    return () => unsubscribe();
  }, [firebaseUser]);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;

    setErrorMessage(null);
    const storagePath = `documents/${firebaseUser.uid}/${Date.now()}_${file.name}`;
    
    try {
      const downloadURL = await StorageService.uploadFile(file, storagePath, (progress) => {
        setUploadProgress(progress);
      });

      await addDoc(collection(db, 'documents'), {
        ownerUid: firebaseUser.uid,
        name: file.name,
        type: file.type.includes('pdf') ? 'PDF' : 'Image',
        status: 'uploaded',
        uploadedAt: serverTimestamp(),
        size: (file.size / 1024).toFixed(1) + ' KB',
        description: 'Uploaded via file manager',
        downloadUrl: downloadURL,
        storagePath: storagePath
      });
      setUploadProgress(null);
    } catch (error: any) {
      setUploadProgress(null);
      // Try to use handleStorageError if it was a storage error
      if (error?.code?.startsWith('storage/')) {
        try {
          handleStorageError(error, OperationType.CREATE, storagePath);
        } catch (e) {}
      }
      setErrorMessage("Failed to upload. Please ensure your storage rules allow writes.");
      console.error("Caught upload error:", error);
    }
  };

  const handleDelete = async (id: string, storagePath?: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    try {
      if (storagePath) {
        await StorageService.deleteFile(storagePath).catch(err => {
          console.warn("Storage deletion failed or object not found:", err);
        });
      }
      await deleteDoc(doc(db, 'documents', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `documents/${id}`);
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 md:px-10">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-[-0.033em] text-slate-900 dark:text-white mb-2">My Documents</h1>
            <p className="text-slate-500 dark:text-slate-400 text-base md:text-xl">Manage and organize your immigration paperwork in one secure place.</p>
          </div>
          <div className="flex items-center gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={onFileChange} 
              className="hidden" 
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadProgress !== null}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 disabled:opacity-50 relative overflow-hidden"
            >
              {uploadProgress !== null ? (
                <>
                  <div className="absolute inset-0 bg-primary-dark/20" style={{ width: `${uploadProgress}%` }} />
                  <span className="relative z-10 flex items-center gap-2">
                    <span className="animate-spin material-symbols-outlined text-sm">sync</span>
                    {Math.round(uploadProgress)}%
                  </span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">upload_file</span>
                  Upload New
                </>
              )}
            </button>
          </div>
        </motion.div>
        
        {errorMessage && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium flex items-center gap-3"
          >
            <span className="material-symbols-outlined">error</span>
            {errorMessage}
          </motion.div>
        )}

        {/* Stats & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Documents</p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">{documents.length}</span>
              <span className="text-sm text-slate-400 mb-1">files managed</span>
            </div>
          </div>
          
          <div className="md:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4">
            <div className="flex-1 relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
              <input 
                type="text" 
                placeholder="Search by filename or keyword..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-primary focus:border-primary outline-none dark:text-white transition-all" 
              />
            </div>
          </div>
        </div>

        {/* Documents List */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Document Name</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Type</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Size</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <span className="animate-spin material-symbols-outlined text-primary text-3xl">sync</span>
                    </td>
                  </tr>
                ) : filteredDocs.length > 0 ? (
                  filteredDocs.map((doc) => (
                    <tr key={doc.id} className="group hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-all cursor-pointer" onClick={() => setSelectedDoc(doc)}>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`size-12 rounded-2xl flex items-center justify-center transition-colors ${
                            doc.type === 'PDF' ? 'bg-red-50 text-red-500 dark:bg-red-900/20' : 'bg-blue-50 text-blue-500 dark:bg-blue-900/20'
                          }`}>
                            <span className="material-symbols-outlined text-[28px]">{doc.type === 'PDF' ? 'picture_as_pdf' : 'image'}</span>
                          </div>
                          <div>
                            <p className="font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">{doc.name}</p>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                              {doc.uploadedAt?.toDate().toLocaleDateString() || 'Recently Uploaded'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">{doc.type}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-xs font-bold text-slate-400">{doc.size || '0.0 KB'}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                          doc.status === 'uploaded' || doc.status === 'verified' 
                            ? 'bg-green-50 text-green-600 border-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' 
                            : 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800'
                        }`}>
                          {doc.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setSelectedDoc(doc)}
                            className="size-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-primary transition-all shadow-sm"
                          >
                            <span className="material-symbols-outlined text-[20px]">visibility</span>
                          </button>
                          <button 
                            onClick={() => handleDelete(doc.id, doc.storagePath)}
                            className="size-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-red-500 transition-all shadow-sm"
                          >
                            <span className="material-symbols-outlined text-[20px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                       <div className="flex flex-col items-center opacity-40">
                          <span className="material-symbols-outlined text-6xl mb-4">folder_managed</span>
                          <p className="font-bold text-slate-500 uppercase tracking-widest text-xs">Safe storage for your sensitive documents</p>
                       </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Document View Modal */}
      <AnimatePresence>
         {selectedDoc && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
               <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                  onClick={() => setSelectedDoc(null)}
               />
               <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="relative w-full max-w-4xl h-full bg-slate-50 dark:bg-slate-900 rounded-[48px] shadow-2xl overflow-hidden flex flex-col"
               >
                  <div className="p-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0">
                     <div className="flex items-center gap-4">
                        <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                           <span className="material-symbols-outlined">description</span>
                        </div>
                        <div>
                           <h3 className="font-black text-slate-900 dark:text-white leading-tight">{selectedDoc.name}</h3>
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{selectedDoc.type} • {selectedDoc.size || 'N/A'}</p>
                        </div>
                     </div>
                     <button onClick={() => setSelectedDoc(null)} className="size-12 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center justify-center text-slate-400">
                        <span className="material-symbols-outlined">close</span>
                     </button>
                  </div>
                  
                  <div className="flex-1 p-10 overflow-y-auto bg-slate-200 dark:bg-slate-950/50 flex items-center justify-center">
                     <div className="w-full h-full bg-white dark:bg-slate-800 rounded-lg shadow-2xl p-4 flex flex-col overflow-hidden">
                        {selectedDoc.downloadUrl ? (
                           <div className="flex-1 rounded border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50 dark:bg-slate-900">
                              {selectedDoc.type === 'PDF' ? (
                                 <iframe src={selectedDoc.downloadUrl} className="w-full h-full border-none" title={selectedDoc.name} />
                              ) : (
                                 <div className="w-full h-full flex items-center justify-center p-4">
                                    <img src={selectedDoc.downloadUrl} alt={selectedDoc.name} className="max-w-full max-h-full object-contain shadow-lg rounded" referrerPolicy="no-referrer" />
                                 </div>
                              )}
                           </div>
                        ) : (
                           <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                              <span className="material-symbols-outlined text-[80px] text-slate-200 dark:text-slate-700 mb-8">
                                 {selectedDoc.type === 'PDF' ? 'picture_as_pdf' : 'image'}
                              </span>
                              <h4 className="text-xl font-black text-slate-900 dark:text-white mb-4">Document Preview</h4>
                              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed max-w-xs">
                                 Preview not available for this legacy document. Please upload a new version for real-time viewing.
                              </p>
                           </div>
                        )}
                        
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-center">
                           <button 
                              className="px-8 py-3 bg-primary text-white rounded-xl font-black text-xs hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
                              onClick={() => selectedDoc.downloadUrl ? window.open(selectedDoc.downloadUrl, '_blank') : alert("No URL available")}
                           >
                              <span className="material-symbols-outlined text-lg">open_in_new</span>
                              Open in New Tab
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

export default Documents;
;