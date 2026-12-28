import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { staffApi } from '../lib/services.js';
import { ApiError } from '../lib/api.js';

const AuthContext = createContext(null);

// Friendly text for the Firebase error codes a user can actually hit
function loginErrorMessage(err) {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Email or password is incorrect.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';
    default:
      return err?.message || 'Login failed. Please try again.';
  }
}

export function AuthProvider({ children }) {
  const location = useLocation();
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [me, setMe] = useState(null); // staff profile + permissions from the API
  const [meError, setMeError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let unsubscribe;

    if (!location.pathname.startsWith('/admin')) {
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    Promise.all([
      import('../firebase.js'),
      import('firebase/auth'),
    ]).then(([firebase, firebaseAuth]) => {
      if (!active) return;
      const { auth } = firebase;
      if (!auth) {
        setLoading(false);
        return;
      }
      unsubscribe = firebaseAuth.onAuthStateChanged(auth, async (user) => {
        if (!active) return;
        setFirebaseUser(user);
        if (user) {
          try {
            const profile = await staffApi.me();
            if (!active) return;
            setMe(profile);
            setMeError('');
          } catch (err) {
            if (!active) return;
            setMe(null);
            setMeError(err instanceof ApiError ? err.message : 'Could not load your account.');
          }
        } else {
          setMe(null);
          setMeError('');
        }
        if (active) setLoading(false);
      });
    }).catch(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [location.pathname]);

  const login = useCallback(async (email, password) => {
    const [{ auth }, firebaseAuth] = await Promise.all([
      import('../firebase.js'),
      import('firebase/auth'),
    ]);
    if (!auth) throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* values to client/.env.');
    try {
      await firebaseAuth.signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      throw new Error(loginErrorMessage(err));
    }
    try {
      const profile = await staffApi.me();
      setMe(profile);
      setMeError('');
      return profile;
    } catch (err) {
      await firebaseAuth.signOut(auth);
      throw new Error(err instanceof ApiError && err.status === 403
        ? 'This account does not have admin access.'
        : err.message || 'Could not verify your account.');
    }
  }, []);

  const logout = useCallback(async () => {
    const [{ auth }, firebaseAuth] = await Promise.all([
      import('../firebase.js'),
      import('firebase/auth'),
    ]);
    if (auth) await firebaseAuth.signOut(auth);
  }, []);

  // Re-read the staff profile after the user changes their own details
  const refreshMe = useCallback(async () => {
    setMe(await staffApi.me());
  }, []);

  const resetPassword = useCallback(async (email) => {
    const [{ auth }, firebaseAuth] = await Promise.all([
      import('../firebase.js'),
      import('firebase/auth'),
    ]);
    if (!auth) throw new Error('Firebase is not configured yet.');
    return firebaseAuth.sendPasswordResetEmail(auth, email.trim());
  }, []);

  const value = useMemo(() => ({
    firebaseUser,
    me,
    meError,
    loading,
    isStaff: Boolean(me),
    can: (permission) => Boolean(me?.permissions?.[permission]),
    login,
    logout,
    resetPassword,
    refreshMe,
  }), [firebaseUser, me, meError, loading, login, logout, resetPassword, refreshMe]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
