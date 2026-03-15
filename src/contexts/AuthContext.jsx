import { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from '../lib/firebase';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

const ADMIN_EMAIL = 'admin@gmail.com';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function login(email, password) {
    // Restriction: Only admin@gmail.com can log in to the admin portal
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      throw new Error('Access Denied: Only the administrator can sign in here.');
    }
    
    return signInWithEmailAndPassword(auth, email, password);
  }

  function logout() {
    return signOut(auth);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // Even if logged in via Firebase, double check email restriction for the admin app
      if (user && user.email === ADMIN_EMAIL) {
        setCurrentUser(user);
      } else {
        // If someone else manages to log in (e.g. from another app sharing the same Firebase project),
        // we sign them out immediately from this admin portal session.
        if (user) signOut(auth);
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
