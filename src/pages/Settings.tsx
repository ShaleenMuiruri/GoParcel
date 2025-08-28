import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Moon, Sun, UserCircle, Car, X } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from 'react-router-dom';
import BottomNav from '@/components/BottomNav';
import { useDarkMode } from '@/context/DarkModeContext';
import { userService, UserProfile } from '@/services/api';
import { clearUserSession } from '@/utils/session';

const Settings = () => {
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [carColor, setCarColor] = useState("");
  const [carMake, setCarMake] = useState("");
  const [carPlate, setCarPlate] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLogoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [userType, setUserType] = useState<'driver' | 'client' | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        // Get user from localStorage first
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        setUserType(user.userType);

        const userProfile = await userService.getProfile();
        setProfile(userProfile);
        
        // Verify user type matches
        if (userProfile.userType !== user.userType) {
          localStorage.clear();
          navigate('/auth');
          return;
        }

        setUsername(userProfile.username || "");
        setPhoneNumber(userProfile.phoneNumber || "");
        if (userProfile.userType === 'driver') {
          setCarColor(userProfile.carColor || "");
          setCarMake(userProfile.carMake || "");
          setCarPlate(userProfile.carPlate || "");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast({
          title: "Error",
          description: "Failed to load profile",
          variant: "destructive",
        });
        navigate('/auth');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [toast, navigate]);

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      
      const updateData = {
        username,
        phoneNumber,
        ...(profile?.userType === 'driver' && {
          carColor,
          carMake,
          carPlate
        })
      };
      
      await userService.updateProfile(updateData);
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOutConfirm = () => {
  localStorage.clear();
  clearUserSession();
  navigate('/auth');
};

  const handleBackToHome = () => {
    navigate(userType === 'driver' ? '/driver' : '/client');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-16">
      <header className="border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center">
          <Button 
            variant="ghost" 
            className="mr-2" 
            onClick={handleBackToHome}
          >
            ←
          </Button>
          <h1 className="text-2xl font-semibold dark:text-white">Settings</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-2">
        <div className="bg-[#e6ffcc] rounded-2xl shadow-sm p-6 mb-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="max-w-[60%]">
              <h2 className="text-xl font-semibold mb-2">Customize Your Experience</h2>
              <p className="text-sm text-gray-700">
                Adjust your settings to suit your preferences.
              </p>
            </div>
            <div className="relative w-28 h-28 animate-pulse">
              <div className="absolute inset-0 flex items-center justify-center">
                <UserCircle className="w-20 h-20 text-[#7FFF00]" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center my-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7FFF00]"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Profile Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 dark:text-white">
                <UserCircle className="w-6 h-6" />
                Profile Settings
              </h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="username" className="dark:text-gray-200">Username</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="dark:text-gray-200">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile?.email || ""}
                    readOnly
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600 bg-gray-100"
                  />
                </div>
                <div>
                  <Label htmlFor="phoneNumber" className="dark:text-gray-200">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
                
                {/* Car Details for Drivers */}
                {profile?.userType === 'driver' && (
                  <div className="pt-2 space-y-4">
                    <h3 className="text-lg font-medium flex items-center gap-2 dark:text-white">
                      <Car className="w-5 h-5" />
                      Vehicle Details
                    </h3>
                    <div>
                      <Label htmlFor="carMake" className="dark:text-gray-200">Vehicle Model</Label>
                      <Input
                        id="carMake"
                        value={carMake}
                        onChange={(e) => setCarMake(e.target.value)}
                        placeholder="e.g. Toyota Hilux"
                        className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                      />
                    </div>
                    <div>
                      <Label htmlFor="carColor" className="dark:text-gray-200">Vehicle Color</Label>
                      <Input
                        id="carColor"
                        value={carColor}
                        onChange={(e) => setCarColor(e.target.value)}
                        placeholder="e.g. White"
                        className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                      />
                    </div>
                    <div>
                      <Label htmlFor="carPlate" className="dark:text-gray-200">License Plate</Label>
                      <Input
                        id="carPlate"
                        value={carPlate}
                        onChange={(e) => setCarPlate(e.target.value)}
                        placeholder="e.g. KBC 123A"
                        className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                      />
                    </div>
                  </div>
                )}
                
                <Button 
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
                >
                  {saving ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </div>

            {/* Dark Mode Toggle */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center">
                <span className="font-medium dark:text-white">Dark Mode</span>
                <Button
                  onClick={toggleDarkMode}
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                >
                  {isDarkMode ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </Button>
              </div>
            </div>

            {/* Sign Out Button */}
            <Button 
               onClick={() => setLogoutConfirmOpen(true)}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-medium rounded-full"
            >
              Sign Out
            </Button>
          </div>
        )}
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
                onClick={handleSignOutConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav 
        onScheduleClick={userType === 'driver' ? () => navigate('/driver') : undefined} 
      />
    </div>
  );
};

export default Settings;
