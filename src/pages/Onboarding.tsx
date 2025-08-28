import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { storage } from '@/services/storage';

const OnboardingStep = ({ 
  title, 
  description, 
  image 
}: { 
  title: string; 
  description: string; 
  image: string;
}) => (
  <div className="flex flex-col items-center justify-center px-8 space-y-8 text-center h-full">
    <img 
      src={image} 
      alt="GoParcel Logo" 
      className="w-32 h-32 object-contain"
    />
    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
    <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">{description}</p>
  </div>
);

const Onboarding = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  const steps = [
    {
      title: "Deliver Smarter. Drive Freely.",
      description: "With GoParcel, experience a new way of delivery that puts you in control.",
      image: "/assets/logo-bg.png"
    },
    {
      title: "Your Parcel, Your Schedule",
      description: "GoParcel Has You Covered. Where flexibility meets reliability.",
      image: "/assets/logo-bg.png"
    },
    {
      title: "Join the Movement",
      description: "Drive smarter. Deliver better. Be part of the future of delivery.",
      image: "/assets/logo-bg.png"
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Mark onboarding as completed
      storage.setItem('onboardingCompleted', true);
      navigate('/auth');
    }
  };

  const handleSkip = () => {
    storage.setItem('onboardingCompleted', true);
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#7FFF00]/20 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between h-screen">
          <div className="w-full flex-1 flex flex-col">
            {/* Slider */}
            <div className="relative flex-1 overflow-hidden mt-8">
              <div 
                className="flex h-full transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${currentStep * 100}%)` }}
              >
                {steps.map((step, index) => (
                  <div 
                    key={index} 
                    className="flex-shrink-0 w-full h-full flex items-center justify-center"
                  >
                    <OnboardingStep {...step} />
                  </div>
                ))}
              </div>
            </div>

            {/* Progress Dots */}
            <div className="flex justify-center space-x-2 mt-4 mb-4">
              {steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentStep(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-500 ${
                    currentStep === index 
                      ? 'bg-[#7FFF00] w-6' 
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                />
              ))}
            </div>

            {/* Bottom Buttons */}
            <div className="w-full px-4 mb-16">
              <div className="flex gap-4">
                <Button 
                  variant="outline"
                  onClick={handleSkip}
                  className="w-1/3 py-6 rounded-full border-[#7FFF00] text-[#7FFF00] hover:bg-[#7FFF00]/10"
                >
                  Skip
                </Button>
                <Button 
                  onClick={handleNext}
                  className="w-2/3 bg-[#7FFF00] hover:bg-[#7FFF00]/90 text-black font-medium rounded-full py-6"
                >
                  {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding; 