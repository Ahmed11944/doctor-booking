export interface TranslationKeys {
  nav_home: string;
  nav_about: string;
  nav_services: string;
  nav_contact: string;
  nav_booking: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta: string;
  hero_secondary: string;
  about_title: string;
  about_desc: string;
  specialties_title: string;
  why_choose_title: string;
  services_title: string;
  testimonials_title: string;
  stats_title: string;
  faq_title: string;
  booking_title: string;
  contact_title: string;
}

export type Lang = 'ar' | 'en';
export type Direction = 'rtl' | 'ltr';
export type Role = 'admin' | 'staff' | 'patient';
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'rejected';
export type ServiceCategory = 'back_pain' | 'neck_pain' | 'sports_injury' | 'disc_problem' | 'sciatica' | 'post_surgery' | 'stroke' | 'pediatric' | 'manual_therapy' | 'sports_rehab';

export interface Translation {
  [key: string]: string;
}

export interface LanguageStrings {
  ar: Translation;
  en: Translation;
}

export interface Doctor {
  id: string;
  name_ar: string;
  name_en: string;
  bio_ar: string;
  bio_en: string;
  qualifications_ar: string;
  qualifications_en: string;
  experience_years: number;
  photo_url: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface Service {
  id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  icon: string;
  image_url: string;
  price: number;
  duration_minutes: number;
  category: ServiceCategory;
  is_visible: boolean;
  display_order: number;
  created_at: string;
}

export interface Appointment {
  id: string;
  patient_name_ar: string;
  patient_name_en: string;
  phone: string;
  email?: string;
  notes_ar?: string;
  notes_en?: string;
  service_id: string;
  doctor_id?: string;
  date: string;
  time_slot: string;
  status: AppointmentStatus;
  reference_number: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  patient_name_ar: string;
  patient_name_en: string;
  content_ar: string;
  content_en: string;
  rating: number;
  service_id?: string;
  is_approved: boolean;
  display_order: number;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title_ar: string;
  title_en: string;
  caption_ar: string;
  caption_en: string;
  image_url: string;
  category: string;
  is_visible: boolean;
  display_order: number;
  created_at: string;
}

export interface FAQ {
  id: string;
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
  display_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface WebsiteSetting {
  key: string;
  value_ar: string;
  value_en: string;
  updated_at: string;
}

export interface ScheduleRule {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  break_start?: string;
  break_end?: string;
  max_appointments_per_slot: number;
  is_active: boolean;
  created_at: string;
}

export interface BlockedDate {
  id: string;
  date: string;
  reason_ar: string;
  reason_en: string;
  created_at: string;
}

export interface Staff {
  id: string;
  user_id: string;
  full_name_ar: string;
  full_name_en: string;
  role: 'admin' | 'staff';
  phone: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string;
  actor_name: string;
  action: string;
  target_type: string;
  target_id?: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface TimeSlot {
  time: string;
  is_available: boolean;
  booked_count: number;
}
