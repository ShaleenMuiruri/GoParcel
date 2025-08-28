import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { bookingService, ParcelDetails } from "@/services/api"; // Import the interface
import { ArrowLeft } from "lucide-react";
import BottomNav from "@/components/BottomNav";


const ParcelDetailsDriver = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);
  const [isUpdating, setIsUpdating] = useState<"accepted" | "rejected" | null>(null);

  const [parcelDetails, setParcelDetails] = useState<ParcelDetails | null>(null); // Use the interface
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchParcelDetails = async () => {
      try {
        const response = await bookingService.getParcelDetails(Number(bookingId));
        setParcelDetails(response);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching parcel details:", error);
        toast.error("Failed to load parcel details.");
        setIsLoading(false);
      }
    };

    fetchParcelDetails();
  }, [bookingId]);

  const handleNavigateBack = () => {
    setIsNavigating(true);
    navigate("/driver");
  };

  const handleStatusUpdate = async (status: "accepted" | "rejected") => {
    try {
      setIsUpdating(status);
      await bookingService.updateBookingStatus(Number(bookingId), status);
      toast.success(`Booking ${status} successfully.`);
      navigate("/driver");
    } catch (error) {
      console.error(`Error updating booking status:`, error);
      toast.error(`Failed to ${status} the booking.`);
      setIsUpdating(null);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading parcel details...</div>;
  }

  if (!parcelDetails) {
    return (
      <div className="text-center py-8 text-red-500">
        Failed to load parcel details. Please try again.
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
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-semibold dark:text-white">Parcel Details</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
        <div>
  <h2 className="text-lg font-medium dark:text-white mb-2">Parcel Image</h2>
  <img
    src={'/assets/placeholder-carton.jpg'}
    alt="Parcel"
    className="w-full max-w-sm rounded-lg shadow-md"
  />
</div>

          <div>
            <h2 className="text-lg font-medium dark:text-white mb-2">Parcel Description</h2>
            <p className="text-gray-700 dark:text-gray-300">{parcelDetails.parcelDescription}</p>
          </div>

          <div>
            <h2 className="text-lg font-medium dark:text-white mb-2">Receiver's Name</h2>
            <p className="text-gray-700 dark:text-gray-300">{parcelDetails.receiverName}</p>
          </div>

          <div>
            <h2 className="text-lg font-medium dark:text-white mb-2">Receiver's Contact</h2>
            <p className="text-gray-700 dark:text-gray-300">{parcelDetails.receiverContact}</p>
          </div>

          <div>
            <h2 className="text-lg font-medium dark:text-white mb-2">Final Destination</h2>
            <p className="text-gray-700 dark:text-gray-300">{parcelDetails.destination}</p>
          </div>

          <div className="flex gap-4 mt-6">
            <Button
              onClick={() => handleStatusUpdate("accepted")}
              className="flex-1 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black"
              isLoading={isUpdating === "accepted"}
              disabled={isUpdating !== null}
            >
              Accept
            </Button>
            <Button
              onClick={() => handleStatusUpdate("rejected")}
              variant="destructive"
              className="flex-1"
              isLoading={isUpdating === "rejected"}
              disabled={isUpdating !== null}
            >
              Reject
            </Button>
          </div>
        </div>
      </main>
      <BottomNav onScheduleClick={undefined} />
    </div>
  );
};

export default ParcelDetailsDriver;