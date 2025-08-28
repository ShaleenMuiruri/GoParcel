import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Truck, Calendar, Clock, Phone, Car, PackageOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { rideService, bookingService } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/use-toast";
import { LocationInput } from "@/components/ui/location-input";
import { loadGoogleMapsScript } from "@/lib/google-maps";
import BottomNav from "@/components/BottomNav";


const ClientDashboard = () => {
  const [destination, setDestination] = useState("");
  const navigate = useNavigate();
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const queryClient = useQueryClient();
  const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false);

  const {
    data: availableRides,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["availableRides"],
    queryFn: rideService.getAvailableRides,
  });

  const { data: clientBookings } = useQuery({
    queryKey: ["clientBookings"],
    queryFn: bookingService.getClientBookings,
  });

  const cancelBookingMutation = useMutation({
    mutationFn: (bookingId: number) =>
      bookingService.updateBookingStatus(bookingId, "cancelled"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clientBookings"] });
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel booking. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setBookingToCancel(null);
    },
  });

  const handleCancelBooking = (bookingId: number) => {
    cancelBookingMutation.mutate(bookingId);
  };

  // Add filter functionality
  const filteredRides = availableRides?.filter(
    (ride) =>
      !destination ||
      ride.destination.toLowerCase().includes(destination.toLowerCase()) ||
      ride.currentLocation.toLowerCase().includes(destination.toLowerCase())
  );

  const filteredBookings = clientBookings?.filter(
    (booking) =>
      !destination ||
      booking.ride.destination
        .toLowerCase()
        .includes(destination.toLowerCase()) ||
      booking.ride.currentLocation
        .toLowerCase()
        .includes(destination.toLowerCase())
  );

  const handleRideClick = (rideId: number) => {
    navigate(`/parcel-details/${rideId}`);
  };

  const handleSearch = () => {
    setIsSearching(true);
    // Simulate search delay
    setTimeout(() => {
      setIsSearching(false);
    }, 500);
  };

  useEffect(() => {
    loadGoogleMapsScript()
      .then(() => setIsGoogleMapsLoaded(true))
      .catch(error => {
        console.error('Error loading Google Maps:', error);
        toast({
          title: "Error",
          description: "Failed to load location services. Please try again later.",
          variant: "destructive",
        });
      });
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-16">
      <header className="border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-semibold mb-4 dark:text-white">GoParcel</h1>
          <div className="flex gap-4 mb-4">
            <LocationInput
              placeholder="Enter your destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onLocationSelect={(location) => setDestination(location.description)}
              className="flex-1"
            />
            <Button 
              className="bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full px-6"
              onClick={handleSearch}
              isLoading={isSearching}
            >
              Search
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-2">
        <div className="bg-[#e6ffcc] rounded-2xl shadow-sm p-6 mb-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="max-w-[60%]">
              <h2 className="text-xl font-semibold mb-2">Ready to Move?</h2>
              <p className="text-sm text-gray-700 ">
                Book courier pickups and moves with just a few clicks.
              </p>
            </div>
            <div className="relative w-28 h-28 bounce-slow">
              <div className="absolute inset-0 flex items-center justify-center">
                <PackageOpen className="w-20 h-20 text-[#7FFF00]" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 dark:bg-gray-800">
            <TabsTrigger value="bookings" className="dark:text-white">Active Bookings</TabsTrigger>
            <TabsTrigger value="rides" className="dark:text-white">Available Rides</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            <div className="grid gap-4">
              {filteredBookings?.map((booking) => (
                <div
                  key={booking.ID}
                  className="bg-white rounded-2xl shadow-md p-6 dark:bg-gray-800"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4 text-[#7FFF00]" />
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-300">From</p>
                            <span className="font-medium dark:text-white">
                              {booking.ride.currentLocation}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4 text-[#7FFF00]" />
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-300">To</p>
                            <span className="font-medium dark:text-white">
                              {booking.ride.destination}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold dark:text-white">
                          KES: {booking.ride.price}
                        </div>
                        <div
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            booking.status === "accepted"
                              ? "bg-green-100 text-green-800"
                              : booking.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : booking.status === "cancelled"
                              ? "bg-gray-100 text-gray-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {booking.status.charAt(0).toUpperCase() +
                            booking.status.slice(1)}
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-4 mt-4 dark:border-gray-700">
                      <h4 className="text-sm font-medium mb-2 dark:text-white">
                        Driver Details
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-[#7FFF00]" />
                          <span className="dark:text-white">{booking.ride.driver.PhoneNumber}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Car className="w-4 h-4 text-[#7FFF00]" />
                          <span className="dark:text-white">{booking.ride.driver.CarPlate}</span>
                        </div>
                      </div>
                    </div>
                    {booking.status === "pending" && (
                      <div className="mt-4 pt-4 border-t dark:border-gray-700">
                        <Button
                          variant="destructive"
                          className="w-full"
                          onClick={() => setBookingToCancel(booking.ID)}
                          isLoading={cancelBookingMutation.isPending && cancelBookingMutation.variables === booking.ID}
                        >
                          Cancel Booking
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <AlertDialog
              open={!!bookingToCancel}
              onOpenChange={() => setBookingToCancel(null)}
            >
              <AlertDialogContent className="dark:bg-gray-800 dark:border-gray-600">
                <AlertDialogHeader>
                  <AlertDialogTitle className="dark:text-white">Cancel Booking</AlertDialogTitle>
                  <AlertDialogDescription className="dark:text-gray-300">
                    Are you sure you want to cancel this booking? This action
                    cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>No, keep it</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-500 hover:bg-red-600"
                    onClick={() => bookingToCancel && handleCancelBooking(bookingToCancel)}
                    disabled={cancelBookingMutation.isPending}
                  >
                    {cancelBookingMutation.isPending ? "Cancelling..." : "Yes, cancel it"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </TabsContent>

          <TabsContent value="rides">
            <div className="grid gap-4">
              {isLoading ? (
                <div className="flex justify-center my-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7FFF00]"></div>
                </div>
              ) : error ? (
                <div className="text-center text-red-500 py-4">
                  Error loading rides. Please try again.
                </div>
              ) : filteredRides && filteredRides.length > 0 ? (
                filteredRides.map((ride) => (
                  <div
                    key={ride.ID}
                    className="bg-white rounded-2xl shadow-md p-6 transition-all duration-200 hover:shadow-lg animate-fade-in cursor-pointer dark:bg-gray-800"
                    onClick={() => handleRideClick(ride.ID)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-5 h-5 text-[#7FFF00]" />
                          <span className="font-medium dark:text-white">
                            {ride.destination}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Truck className="w-5 h-5 text-[#7FFF00]" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {ride.truckSize}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-5 h-5 text-[#7FFF00]" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(ride.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold dark:text-white">
                          KES: {ride.price}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 dark:text-white">
                  No rides available at the moment.
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <BottomNav onScheduleClick={undefined} />
    </div>
  );
};

export default ClientDashboard;
