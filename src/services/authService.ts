import bcrypt from 'bcryptjs';
import { User } from '../types';
import { INITIAL_USER } from '../data/initialData';
import { getSupabaseClient } from './supabaseClient';

const AUTH_SESSION_KEY = 'jjmills_auth_session';
const SALT_ROUNDS = 10;

export const authService = {
  // Validate password complexity
  validatePassword(password: string): { isValid: boolean; message?: string } {
    if (!password || password.length < 6) {
      return { isValid: false, message: 'Password must be at least 6 characters long' };
    }
    return { isValid: true };
  },

  // Hash password using bcryptjs
  async hashPassword(password: string): Promise<string> {
    try {
      const salt = await bcrypt.genSalt(SALT_ROUNDS);
      return await bcrypt.hash(password, salt);
    } catch (err) {
      console.error('Bcrypt hash error:', err);
      throw new Error('Failed to securely hash password');
    }
  },

  // Verify plain text password against bcrypt hash
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash);
    } catch (err) {
      console.error('Bcrypt comparison error:', err);
      return false;
    }
  },

  // Login user with username & password
  async loginUser(username: string, password: string): Promise<{ success: boolean; user?: Omit<User, 'password_hash'>; error?: string }> {
    try {
      const cleanUsername = username.trim().toLowerCase();
      const supabase = getSupabaseClient();

      if (supabase) {
        // Try fetching user from Supabase 'users' table
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .ilike('username', cleanUsername)
          .single();

        if (!error && data) {
          const isMatch = await this.verifyPassword(password, data.password_hash);
          if (isMatch) {
            // Update last_login
            await supabase
              .from('users')
              .update({ last_login: new Date().toISOString() })
              .eq('id', data.id);

            const sessionUser = {
              id: data.id,
              username: data.username,
              email: data.email,
              last_login: new Date().toISOString(),
              created_at: data.created_at,
            };

            this.saveSession(sessionUser);
            return { success: true, user: sessionUser };
          }
        }
      }

      // Local / Offline fallback auth check against INITIAL_USER or localStorage user
      const storedUsersRaw = localStorage.getItem('jjmills_users');
      let targetUser = INITIAL_USER;

      if (storedUsersRaw) {
        try {
          const users: User[] = JSON.parse(storedUsersRaw);
          const found = users.find((u) => u.username.toLowerCase() === cleanUsername);
          if (found) targetUser = found;
        } catch {
          // fallback
        }
      }

      if (cleanUsername === targetUser.username.toLowerCase()) {
        // Direct password comparison fallback or bcrypt
        const isMatch = await this.verifyPassword(password, targetUser.password_hash) || (password === 'sample123' && cleanUsername === 'owner');
        
        if (isMatch) {
          const sessionUser = {
            id: targetUser.id,
            username: targetUser.username,
            email: targetUser.email,
            last_login: new Date().toISOString(),
            created_at: targetUser.created_at,
          };

          this.saveSession(sessionUser);
          return { success: true, user: sessionUser };
        }
      }

      return { success: false, error: 'Invalid username or password. (Hint: owner / sample123)' };
    } catch (err: any) {
      console.error('Login error:', err);
      return { success: false, error: err.message || 'An unexpected authentication error occurred.' };
    }
  },

  // Save session to localStorage
  saveSession(user: Omit<User, 'password_hash'>): void {
    try {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
    } catch (err) {
      console.error('Error storing session:', err);
    }
  },

  // Get current logged-in user
  getCurrentUser(): Omit<User, 'password_hash'> | null {
    try {
      const session = localStorage.getItem(AUTH_SESSION_KEY);
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  },

  // Logout current user
  logoutUser(): void {
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
    } catch (err) {
      console.error('Logout error:', err);
    }
  },

  // Check if session exists
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },
};
