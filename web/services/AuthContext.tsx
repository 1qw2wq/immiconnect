import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser, 
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp,
  getDocFromServer
} from 'firebase/firestore';
import { auth, db } from '../firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function handleStorageError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path,
    service: 'storage'
  };
  console.error('Storage Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: any | null;
  firebaseUser: FirebaseUser | null;
  loginWithGoogle: (role?: string) => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (email: string, pass: string, name: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
  isReady: boolean;
  updateUserProfile: (data: any) => Promise<void>;
  handleStorageError: (error: unknown, operationType: OperationType, path: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fUser) => {
      setFirebaseUser(fUser);
      if (fUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', fUser.uid));
          if (userDoc.exists()) {
            setUser(userDoc.data());
          } else {
            setUser(null);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }
      } else {
        setUser(null);
      }
      setIsReady(true);
    });

    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    };
    testConnection();

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (role: string = 'immigrant') => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const fUser = result.user;
      
      const userRef = doc(db, 'users', fUser.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        const newUser = {
          uid: fUser.uid,
          email: fUser.email,
          displayName: fUser.displayName,
          photoURL: fUser.photoURL,
          role: role,
          createdAt: serverTimestamp(),
        };
        await setDoc(userRef, newUser);
        
        // If the user is a mentor, also create a public profile (without email)
        if (role === 'mentor') {
          await setDoc(doc(db, 'profiles', fUser.uid), {
            uid: fUser.uid,
            displayName: fUser.displayName,
            photoURL: fUser.photoURL,
            role: 'mentor',
            lastUpdated: serverTimestamp()
          });
        }
        
        setUser(newUser);
      } else {
        setUser(userSnap.data());
      }
    } catch (error) {
      console.error("Google Login Error:", error);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, pass);
      const fUser = result.user;
      const userDoc = await getDoc(doc(db, 'users', fUser.uid));
      if (userDoc.exists()) {
        setUser(userDoc.data());
      }
    } catch (error) {
      console.error("Email Login Error:", error);
      throw error;
    }
  };

  const signupWithEmail = async (email: string, pass: string, name: string, role: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      const fUser = result.user;
      
      await updateProfile(fUser, { displayName: name });
      
      const newUser = {
        uid: fUser.uid,
        email: fUser.email,
        displayName: name,
        role: role,
        createdAt: serverTimestamp(),
      };
      
      await setDoc(doc(db, 'users', fUser.uid), newUser);

      // If the user is a mentor, also create a public profile
      if (role === 'mentor') {
        await setDoc(doc(db, 'profiles', fUser.uid), {
          uid: fUser.uid,
          displayName: name,
          role: 'mentor',
          lastUpdated: serverTimestamp()
        });
      }

      setUser(newUser);
    } catch (error) {
      console.error("Email Signup Error:", error);
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUserProfile = async (data: any) => {
    if (!firebaseUser) return;
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      await setDoc(userRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
      
      // If user is a mentor, update their public profile too
      const currentSnap = await getDoc(userRef);
      const currentUser = currentSnap.data();
      if (currentUser?.role === 'mentor') {
        const profileRef = doc(db, 'profiles', firebaseUser.uid);
        // Exclude sensitive fields from public profile
        const { email, ...publicData } = { ...currentUser, ...data };
        await setDoc(profileRef, { ...publicData, lastUpdated: serverTimestamp() }, { merge: true });
      }

      const updatedSnap = await getDoc(userRef);
      setUser(updatedSnap.data());
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated: !!firebaseUser, 
      user, 
      firebaseUser,
      loginWithGoogle, 
      loginWithEmail,
      signupWithEmail,
      logout, 
      isReady,
      updateUserProfile,
      handleStorageError
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
