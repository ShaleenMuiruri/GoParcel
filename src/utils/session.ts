import { storage } from '@/services/storage';

interface SessionUser {
    userType: 'client' | 'driver';
    token: string;
    expiresAt: number;
}
  
export const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days for mobile apps

// Add event listener for storage changes
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'userSession') {
      // Trigger a page reload to update the UI based on the new session state
      window.location.reload();
    }
  });
}
  
export const setUserSession = async (userType: 'client' | 'driver', token: string) => {
    const session: SessionUser = {
      userType,
      token,
      expiresAt: Date.now() + SESSION_DURATION
    };
    await storage.setItem('userSession', session);
    // Also set in localStorage for cross-tab communication
    if (typeof window !== 'undefined') {
      localStorage.setItem('userSession', JSON.stringify(session));
    }
};
  
export const getUserSession = async (): Promise<SessionUser | null> => {
    try {
      // Try getting from Capacitor Preferences first
      let session = await storage.getItem<SessionUser>('userSession');
      
      // If not found in Preferences, try localStorage
      if (!session && typeof window !== 'undefined') {
        const localSession = localStorage.getItem('userSession');
        if (localSession) {
          session = JSON.parse(localSession);
          // Sync back to Preferences
          await storage.setItem('userSession', session);
        }
      }

      if (!session) return null;
  
      if (Date.now() > session.expiresAt) {
        await clearUserSession();
        return null;
      }
  
      return session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
};
  
export const clearUserSession = async () => {
    try {
      await storage.removeItem('userSession');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('userSession');
      }
    } catch (error) {
      console.error('Error clearing session:', error);
    }
};