import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { UserProfile } from '../types/cbt';

export interface AuthProfileState {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isBootstrappedAdmin: boolean;
  loading: boolean;
  needsProfileSetup: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (input: {
    displayName: string;
    nisn: string;
    kelas: 'X' | 'XI' | 'XII' | 'Guru';
    rombel: string;
  }) => Promise<void>;
}

export function useAuthProfile(): AuthProfileState {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBootstrappedAdmin, setIsBootstrappedAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [needsProfileSetup, setNeedsProfileSetup] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserContext = useCallback(async (currentUser: User) => {
    setLoading(true);
    setAuthError(null);

    const emailLower = (currentUser.email || '').toLowerCase();
    const bootstrapped = emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
    setIsBootstrappedAdmin(bootstrapped);

    let adminFlag = bootstrapped;
    if (!adminFlag) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        adminFlag = adminSnap.exists();
      } catch {
        adminFlag = false;
      }
    }
    setIsAdmin(adminFlag);

    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data() as UserProfile;
        setProfile(data);
        setNeedsProfileSetup(false);
      } else {
        setProfile(null);
        // Bootstrapped admin can auto-initialize a Guru profile immediately so they can jump into Panel Guru
        if (bootstrapped) {
          const initialName = currentUser.displayName?.trim() || 'Guru Sejarah';
          const newProfile: UserProfile = {
            uid: currentUser.uid,
            displayName: initialName.slice(0, 120),
            nisn: 'ADMIN-GURU',
            kelas: 'Guru',
            rombel: 'Pengampu Sejarah',
          };
          await setDoc(userRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'users', currentUser.uid, 'private', 'contact'), {
            uid: currentUser.uid,
            email: currentUser.email || BOOTSTRAPPED_ADMIN_EMAIL,
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
          setNeedsProfileSetup(false);
        } else {
          setNeedsProfileSetup(true);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setIsAdmin(false);
        setIsBootstrappedAdmin(false);
        setNeedsProfileSetup(false);
        setLoading(false);
        return;
      }
      void loadUserContext(nextUser);
    });
    return () => unsub();
  }, [loadUserContext]);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (msg.includes('popup-closed-by-user')) {
        return;
      }
      if (msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          `Domain "${host}" belum diizinkan di Firebase Authentication. Tambahkan "${host}" di Firebase Console → Authentication → Settings → Authorized domains.`
        );
        return;
      }
      if (msg.includes('auth/popup-blocked')) {
        setAuthError(
          'Jendela login Google diblokir oleh browser. Izinkan pop-up untuk situs ini lalu klik Masuk Guru kembali.'
        );
        return;
      }
      setAuthError(msg);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const saveProfile = useCallback(
    async (input: {
      displayName: string;
      nisn: string;
      kelas: 'X' | 'XI' | 'XII' | 'Guru';
      rombel: string;
    }) => {
      if (!user) return;
      const cleanName = input.displayName.trim().slice(0, 120) || user.displayName || 'Peserta Ujian';
      const cleanNisn = input.nisn.trim().slice(0, 32);
      const cleanRombel = input.rombel.trim().slice(0, 40);
      const userRef = doc(db, 'users', user.uid);
      const contactRef = doc(db, 'users', user.uid, 'private', 'contact');

      try {
        const existingSnap = await getDoc(userRef);
        if (existingSnap.exists()) {
          await updateDoc(userRef, {
            displayName: cleanName,
            nisn: cleanNisn,
            kelas: input.kelas,
            rombel: cleanRombel,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            uid: user.uid,
            displayName: cleanName,
            nisn: cleanNisn,
            kelas: input.kelas,
            rombel: cleanRombel,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const contactSnap = await getDoc(contactRef);
        const safeEmail = (user.email || 'user@example.com').slice(0, 200);
        if (contactSnap.exists()) {
          await updateDoc(contactRef, {
            email: safeEmail,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(contactRef, {
            uid: user.uid,
            email: safeEmail,
            updatedAt: serverTimestamp(),
          });
        }

        setProfile({
          uid: user.uid,
          displayName: cleanName,
          nisn: cleanNisn,
          kelas: input.kelas,
          rombel: cleanRombel,
        });
        setNeedsProfileSetup(false);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      }
    },
    [user]
  );

  return {
    user,
    profile,
    isAdmin,
    isBootstrappedAdmin,
    loading,
    needsProfileSetup,
    authError,
    loginWithGoogle,
    logout,
    saveProfile,
  };
}
