import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { rideService, bookingService, Ride } from '@/services/api';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Truck, Calendar, User, Phone, Car, Circle, Tag, Clock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import BottomNav from '@/components/BottomNav';

const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString(),
    time: date.toLocaleTimeString([], { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true // This enables AM/PM format
    })
  };
};


const RideDetails = () => {
  const { rideId } = useParams<{ rideId: string }>();
  const navigate = useNavigate();
  const [isBooking, setIsBooking] = useState(false);
  
  const { data: rides, isLoading, error } = useQuery({
    queryKey: ['availableRides'],
    queryFn: rideService.getAvailableRides,
  });

  const ride = rides?.find(r => r.ID === parseInt(rideId || ''));

  const handleBooking = async () => {
    try {
      if (!rideId) {
        toast.error('Invalid ride ID');
        return;
      }
      
      setIsBooking(true);
      const response = await bookingService.createBooking(parseInt(rideId));
      if (!response || !response.ID) {
        throw new Error('Invalid booking response');
      }
      
      toast.success('Ride booked successfully!');
      navigate(`/booking-status/${response.ID}`);
    } catch (error) {
      console.error('Error booking ride:', error);
      toast.error('Failed to book ride. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading ride details...</div>;
  }

  if (error || !ride) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-red-500">Error loading ride details. Please try again.</p>
        <Button 
          className="mt-4 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black"
          onClick={() => navigate('/client')}
        >
          Back to Rides
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-16">
      <header className="border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center">
          <Button 
            variant="ghost" 
            className="mr-2 dark:text-white" 
            onClick={() => navigate('/client')}
            isLoading={false}
          >
            <ArrowLeft className="w-5 h-5" /> 
          </Button>
          <h1 className="text-2xl font-semibold dark:text-white">Ride Details</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-2">
        <div className="bg-[#e6ffcc] rounded-2xl shadow-sm p-6 mb-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="max-w-[60%]">
              <h2 className="text-xl font-semibold mb-2 ">Perfect Match!</h2>
              <p className="text-sm text-gray-700 ">
                This ride matches your needs. Book now to secure your spot.
              </p>
              <Button 
                className="mt-3 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
                onClick={handleBooking}
                isLoading={isBooking}
              >
                Book Now
              </Button>
            </div>
            <div className="relative w-28 h-28 animate-bounce-slow">
              <div className="absolute inset-0 flex items-center justify-center">
                <Car className="w-20 h-20 text-[#7FFF00]" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-3xl mx-auto dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-2xl dark:text-white">Trip Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-medium dark:text-white">Route</h3>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-5 h-5 text-[#7FFF00]" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-300">From</p>
                      <p className="font-medium dark:text-white">{ride.currentLocation}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-5 h-5 text-[#7FFF00]" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-300">To</p>
                      <p className="font-medium dark:text-white">{ride.destination}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium dark:text-white">Ride Details</h3>
                  <div className="flex items-center space-x-2">
                    <Truck className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">{ride.truckSize} truck</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {formatDateTime(ride.date).date}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {formatDateTime(ride.date).time}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Tag className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-lg font-bold dark:text-white">KES: {ride.price}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-medium dark:text-white">Driver Information</h3>
                  <div className="flex items-center space-x-2">
                    <User className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">{ride.driver.Username}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">{ride.driver.PhoneNumber}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium dark:text-white">Vehicle Information</h3>
                  <div className="flex items-center space-x-2">
                    <Car className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">{ride.driver.CarMake}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Circle className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">{ride.driver.CarColor}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Tag className="w-5 h-5 text-[#7FFF00]" />
                    <span className="text-gray-700 dark:text-gray-300">{ride.driver.CarPlate}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium py-3 rounded-full"
              onClick={handleBooking}
              isLoading={isBooking}
            >
              Book Now
            </Button>
          </CardFooter>
        </Card>
      </main>
      <BottomNav onScheduleClick={undefined} />
    </div>
  );
};

export default RideDetails;
