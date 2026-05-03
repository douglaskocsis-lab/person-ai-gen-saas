// =============================================================================
// useAuth.js — Custom Hook de Autenticação (Google via Firebase Auth)
// =============================================================================
//
// Expõe estado do usuário logado + funções de login/logout.
// Login exclusivo via Google (OAuth nativo Firebase).
//
// Uso:
//   const { user, loading, signInWithGoogle, signOut } = useAuth();
//
// Estados:
//   - loading=true, user=null → carregando estado inicial
//   - loading=false, user=null → não logado
//   - loading=false, user={...} → logado
// =============================================================================

import { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut as firebaseSignOut 
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Observador de mudanças no estado de autenticação
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        if (firebaseUser) {
          // Usuário logado — normaliza objeto para facilitar uso
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL
          });
        } else {
          // Usuário deslogado
          setUser(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error('[useAuth] Erro no onAuthStateChanged:', err);
        setError(err);
        setLoading(false);
      }
    );

    // Cleanup ao desmontar
    return () => unsubscribe();
  }, []);

  // Login com Google (popup)
  const signInWithGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // Estado atualizado automaticamente via onAuthStateChanged
      return result.user;
    } catch (err) {
      console.error('[useAuth] Erro no signInWithGoogle:', err);
      setError(err);
      setLoading(false);
      throw err;
    }
  };

  // Logout
  const signOut = async () => {
    setError(null);
    try {
      await firebaseSignOut(auth);
      // Estado limpo automaticamente via onAuthStateChanged
    } catch (err) {
      console.error('[useAuth] Erro no signOut:', err);
      setError(err);
      throw err;
    }
  };

  return {
    user,
    loading,
    error,
    signInWithGoogle,
    signOut,
    // Helpers
    isAuthenticated: user !== null
  };
}
