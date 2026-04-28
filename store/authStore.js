import { create } from 'zustand';
import { auth, db } from '@/lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export const useAuthStore = create((set) => ({
  user: null,
  profile: null,
  loading: true,
  error: null,

  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  init: () => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        set({ user });
        // Fetch additional profile data from Firestore
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          set({ profile: docSnap.data() });
        } else {
          // Create initial profile if it doesn't exist
          const initialProfile = {
            name: user.displayName || '',
            email: user.email,
            photoURL: user.photoURL || '',
            phone: '',
            address: '',
            createdAt: new Date().toISOString()
          };
          await setDoc(docRef, initialProfile);
          set({ profile: initialProfile });
        }
      } else {
        set({ user: null, profile: null });
      }
      set({ loading: false });
    });
    return unsub;
  },

  login: async (email, password) => {
    try {
      set({ error: null });
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  loginWithGoogle: async () => {
    try {
      set({ error: null });
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  signup: async (email, password, name) => {
    try {
      set({ error: null });
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const user = res.user;
      
      const initialProfile = {
        uid: user.uid,
        name: name,
        email: email,
        photoURL: '',
        phone: '',
        address: '',
        createdAt: new Date().toISOString()
      };
      
      await setDoc(doc(db, 'users', user.uid), initialProfile);
      set({ profile: initialProfile });
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  logout: async () => {
    await signOut(auth);
  },

  updateProfile: async (updates) => {
    const { user, profile } = useAuthStore.getState();
    if (!user) return;
    
    try {
      const docRef = doc(db, 'users', user.uid);
      const newProfile = { ...profile, ...updates };
      await setDoc(docRef, newProfile, { merge: true });
      set({ profile: newProfile });
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  }
}));
