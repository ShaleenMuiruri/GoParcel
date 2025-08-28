import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserSession } from '@/utils/session';
import { storage } from '@/services/storage';

const AutoRouter = () => {
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);

  const checkSession = async () => {
    try {
      // First check if onboarding is completed
      const onboardingCompleted = await storage.getItem('onboardingCompleted');
      if (!onboardingCompleted) {
        navigate('/onboarding');
        setIsChecking(false);
        return;
      }

      const session = await getUserSession();
      if (session?.token && session?.userType) {
        // Store the last valid route in sessionStorage
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('lastRoute', `/${session.userType}`);
        }
        navigate(`/${session.userType}`);
      } else {
        // If no valid session, redirect to auth page
        navigate('/auth');
      }
    } catch (error) {
      console.error('Error checking session:', error);
      navigate('/auth');
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    // Check for last known route first
    if (typeof window !== 'undefined') {
      const lastRoute = sessionStorage.getItem('lastRoute');
      if (lastRoute) {
        navigate(lastRoute);
      }
    }
    
    checkSession();

    // Add storage event listener
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'userSession') {
        checkSession();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, [navigate]);

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7FFF00]"></div>
      </div>
    );
  }

  return null;
};

export default AutoRouter; 