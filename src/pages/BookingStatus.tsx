import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Phone, User, Calendar, DollarSign, Clock, Check, X } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { bookingService } from '@/services/api';
import { toast } from '@/hooks/use-toast';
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

const BookingStatus = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isDriver = user.userType === 'driver';
  const [isNavigating, setIsNavigating] = useState(false);

  const { data: booking, isLoading, error } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: () => {
      if (!bookingId || isNaN(Number(bookingId))) {
        throw new Error('Invalid booking ID');
      }
      return bookingService.getBookingStatus(bookingId);
    },
    enabled: !!bookingId && !isNaN(Number(bookingId)),
    retry: 3,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ status }: { status: 'accepted' | 'rejected' }) =>
      bookingService.updateBookingStatus(Number(bookingId), status),
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Booking status has been updated successfully.",
      });
      navigate(isDriver ? '/driver' : '/client');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update booking status.",
        variant: "destructive",
      });
    },
  });

  const handleNavigateBack = () => {
    setIsNavigating(true);
    navigate(isDriver ? '/driver' : '/client');
  };

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7FFF00]"></div>
    </div>;
  }

  if (error || !booking) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-red-500">Error loading booking details. Please try again.</p>
        <Button 
          className="mt-4 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black"
          onClick={handleNavigateBack}
          isLoading={isNavigating}
        >
          Back to Dashboard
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
            onClick={handleNavigateBack}
            isLoading={isNavigating}
          >
            ←
          </Button>
          <h1 className="text-2xl font-semibold dark:text-white">Booking Details</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-2">
        <div className="bg-[#e6ffcc] rounded-2xl shadow-sm p-6 mb-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="max-w-[60%]">
              <h2 className="text-xl font-semibold mb-2">Booking {booking.status}!</h2>
              <p className="text-sm text-gray-700">
                {booking.status === 'accepted' ? 'Your ride is confirmed.' : 
                 booking.status === 'rejected' ? 'This booking was declined.' : 
                 'Waiting for driver confirmation.'}
              </p>
              <Button 
                className="mt-3 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
                onClick={handleNavigateBack}
                isLoading={isNavigating}
              >
                Back to Dashboard
              </Button>
            </div>
            <div className="relative w-28 h-28 animate-pulse">
              <div className="absolute inset-0 flex items-center justify-center">
                {booking.status === 'accepted' ? (
                  <Check className="w-20 h-20 text-[#7FFF00]" strokeWidth={1.5} />
                ) : booking.status === 'rejected' ? (
                  <X className="w-20 h-20 text-red-500" strokeWidth={1.5} />
                ) : (
                  <Clock className="w-20 h-20 text-[#7FFF00]" strokeWidth={1.5} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-3xl mx-auto dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center justify-between dark:text-white">
              <span>Booking #{bookingId}</span>
              <span className={`px-3 py-1 text-xs font-medium mt-2 rounded-full ${
                booking.status === 'accepted' 
                  ? 'bg-[#7FFF00] text-black' 
                  : booking.status === 'rejected'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {booking.status}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-[#7FFF00]" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-300">From</p>
                    <p className="font-medium dark:text-white">{booking.pickup}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-[#7FFF00]" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-300">To</p>
                    <p className="font-medium dark:text-white">{booking.destination}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-[#7FFF00]" />
                  <span className="dark:text-white">{formatDateTime(booking.date).date}</span>
                  <span className="dark:text-white">{formatDateTime(booking.date).time}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-5 h-5 text-[#7FFF00]" />
                  <span className="font-bold dark:text-white">KES: {booking.price}</span>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t dark:border-gray-700">
                {isDriver ? (
                  <>
                    <h3 className="font-medium dark:text-white">Client Details</h3>
                    <div className="flex items-center space-x-2">
                      <User className="w-5 h-5 text-[#7FFF00]" />
                      <span className="dark:text-white">{booking.clientName}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-5 h-5 text-[#7FFF00]" />
                      <a href={`tel:${booking.clientPhone}`} className="text-[#7FFF00]">
                        {booking.clientPhone}
                      </a>
                    </div>
                  </>
                ) : booking.driver && (
                  <>
                    <h3 className="font-medium dark:text-white">Driver Details</h3>
                    <div className="flex items-center space-x-2">
                      <User className="w-5 h-5 text-[#7FFF00]" />
                      <span className="dark:text-white">{booking.driver.username}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-5 h-5 text-[#7FFF00]" />
                      <a href={`tel:${booking.driver.phoneNumber}`} className="text-[#7FFF00]">
                        {booking.driver.phoneNumber}
                      </a>
                    </div>
                  </>
                )}
              </div>

              {isDriver && booking.status === 'pending' && (
                <div className="flex gap-4 pt-4">
                  <Button
                    className="flex-1 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black"
                    onClick={() => updateStatusMutation.mutate({ status: 'accepted' })}
                    isLoading={updateStatusMutation.isPending && updateStatusMutation.variables?.status === 'accepted'}
                  >
                    Accept
                  </Button>
                  <Button
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                    onClick={() => updateStatusMutation.mutate({ status: 'rejected' })}
                    isLoading={updateStatusMutation.isPending && updateStatusMutation.variables?.status === 'rejected'}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
      <BottomNav onScheduleClick={undefined} />
    </div>
  );
};

export default BookingStatus;
