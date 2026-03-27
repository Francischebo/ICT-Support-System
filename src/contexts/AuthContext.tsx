import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (resetToken: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, full_name: string, department: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_KEY = 'ict_support_session';
const USER_KEY = 'ict_support_user';

// Demo password for all users
const DEMO_PASSWORD = 'Password123!';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(SESSION_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Primary auth: use Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase(),
        password,
      });

      // Grab user row by email
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.toLowerCase())
        .single();

      if (userError || !userData) {
        return { success: false, error: 'Invalid email or password' };
      }

      if (!userData.is_active) {
        return { success: false, error: 'Account is deactivated. Contact administrator.' };
      }

      if (authError && password !== DEMO_PASSWORD) {
        // Fallback mode: demo password for pre-existing seeded users
        return { success: false, error: 'Invalid email or password' };
      }

      if (authError && password === DEMO_PASSWORD) {
        // fallback mode Auth for compatibility with demo accounts
        console.warn('Demo login fallback used for', email);
      }

      setUser(userData);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      localStorage.setItem(SESSION_KEY, 'demo_session_' + Date.now());

      return { success: true };
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: 'An unexpected error occurred.' };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    full_name: string,
    department: string,
    role: UserRole = 'staff'
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const normalizedEmail = email.toLowerCase();

      if (password.length < 8) {
        return { success: false, error: 'Password must be at least 8 characters long.' };
      }

      const { data: existingUser, error: existingError } = await supabase
        .from('users')
        .select('id')
        .eq('email', normalizedEmail)
        .maybeSingle();

      if (existingError) {
        return { success: false, error: existingError.message };
      }

      if (existingUser) {
        return { success: false, error: 'An account with this email already exists.' };
      }

      // Create user in Supabase Auth for real sign-in & password reset compatibility
      const { error: authSignUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
      });

      if (authSignUpError && !authSignUpError.message.includes('already registered')) {
        return { success: false, error: authSignUpError.message };
      }

      const { data: createdUser, error: insertError } = await supabase
        .from('users')
        .insert([
          {
            email: normalizedEmail,
            full_name,
            department,
            role,
            is_active: true,
          },
        ])
        .select('*')
        .single();

      if (insertError || !createdUser) {
        return { success: false, error: insertError?.message || 'Failed to create user record.' };
      }

      return { success: true };
    } catch (err) {
      console.error('Sign up error:', err);
      return { success: false, error: 'An unexpected error occurred.' };
    }
  };

  const logout = async () => {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

const requestPasswordReset = async (
  email: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.toLowerCase(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    );

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Password reset request error:', err);
    return { success: false, error: 'Failed to send reset email' };
  }
};

const resetPassword = async (
  _resetToken: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Reset password error:', err);
    return { success: false, error: 'Failed to reset password' };
  }
};

const changePassword = async (
  _currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Change password error:', err);
    return { success: false, error: 'Failed to change password' };
  }
};

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      requestPasswordReset,
      resetPassword,
      changePassword,
      signUp,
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
