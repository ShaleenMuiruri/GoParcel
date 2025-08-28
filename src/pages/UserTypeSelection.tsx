import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { Truck, User } from 'lucide-react';
import { userService } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

const UserTypeSelection = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [userType, setUserType] = useState<'client' | 'driver' | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userService.getProfile();
        setName(data.username);
        setUserType(data.userType);
      } catch (error) {
        toast.error('Failed to fetch profile details.');
      }
    };

    fetchProfile();
  }, [toast]);

  const handleNavigate = (type: 'client' | 'driver') => {
    if (userType !== type) {
      toast.error(`You are registered as a ${userType}. Please select the correct user type.`);
      return;
    }
    navigate(`/${type}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#7FFF00]/20 to-white dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold dark:text-white">Welcome, {name}!</h1>
          <p className="text-gray-600 dark:text-gray-300">Please select your user type to continue</p>
        </div>

        <div className="grid gap-4">
          <Button
            onClick={() => handleNavigate('client')}
            className="w-full h-24 bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 text-black dark:text-white border-2 border-[#7FFF00] rounded-2xl flex flex-col items-center justify-center gap-2"
          >
            <User className="w-8 h-8" />
            <span>Continue as Client</span>
          </Button>

          <Button
            onClick={() => handleNavigate('driver')}
            className="w-full h-24 bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 text-black dark:text-white border-2 border-[#7FFF00] rounded-2xl flex flex-col items-center justify-center gap-2"
          >
            <Truck className="w-8 h-8" />
            <span>Continue as Driver</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UserTypeSelection;
