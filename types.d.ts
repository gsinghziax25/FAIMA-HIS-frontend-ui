// types/index.ts
// Shared TypeScript type definitions for the application

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
  status?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ============================================
// Entity Types
// ============================================

export interface Patient {
  id: string;
  patientName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  address?: string;
  gender?: 'male' | 'female' | 'other';
  createdAt: string;
  updatedAt?: string;
  isActive: boolean;
}

export interface Doctor {
  id: string;
  providerName: string;
  specialty?: string;
  email: string;
  phone?: string;
  qualification?: string;
  experience?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Service {
  id: string;
  serviceName: string;
  description?: string;
  price?: number;
  duration?: number; // in minutes
  isActive: boolean;
}

export interface SubService {
  id: string;
  subServiceName: string;
  serviceId: string;
  description?: string;
  price?: number;
  duration?: number;
  isActive: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName?: string;
  providerId: string;
  providerName?: string;
  subServiceId: string;
  serviceName?: string;
  appointmentDate?: string;
  appointmentDateTime?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DoctorAvailability {
  id: string;
  providerId: string;
  subServiceId: string;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday, 6 = Saturday
  startTime: string;
  endTime: string;
  duration: number; // slot duration in minutes
  isActive: boolean;
}

export interface Invoice {
  id: string;
  appointmentId: string;
  patientId: string;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: 'paid' | 'partial' | 'unpaid';
  paymentMethod?: 'cash' | 'card' | 'insurance' | 'online';
  createdAt: string;
  dueDate?: string;
}

// ============================================
// Component Prop Types
// ============================================

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  loading?: boolean;
}

export interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'tel';
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface SelectFieldProps {
  label: string;
  name: string;
  value: string | number;
  options: SelectOption[];
  onChange: (value: string | number) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

// ============================================
// Form Types
// ============================================

export interface PatientFormData {
  patientName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
}

export interface AppointmentFormData {
  patientId: string;
  providerId: string;
  subServiceId: string;
  appointmentDateTime: string;
  notes?: string;
}

export interface DoctorFormData {
  providerName: string;
  specialty: string;
  email: string;
  phone: string;
  qualification?: string;
  experience?: number;
}

// ============================================
// State Types (for Redux/Context)
// ============================================

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'doctor' | 'receptionist';
}

export interface AppState {
  auth: AuthState;
  ui: UIState;
}

export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: string;
}

// ============================================
// Utility Types
// ============================================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type WithTimestamps<T> = T & {
  createdAt: string;
  updatedAt: string;
};

// ============================================
// Query/Filter Types
// ============================================

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface SortParams {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface AppointmentFilters {
  startDate?: string;
  endDate?: string;
  status?: Appointment['status'];
  providerId?: string;
  patientId?: string;
}

export interface DateRange {
  start: Date;
  end: Date;
}