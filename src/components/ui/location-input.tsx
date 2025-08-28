import React, { useEffect, useRef, useState } from 'react';
import { Input } from './input';
import { cn } from '@/lib/utils';

// Add type definition for the Google Maps window object
declare global {
  interface Window {
    google: typeof google;
  }
}

interface LocationInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onLocationSelect?: (location: { description: string; place_id: string }) => void;
  className?: string;
}

const LocationInput = React.forwardRef<HTMLInputElement, LocationInputProps>(
  ({ className, onLocationSelect, value, onChange, ...props }, ref) => {
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [inputValue, setInputValue] = useState(value || '');
    const [selected, setSelected] = useState(false);

    useEffect(() => {
      const initializeAutocomplete = () => {
        if (!window.google?.maps?.places) {
          console.error('Google Maps Places API not loaded');
          return;
        }
        if (!inputRef.current) {
          console.error('Input reference not available');
          return;
        }

        console.log('Initializing Google Places Autocomplete');

        try {
          // Initialize Google Places Autocomplete
          autocompleteRef.current = new window.google.maps.places.Autocomplete(
            inputRef.current,
            {
              types: ['geocode'],
              componentRestrictions: { country: 'KE' }, // Restrict to Kenya
              fields: ['formatted_address', 'place_id', 'geometry'],
            }
          );

          console.log('Autocomplete initialized successfully');

          // Add place_changed event listener
          autocompleteRef.current.addListener('place_changed', () => {
            console.log('Place selection changed');
            const place = autocompleteRef.current?.getPlace();
            if (place) {
              console.log('Selected place:', place);
              const location = {
                description: place.formatted_address || '',
                place_id: place.place_id || '',
              };
              
              // Set internal state first
              setInputValue(location.description);
              setSelected(true);
              
              // First notify via onLocationSelect callback
              if (onLocationSelect) {
                onLocationSelect(location);
              }
              
              // Then trigger onChange event with the new value for form integration
              if (onChange) {
                const event = {
                  target: { value: location.description }
                } as React.ChangeEvent<HTMLInputElement>;
                onChange(event);
              }
              
              // Force update input value directly to ensure it displays correctly
              if (inputRef.current) {
                inputRef.current.value = location.description;
              }
            }
          });
        } catch (error) {
          console.error('Error initializing Places Autocomplete:', error);
        }
      };

      // Initialize autocomplete when Google Maps is loaded
      if (window.google?.maps?.places) {
        console.log('Google Maps Places API is available');
        initializeAutocomplete();
      } else {
        console.log('Waiting for Google Maps Places API to load');
      }

      return () => {
        // Cleanup
        if (autocompleteRef.current) {
          console.log('Cleaning up Places Autocomplete');
          google.maps.event.clearInstanceListeners(autocompleteRef.current);
        }
      };
    }, [onLocationSelect, onChange]);

    // Update internal state when value prop changes
    useEffect(() => {
      if (!selected || value !== inputValue) {
        console.log('Value prop changed:', value);
        setInputValue(value as string || '');
        // Also update the input element directly
        if (inputRef.current) {
          inputRef.current.value = value as string || '';
        }
      }
    }, [value, inputValue, selected]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      console.log('Input value changed:', newValue);
      setInputValue(newValue);
      setSelected(false); // Reset selected state when user types
      if (onChange) {
        onChange(e);
      }
    };

    return (
      <Input
        ref={(node) => {
          inputRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        value={inputValue}
        onChange={handleInputChange}
        className={cn(
          "flex-1 rounded-xl bg-gray-50 border-gray-200 dark:bg-gray-700 dark:text-white dark:border-gray-600",
          className
        )}
        {...props}
      />
    );
  }
);

LocationInput.displayName = 'LocationInput';

export { LocationInput }; 