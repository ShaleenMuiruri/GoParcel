let isLoaded = false;
let isLoading = false;
let callbacks: (() => void)[] = [];

export const isGoogleMapsLoaded = () => isLoaded;

export const loadGoogleMapsScript = (): Promise<void> => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  
  console.log('Attempting to load Google Maps with API key:', apiKey ? 'Key exists' : 'No key found');
  
  if (!apiKey) {
    console.error('Google Maps API key not found. Make sure you have a .env file with VITE_GOOGLE_MAPS_API_KEY');
    return Promise.reject(new Error('Google Maps API key not found in environment variables'));
  }

  return new Promise((resolve, reject) => {
    // If already loaded, resolve immediately
    if (isLoaded) {
      console.log('Google Maps already loaded');
      resolve();
      return;
    }

    // Add to callbacks if currently loading
    if (isLoading) {
      console.log('Google Maps is currently loading');
      callbacks.push(resolve);
      return;
    }

    isLoading = true;
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    
    console.log('Adding Google Maps script to document');
    
    script.onload = () => {
      console.log('Google Maps script loaded successfully');
      isLoaded = true;
      isLoading = false;
      callbacks.forEach(cb => cb());
      callbacks = [];
      resolve();
    };

    script.onerror = (error) => {
      console.error('Failed to load Google Maps script:', error);
      isLoading = false;
      callbacks.forEach(cb => cb());
      callbacks = [];
      reject(new Error('Failed to load Google Maps script'));
    };

    document.head.appendChild(script);
  });
}; 