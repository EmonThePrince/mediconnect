export interface ICUStatus {
  available: number;
  occupied: number;
  total: number;
  status: 'available' | 'limited' | 'full';
}

export interface DoctorAvailability {
  morning?: string;
  evening?: string;
  [key: string]: string | undefined;
}

export interface AppointmentBooking {
  doctorId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  patientPhone: string;
  appointmentDate: string;
  session: 'Morning' | 'Evening';
}

export interface QueueStatus {
  currentSerial: number;
  patientsInQueue: number;
  estimatedWait: string;
}
