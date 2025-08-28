import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { parcelService } from "@/services/api";
import { ArrowLeft } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { PhoneInput } from "@/components/ui/phone-input";
import { LocationInput } from "@/components/ui/location-input";
import { loadGoogleMapsScript } from "@/lib/google-maps";

const ParcelDetails = () => {
  const { rideId } = useParams<{ rideId: string }>();
  const navigate = useNavigate();
  const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [parcelImage, setParcelImage] = useState<File | null>(null);
  const [receiverName, setReceiverName] = useState("");
  const [receiverContact, setReceiverContact] = useState("");
  const [receiverEmail, setReceiverEmail] = useState("");
  const [destination, setDestination] = useState("");
  const [parcelDescription, setParcelDescription] = useState("");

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setParcelImage(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!parcelImage || !receiverName || !receiverContact || !destination || !parcelDescription || !receiverEmail) {
      toast({
        title: "Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("rideId", rideId || "");
    formData.append("parcelImage", parcelImage);
    formData.append("receiverName", receiverName);
    formData.append("receiverContact", receiverContact);
    formData.append("receiverEmail", receiverEmail);
    formData.append("destination", destination);
    formData.append("parcelDescription", parcelDescription);

    try {
      const response = await parcelService.createParcel(formData);
      toast({
        title: "Success",
        description: "Parcel details submitted successfully!",
      });
      navigate(`/ride-details/${rideId}`);
    } catch (error) {
      console.error("Error submitting parcel details:", error);
      toast({
        title: "Error",
        description: "Failed to submit parcel details. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          <h1 className="text-2xl font-semibold dark:text-white">Parcel Details</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium dark:text-white mb-2">
              Upload Parcel Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#7FFF00] file:text-black hover:file:bg-[#7FFF00]/90"
            />
            {parcelImage && (
              <div className="mt-4">
                <img
                  src={URL.createObjectURL(parcelImage)}
                  alt="Parcel Preview"
                  className="w-full max-w-sm rounded-lg shadow-md"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium dark:text-white mb-2">
              Parcel Description
            </label>
            <textarea
              value={parcelDescription}
              onChange={(e) => setParcelDescription(e.target.value)}
              placeholder="Describe the parcel and add any additional information"
              className="w-full rounded-xl bg-gray-50 border-gray-200 dark:bg-gray-700 dark:text-white dark:border-gray-600 p-3"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium dark:text-white mb-2">
              Receiver's Name
            </label>
            <Input
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="Enter receiver's name"
              className="rounded-xl bg-gray-50 border-gray-200 dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium dark:text-white mb-2">
              Receiver's Phone Number
            </label>
            <PhoneInput
              value={receiverContact}
              onChange={setReceiverContact}
              placeholder="Enter receiver's contact"
              defaultCountry="KE"
            />
          </div>

          <div>
            <label className="block text-sm font-medium dark:text-white mb-2">
              Receiver's Email
            </label>
            <Input
              type="email"
              value={receiverEmail}
              onChange={(e) => setReceiverEmail(e.target.value)}
              placeholder="Enter receiver's email"
              className="rounded-xl bg-gray-50 border-gray-200 dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium dark:text-white mb-2">
              Final Destination
            </label>
            <LocationInput
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onLocationSelect={(location) => setDestination(location.description)}
              placeholder="Enter final destination"
              className="rounded-xl bg-gray-50 border-gray-200 dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
          </div>

          <Button
            className="w-full bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium py-3 rounded-full"
            onClick={handleSubmit}
            isLoading={isSubmitting}
          >
            Continue
          </Button>
        </div>
      </main>
      <BottomNav onScheduleClick={undefined} />
    </div>
  );
};

export default ParcelDetails;