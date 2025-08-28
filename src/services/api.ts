import axios from 'axios';

const API_URL = 'http://34.28.181.36:8080/api';

// const API_URL ='http://localhost:8080/api/';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  username: string;
  phone: string;
  userType: 'client' | 'driver';
}

export interface ForgotPasswordInput {
  email: string;
}

export interface VerifyOtpInput {
  email: string;
  otp: string;
}

export interface ResetPasswordInput {
  email: string;
  otp: string;
  newPassword: string;
}

export interface Driver {
  ID: number;
  Username: string;
  PhoneNumber: string;
  CarPlate: string;
  CarMake: string;
  CarColor: string;
}

export interface Ride {
  ID: number;
  currentLocation: string;
  destination: string;
  truckSize: string;
  price: number;
  date: string;
  status: string;
  driver: Driver;
}

export interface CreateRideInput {
  currentLocation: string;
  destination: string;
  truckSize: string;
  price: number;
  date: string;
}

export interface Booking {
  id: number;
  clientId: number;
  rideId: number;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  ride: Ride;
}

export interface BookingDetails {
  id: number;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  clientName: string;
  clientPhone: string;
  pickup: string;
  destination: string;
  date: string;
  price: number;
  driver?: {
    username: string;
    phoneNumber: string;
    carPlate: string;
    carMake: string;
    carColor: string;
  };
}

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  phoneNumber: string;
  userType: 'client' | 'driver';
  carColor?: string;
  carMake?: string;
  carPlate?: string;
}

export interface UpdateProfileInput {
  username: string;
  phoneNumber: string;
  carColor?: string;
  carMake?: string;
  carPlate?: string;
}

export interface ParcelDetails {
  parcelImage: string; 
  parcelDescription: string;
  receiverName: string;
  receiverContact: string;
  destination: string;
}

export interface BookingResponse {
  ID: number;
  clientId: number;
  rideId: number;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: null;
  client: string;
  ride: string;
}

export const authService = {
  login: async (data: LoginInput) => {
    const response = await api.post('/auth/login', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  register: async (data: RegisterInput) => {
    const response = await api.post('/auth/register', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  forgotPassword: async (email: string) => {
    return api.post('/auth/forgot-password', { email }).then(res => res.data);
  },

  verifyOtp: async (email: string, otp: string) => {
    return api.post('/auth/verify-otp', { email, otp }).then(res => res.data);
  },

  resetPassword: async (email: string, password: string, otp: string) => {
    return api.post('/auth/reset-password', { 
      email, 
      otp,
      newPassword: password 
    }).then(res => res.data);
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export const rideService = {
  getAvailableRides: () => api.get('/rides/all').then(res => res.data),

  getDriverRides: () => api.get('/rides/driver').then(res => res.data),
  
  createRide: (data: CreateRideInput) => 
    api.post('/rides', data).then(res => res.data),
};

export const bookingService = {
  createBooking: (rideId: number): Promise<BookingResponse> => 
    api.post('/bookings', { rideId }).then(res => res.data),
    
  getBookingStatus: (bookingId: number | string): Promise<BookingDetails> => {
    // Ensure bookingId is a valid number
    const id = Number(bookingId);
    if (isNaN(id)) {
      return Promise.reject(new Error('Invalid booking ID'));
    }
    return api.get(`/bookings/${id}/status`).then(res => res.data);
  },

  getClientBookings: () => 
    api.get('/bookings/client').then(res => res.data),

  getDriverBookings: () => 
    api.get('/bookings/driver').then(res => res.data),

  updateBookingStatus: (bookingId: number, status: 'accepted' | 'rejected' | 'cancelled') =>
    api.patch(`/bookings/${bookingId}/status`, { status }).then(res => res.data),

  getParcelDetails: (bookingId: number): Promise<ParcelDetails> =>
    api.get(`/bookings/${bookingId}/parcel-details`).then((res) => res.data),
};

export const userService = {
  getProfile: (): Promise<UserProfile> => 
    api.get('/users/profile').then(res => res.data),
  
  updateProfile: (data: UpdateProfileInput): Promise<UserProfile> => 
    api.put('/users/profile', data).then(res => res.data),
};

export const parcelService = {
  createParcel: (data: FormData) =>
    api.post('/parcels', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then((res) => res.data),
};

export default api;
