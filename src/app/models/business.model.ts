export interface Business {
  id: number;
  name: string;
  description?: string;
  business_type: string;
  verification_status: string;
  status: string;
  subscription_status: string;
  contact_email: string;
  contact_phone: string;
  website?: string;

  category: BusinessCategory;
  created_at: string;
  updated_at: string;
  verified_at?: string;
  subscription_expires_at?: string;
  job_posting_limit?: number;
}

export interface BusinessCategory {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
}