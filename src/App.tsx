import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import DriverDashboard from "./pages/DriverDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import RideDetails from "./pages/RideDetails";
import BookingStatus from "./pages/BookingStatus";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import UserTypeSelection from "./pages/UserTypeSelection";
import { DarkModeProvider } from "./context/DarkModeContext";
import ParcelDetails from "./pages/ParcelDetails";
import ParcelDetailsDriver from "./pages/ParcelDetailsDriver";
import AutoRouter from "./components/AutoRouter";
import Onboarding from "./pages/Onboarding";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <DarkModeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AutoRouter />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/user-type" element={<UserTypeSelection />} />
            <Route path="/driver/*" element={<DriverDashboard />} />
            <Route path="/client/*" element={<ClientDashboard />} />
            <Route path="/ride-details/:rideId" element={<RideDetails />} />
            <Route path="/parcel-details/:rideId" element={<ParcelDetails />} />
            <Route path="/parcel-details-driver/:bookingId" element={<ParcelDetailsDriver />} />
            <Route path="/booking-status/:bookingId" element={<BookingStatus />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </DarkModeProvider>
  </QueryClientProvider>
);

export default App;
