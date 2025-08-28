import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  Truck,
  Calendar,
  Clock,
  Phone,
  User,
  Plus,
  PackageOpen,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import { rideService, bookingService } from "@/services/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { CreateRideInput } from "@/services/api";
import { LocationInput } from "@/components/ui/location-input";
import { loadGoogleMapsScript } from "@/lib/google-maps";


const formatDateToRFC3339 = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toISOString(); // This will format to RFC3339
};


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

const DriverDashboard = () => {
  const [destination, setDestination] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<CreateRideInput>({
    defaultValues: {
      currentLocation: "",
      destination: "",
      truckSize: "",
      price: 0,
      date: new Date().toISOString().slice(0, 16), // Set current date/time as default
    },
  });

  // Track loading states separately
  const [isCreatingRide, setIsCreatingRide] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const { data: driverRides } = useQuery({
    queryKey: ["driverRides"],
    queryFn: rideService.getDriverRides,
  });

  const { data: driverBookings } = useQuery({
    queryKey: ["driverBookings"],
    queryFn: bookingService.getDriverBookings,
  });

  const filteredRides = driverRides?.filter(
    (ride) =>
      !destination ||
      ride.destination.toLowerCase().includes(destination.toLowerCase()) ||
      ride.currentLocation.toLowerCase().includes(destination.toLowerCase())
  );

  const filteredBookings = driverBookings?.filter(
    (booking) =>
      !destination ||
      booking.ride.destination
        .toLowerCase()
        .includes(destination.toLowerCase()) ||
      booking.ride.currentLocation
        .toLowerCase()
        .includes(destination.toLowerCase())
  );

  const statusUpdateMutation = useMutation({
    mutationFn: ({ bookingId, status }: { bookingId: number; status: "accepted" | "rejected" }) =>
      bookingService.updateBookingStatus(bookingId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driverBookings"] });
      setIsAccepting(false);
      setIsRejecting(false);
      toast({
        title: "Status Updated",
        description: "Booking status updated successfully.",
      });
    },
    onError: (error) => {
      console.error('Error updating status:', error);
      setIsAccepting(false);
      setIsRejecting(false);
      toast({
        title: "Error",
        description: "Failed to update booking status.",
        variant: "destructive",
      });
    }
  });

  const handleStatusUpdate = (bookingId: number, status: "accepted" | "rejected") => {
    if (!bookingId) {
      toast({
        title: "Error",
        description: "Invalid booking ID",
        variant: "destructive",
      });
      return;
    }
    
    if (status === "accepted") {
      setIsAccepting(true);
    } else {
      setIsRejecting(true);
    }
    
    statusUpdateMutation.mutate({ bookingId, status });
  };

  // Add mutation
  const createRideMutation = useMutation({
    mutationFn: (data: CreateRideInput) => rideService.createRide(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driverRides"] });
      setIsCreatingRide(false);
      toast({
        title: "Success",
        description: "Ride scheduled successfully",
      });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      setIsCreatingRide(false);
      toast({
        title: "Error",
        description: "Failed to schedule ride",
        variant: "destructive",
      });
    },
  });

  const handleScheduleRide = async (data: CreateRideInput) => {
    setIsCreatingRide(true);
    const formattedData = {
      ...data,
      price: Number(data.price), // Ensure price is a number
      date: formatDateToRFC3339(data.date), // Format date properly
    };
    createRideMutation.mutate(formattedData);
  };

  const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false);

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
          <h1 className="text-2xl font-semibold mb-4 dark:text-white">GoParcel Driver</h1>
          <div className="flex gap-4 mb-4">
            <LocationInput
              placeholder="Enter destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onLocationSelect={(location) => setDestination(location.description)}
              className="flex-1"
            />
            <Button className="bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full px-6">
              Filter
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-2">
        <div className="bg-[#e6ffcc] rounded-2xl shadow-sm p-6 mb-2 relative overflow-hidden ">
          <div className="flex items-center justify-between">
            <div className="max-w-[60%]">
              <h2 className="text-xl font-semibold mb-2 ">Looking for Clients?</h2>
              <p className="text-sm text-gray-700 ">
                Schedule trips and receive booking requests instantly.
              </p>
              <Button 
                className="mt-3 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full"
                onClick={() => setIsDialogOpen(true)}
                isLoading={false}
              >
                Schedule Now
              </Button>
            </div>
            <div className="relative w-28 h-28 animate-spin-slow">
              <div className="absolute inset-0 flex items-center justify-center">
                <Truck className="w-20 h-20 text-[#7FFF00]" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          {/* <h2 className="text-xl font-semibold">Dashboard</h2> */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              {/* <Button className="bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black">
                <Plus className="w-4 h-4 mr-2" />
                Schedule Trip
              </Button> */}
            </DialogTrigger>
            <DialogContent className="dark:bg-gray-800  dark:border-gray-600">
              <DialogHeader>
                <DialogTitle className="dark:text-gray-200">Schedule New Trip</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleScheduleRide)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="currentLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-200">Starting Point</FormLabel>
                        <FormControl>
                          <LocationInput
                            placeholder="Enter starting point"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            onLocationSelect={(location) => {
                              form.setValue("currentLocation", location.description);
                            }}
                            className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="destination"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-200">Destination</FormLabel>
                        <FormControl>
                          <LocationInput
                            placeholder="Enter destination"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            onLocationSelect={(location) => {
                              console.log("Destination selected:", location);
                              field.onChange(location.description);
                            }}
                            className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="truckSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-200">Available space</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter available space i.e 3tons,kgs,volume"
                            {...field}
                            className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-200">Price</FormLabel>
                        <FormControl>
                          <div className="flex items-center border border-gray-300 rounded-lg px-3 dark:border-gray-600">
                            <span className="text-gray-500 mr-2 dark:text-gray-300">KES</span>
                            <Input
                              type="number"
                              placeholder="Enter price"
                              className="border-0 focus:ring-0 w-full dark:bg-gray-700 dark:text-white"
                              {...field}
                            />
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-gray-200">Date</FormLabel>
                        <FormControl>
                          <Input
                            type="datetime-local"
                            {...field}
                            min={new Date().toISOString().slice(0, 16)}
                            step="1" // Add seconds to the input
                            className="touch-manipulation dark:bg-gray-700 dark:text-white dark:border-gray-600"
                            onChange={(e) => {
                              const date = new Date(e.target.value);
                              // Ensure the date is valid before setting it
                              if (!isNaN(date.getTime())) {
                                field.onChange(e.target.value);
                              }
                            }}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black"
                    disabled={isCreatingRide}
                  >
                    {isCreatingRide ? 'Scheduling...' : 'Schedule'}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 dark:bg-gray-800">
            <TabsTrigger value="bookings" className="dark:text-white">Pending Bookings</TabsTrigger>
            <TabsTrigger value="rides" className="dark:text-white">Your Trips</TabsTrigger>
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
                        <div className="flex items-center space-x-2 dark:text-white">
                          <MapPin className="w-4 h-4 text-[#7FFF00]" />
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-300">From</p>
                            <span className="font-medium dark:text-white">
                              {booking.ride.currentLocation}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 dark:text-white">
                          <MapPin className="w-4 h-4 text-[#7FFF00]" />
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-300">To</p>
                            <span className="font-medium dark:text-white">
                              {booking.ride.destination}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between dark:text-white">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-[#7FFF00]" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {formatDateTime(booking.ride.date).date}
                            </span>
                          </div>
                          
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold dark:text-white">
                          KES: {booking.ride.price}
                        </div>
                          <div className={`px-3 py-1 text-xs font-medium rounded-full ${
                            booking.status === "accepted" 
                              ? "bg-green-100 text-green-800"
                              : booking.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </div>
                          <div className="flex items-center space-x-2 mt-2 dark:text-white">
                            <Clock className="w-4 h-4 text-[#7FFF00]" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {formatDateTime(booking.ride.date).time}
                            </span>
                          </div>
                      </div>
                    </div>

                    <div className="border-t pt-4 mt-4 dark:border-gray-700">
                      <h4 className="text-sm font-medium mb-2 dark:text-white">
                        Client Details
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center space-x-2 dark:text-white">
                          <User className="w-4 h-4 text-[#7FFF00]" />
                          <span className="text-sm dark:text-white">
                            {booking.client?.username || "N/A"}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 dark:text-white">
                          <Phone className="w-4 h-4 text-[#7FFF00]" />
                          <span className="dark:text-white">{booking.client?.phoneNumber}</span>
                        </div>
                      </div>
                    </div>

                    {booking.status === "pending" && (
                      <div className="flex gap-2 mt-4">
                        <Button
                          onClick={() => navigate(`/parcel-details-driver/${booking.id}`)}
                          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                        >
                          View Parcel
                        </Button>
                        <Button
                          onClick={() => handleStatusUpdate(booking.id, "accepted")}
                          className="flex-1 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black"
                          disabled={isAccepting}
                        >
                          {isAccepting ? 'Accepting...' : 'Accept'}
                        </Button>
                        <Button
                          onClick={() => handleStatusUpdate(booking.id, "rejected")}
                          variant="destructive"
                          className="flex-1"
                          disabled={isRejecting}
                        >
                          {isRejecting ? 'Rejecting...' : 'Reject'}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="rides">
            <div className="grid gap-4">
              {filteredRides?.map((ride) => (
                <div
                  key={ride.ID}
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
                              {ride.currentLocation}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4 text-[#7FFF00]" />
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-300">To</p>
                            <span className="font-medium dark:text-white">
                              {ride.destination}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Truck className="w-4 h-4 text-[#7FFF00]" />
                          <span className="text-sm dark:text-white">{ride.truckSize}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-[#7FFF00]" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(ride.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                      <div className="text-lg font-semibold dark:text-white">
                        KES: {ride.price}
                      </div>
                      <div className={`px-3 py-1 text-xs font-medium mt-2 rounded-full ${
                            ride.status === "booked" 
                              ? "bg-green-100 text-green-800"
                              : ride.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : ride.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-blue-100 text-blue-800"
                          }`}>
                            {ride.status.charAt(0).toUpperCase() + ride.status.slice(1)}
                          </div>
                          </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <BottomNav onScheduleClick={() => setIsDialogOpen(true)} />
    </div>
  );
};

export default DriverDashboard;
