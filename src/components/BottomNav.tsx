import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Settings, LogOut, Calendar, X } from 'lucide-react';
import { useState } from 'react';
import { clearUserSession } from '@/utils/session';

const BottomNav = ({ onScheduleClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const isDriver = localStorage.getItem('user') ? 
    JSON.parse(localStorage.getItem('user')).userType === 'driver' : 
    location.pathname.includes('/driver');

  const handleHomeClick = () => {
    navigate(isDriver ? '/driver' : '/client');
  };

  const handleSettingsClick = () => {
    navigate('/settings');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    clearUserSession();
    navigate('/auth');
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 shadow-lg">
        <div className="flex justify-around items-center py-3">
          <button
            onClick={handleHomeClick}
            className="flex flex-col items-center text-gray-600 dark:text-gray-400 hover:text-[#7FFF00]"
          >
            <Home className="w-6 h-6" />
            <span className="text-xs mt-1">Home</span>
          </button>
          {isDriver && (
            <button
              onClick={onScheduleClick}
              className="flex flex-col items-center text-gray-600 dark:text-gray-400 hover:text-[#7FFF00]"
            >
              <Calendar className="w-6 h-6" />
              <span className="text-xs mt-1">Schedule</span>
            </button>
          )}
          <button
            onClick={handleSettingsClick}
            className="flex flex-col items-center text-gray-600 dark:text-gray-400 hover:text-[#7FFF00]"
          >
            <Settings className="w-6 h-6" />
            <span className="text-xs mt-1">Settings</span>
          </button>
          <button
            onClick={() => setLogoutConfirmOpen(true)}
            className="flex flex-col items-center text-gray-600 dark:text-gray-400 hover:text-[#7FFF00]"
          >
            <LogOut className="w-6 h-6" />
            <span className="text-xs mt-1">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-[90%] max-w-md animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold dark:text-white">Sign Out</h3>
              <button onClick={() => setLogoutConfirmOpen(false)} className="text-gray-500 dark:text-gray-300">
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Are you sure you want to sign out?</p>
            <div className="flex justify-end mt-4 space-x-2">
              <button
                onClick={() => setLogoutConfirmOpen(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg text-black dark:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BottomNav;


