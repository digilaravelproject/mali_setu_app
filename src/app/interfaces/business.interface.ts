export interface Product {
  id?: number;
  business_id?: number;
  name: string;
  description?: string;
  price: number;
  cost?: number; // Add cost field for API compatibility
  category_id?: number;
  images?: string[];
  image?: string; // Add image field for API compatibility
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Service {
  id?: number;
  business_id?: number;
  name: string;
  description?: string;
  price: number;
  cost?: number; // Add cost field for API compatibility
  duration?: string;
  category_id?: number;
  images?: string[];
  image?: string; // Add image field for API compatibility
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BusinessDetails {
  id: number;
  business_name: string;
  business_type: string;
  description: string;
  contact_phone: string;
  contact_email: string;
  website: string;
  address: string;
  category: string;
  subcategory: string;
  verification_status: string;
  gst_number?: string;
  fssai_number?: string;
  images: string[];
  amenities: string[];
  opening_hours: OpeningHour[];
  products?: Product[];
  services?: Service[];
}

export interface OpeningHour {
  day: string;
  open_time: string;
  close_time: string;
  is_closed: boolean;
}