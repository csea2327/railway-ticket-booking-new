export interface User {
  user_id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Train {
  train_id: number;
  train_number: string;
  train_name: string;
  source: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  total_seats: number;
  available_seats: number;
}

export interface Passenger {
  passenger_id?: number;
  passenger_name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Booking {
  booking_id: number;
  ticket_id: string;
  booking_date: string;
  booking_status: 'BOOKED' | 'CANCELLED';
  user_id: number;
  booked_by: string;
  train_id: number;
  train_number: string;
  train_name: string;
  source: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  passenger_name: string;
  age: number;
  gender: string;
}
