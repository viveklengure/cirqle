export type VendorCategory =
  | "Electrician"
  | "Plumber"
  | "Carpenter"
  | "AC Repair"
  | "Painter"
  | "Landscaper"
  | "Handyman"
  | "Deep Cleaning"
  | "Pest Control"
  | "Furniture Assembly";

export interface Vendor {
  id: string;
  name: string;
  business_name?: string;
  category: VendorCategory;
  city: string;
  locality?: string;
  location_lat: number;
  location_lng: number;
  avg_rating: number;
  hire_count: number;
  phone: string;
  description: string;
  razorpay_account_id?: string | null;
  created_at: string;
}

export interface HireEvent {
  id: string;
  user_id: string;
  vendor_id: string;
  rating: number | null;
  review: string | null;
  created_at: string;
}

export type TrustDegree = 1 | 2 | 3;

export interface VendorWithTrust extends Vendor {
  degree: TrustDegree;
  matched_user_id: string | null;
  hired_at: string | null;
  distance_km: number | null;
}

export interface SessionUser {
  id: string;
  city: string;
  location_lat: number | null;
  location_lng: number | null;
  is_vendor?: boolean;
}

// Client-side only — never sent to server
export interface ContactEntry {
  name: string;
  phoneHash: string;
}

export type JobStatus = "created" | "arrived" | "otp_verified" | "completed" | "rated";
export type PaymentStatus = "unpaid" | "requested" | "paid" | "external";

export interface Job {
  id: string;
  vendor_id: string;
  customer_phone_hash: string;
  customer_user_id: string | null;
  status: JobStatus;
  otp_code: string | null;
  otp_expires_at: string | null;
  vendor_lat: number | null;
  vendor_lng: number | null;
  amount: number | null;
  payment_status: PaymentStatus;
  razorpay_payment_id: string | null;
  rating: number | null;
  review: string | null;
  completed_at: string | null;
  created_at: string;
}
