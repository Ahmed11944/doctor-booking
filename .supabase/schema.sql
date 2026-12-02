-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================
-- ADMINS TABLE
-- ==============================
CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name_ar TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'staff')),
  phone TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  failed_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- DOCTORS TABLE
-- ==============================
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  bio_ar TEXT,
  bio_en TEXT,
  qualifications_ar TEXT,
  qualifications_en TEXT,
  experience_years INTEGER DEFAULT 0,
  photo_url TEXT,
  specialty_ar TEXT,
  specialty_en TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- SERVICES TABLE
-- ==============================
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ar TEXT,
  description_en TEXT,
  icon TEXT DEFAULT 'activity',
  image_url TEXT,
  price NUMERIC(10, 2) DEFAULT 0,
  duration_minutes INTEGER DEFAULT 30,
  category TEXT NOT NULL DEFAULT 'general',
  is_visible BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- SCHEDULE RULES TABLE
-- ==============================
CREATE TABLE schedule_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  break_start TEXT,
  break_end TEXT,
  max_appointments_per_slot INTEGER DEFAULT 5,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- UNAVAILABLE DATES TABLE
-- ==============================
CREATE TABLE unavailable_dates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL,
  reason_ar TEXT,
  reason_en TEXT,
  created_by UUID REFERENCES admins(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(date)
);

-- ==============================
-- APPOINTMENTS TABLE
-- ==============================
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference_number TEXT UNIQUE NOT NULL,
  patient_name_ar TEXT NOT NULL,
  patient_name_en TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  notes_ar TEXT,
  notes_en TEXT,
  service_id UUID REFERENCES services(id),
  doctor_id UUID REFERENCES doctors(id),
  date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'rejected')),
  created_by UUID REFERENCES admins(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- TESTIMONIALS TABLE
-- ==============================
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_name_ar TEXT NOT NULL,
  patient_name_en TEXT NOT NULL,
  content_ar TEXT NOT NULL,
  content_en TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  service_id UUID REFERENCES services(id),
  is_approved BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- GALLERY TABLE
-- ==============================
CREATE TABLE gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_ar TEXT,
  title_en TEXT,
  caption_ar TEXT,
  caption_en TEXT,
  image_url TEXT NOT NULL,
  category TEXT DEFAULT 'clinic',
  is_visible BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- FAQ TABLE
-- ==============================
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_ar TEXT NOT NULL,
  question_en TEXT NOT NULL,
  answer_ar TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- WEBSITE SETTINGS TABLE
-- ==============================
CREATE TABLE website_settings (
  key TEXT PRIMARY KEY,
  value_ar TEXT,
  value_en TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- NOTIFICATIONS TABLE
-- ==============================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID REFERENCES admins(id),
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  message_ar TEXT NOT NULL,
  message_en TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  is_read BOOLEAN DEFAULT false,
  related_type TEXT,
  related_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- ACTIVITY LOGS TABLE
-- ==============================
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES admins(id),
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  details JSONB DEFAULT '{}',
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- INDEXES
-- ==============================
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_date ON appointments(date);
CREATE INDEX idx_appointments_service ON appointments(service_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_reference ON appointments(reference_number);
CREATE INDEX idx_schedule_doctor ON schedule_rules(doctor_id);
CREATE INDEX idx_testimonials_approved ON testimonials(is_approved);
CREATE INDEX idx_gallery_category ON gallery(category);
CREATE INDEX idx_notifications_admin ON notifications(admin_id, is_read);
CREATE INDEX idx_activity_logs_actor ON activity_logs(actor_id);

-- ==============================
-- ROW LEVEL SECURITY (DISABLED FOR SUPABASE RLS)
-- We'll handle auth via admin tokens instead of Supabase Auth RLS
-- But here are policies for good measure
-- ==============================
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE unavailable_dates ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- ALLOW READ OF PUBLIC CONTENT WITHOUT AUTH
-- =====================================================
CREATE POLICY "Allow public read for services" ON services FOR SELECT USING (true);
CREATE POLICY "Allow public read for doctors" ON doctors FOR SELECT USING (true);
CREATE POLICY "Allow public read for testimonials" ON testimonials FOR SELECT USING (is_approved = true);
CREATE POLICY "Allow public read for gallery" ON gallery FOR SELECT USING (is_visible = true);
CREATE POLICY "Allow public read for faqs" ON faqs FOR SELECT USING (is_visible = true);
CREATE POLICY "Allow public read for settings" ON website_settings FOR SELECT USING (true);
CREATE POLICY "Allow public read for unavailable dates" ON unavailable_dates FOR SELECT USING (true);

-- =====================================================
-- ADMIN-ONLY POLICIES (checked via auth header in API)
-- =====================================================
CREATE POLICY "Admin full access appointments" ON appointments FOR ALL USING (true);
CREATE POLICY "Admin full access services" ON services FOR ALL USING (true);
CREATE POLICY "Admin full access doctors" ON doctors FOR ALL USING (true);
CREATE POLICY "Admin full access testimonials" ON testimonials FOR ALL USING (true);
CREATE POLICY "Admin full access gallery" ON gallery FOR ALL USING (true);
CREATE POLICY "Admin full access faqs" ON faqs FOR ALL USING (true);
CREATE POLICY "Admin full access settings" ON website_settings FOR ALL USING (true);
CREATE POLICY "Admin full access notifications" ON notifications FOR ALL USING (true);
CREATE POLICY "Admin full access activity logs" ON activity_logs FOR ALL USING (true);
CREATE POLICY "Admin full access schedule rules" ON schedule_rules FOR ALL USING (true);
CREATE POLICY "Admin full access unavailable dates" ON unavailable_dates FOR ALL USING (true);
CREATE POLICY "Admin full access admins" ON admins FOR ALL USING (true);

-- ==============================
-- TRIGGER: updated_at auto-update
-- ==============================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON doctors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==============================
-- SEED DATA
-- ==============================

-- Default admin (password: admin123 - bcrypt hash placeholder, use real hash in production)
INSERT INTO admins (email, password_hash, full_name_ar, full_name_en, role)
VALUES ('admin@clinic.com', '$2a$10$rK.yFL.Mz7ZC5pQvHy7Ej.exTtQR7Hq3O9XkVw2nJlE5gX8qL6zKy', 'مدير النظام', 'System Administrator', 'admin');

-- Default services
INSERT INTO services (title_ar, title_en, description_ar, description_en, icon, price, duration_minutes, category, display_order) VALUES
('علاج آلام الظهر', 'Back Pain Treatment', 'علاج شامل لآلام الظهر باستخدام أحدث التقنيات الطبية', 'Comprehensive back pain treatment using latest medical technologies', 'heart-pulse', 150, 45, 'pain', 1),
('علاج آلام الرقبة', 'Neck Pain Treatment', 'تخصص في علاج آلام وتمددات الرقبة بفعالية عالية', 'Specialized neck pain treatment with high effectiveness', 'activity', 120, 40, 'pain', 2),
('إعادة تأهيل إصابات الرياضات', 'Sports Injury Rehabilitation', 'برامج إعادة تأهيل متقدمة لإصابات الرياضيات المختلفة', 'Advanced rehabilitation programs for various sports injuries', 'trophy', 200, 60, 'sports', 3),
('مشاكل الانزلاق الغضروفي', 'Disc Problems', 'تشخيص وعلاج مشاكل الانزلاق الغضروفي بطرق غير جراحية', 'Diagnosis and non-surgical treatment of disc problems', 'shield-alert', 180, 50, 'spine', 4),
('علاج علّة العصب الوركي', 'Sciatica Treatment', 'علاج متخصص لألم العصب الوركي والتهابات الجذر العصبي', 'Specialized treatment for sciatica nerve pain', 'zap', 150, 45, 'neurological', 5),
('إعادة التأهيل بعد العمليات', 'Post-Surgery Rehabilitation', 'متابعة وإعادة تأهيل ما بعد العمليات الجراحية', 'Post-surgical follow-up and rehabilitation care', 'bandage', 250, 60, 'rehabilitation', 6),
('إعادة تأهيل السكتة الدماغية', 'Stroke Rehabilitation', 'برنامج تأهيلي متكامل لمرضى السكتة الدماغية', 'Comprehensive rehabilitation program for stroke patients', 'brain', 300, 60, 'neurological', 7),
('العلاج الطبيعي للأطفال', 'Pediatric Physiotherapy', 'خدمات علاج طبيعي متخصصة للأطفال بمكان مريح وآمن', 'Specialized pediatric physiotherapy in a comfortable setting', 'baby', 120, 30, 'pediatric', 8),
('العلاج اليدوي', 'Manual Therapy', 'علاج يدوي احترافي لتشنجات العضلات والمفاصل', 'Professional manual therapy for muscle and joint conditions', 'hand', 100, 30, 'manual', 9),
('إعادة تأهيل رياضي', 'Sports Rehabilitation', 'تأهيل رياضي متكامل للعودة الآمنة للملاعب', 'Complete sports rehabilitation for safe return to play', 'run', 200, 60, 'sports', 10);

-- Sample doctor
INSERT INTO doctors (name_ar, name_en, bio_ar, bio_en, qualifications_ar, qualifications_en, experience_years, specialty_ar, specialty_en, display_order) VALUES
('د. أحمد محمد الخالدي', 'Dr. Ahmed Al-Khalidi', 'خبير في العلاج الطبيعي وإعادة التأهيل مع خبرة واسعة في علاج الإصابات الرياضية ومشاكل العمود الفقري', 'Expert in physiotherapy and rehabilitation with extensive experience in sports injuries and spinal disorders', 'دكتوراه في العلاج الطبيعي - جامعة القاهرة\nشهادة البورد العربي في إعادة التأهيل\nعضو الجمعية المصرية للعلاج الطبيعي', 'PhD in Physiotherapy - Cairo University\nArab Board Certificate in Rehabilitation\nMember of Egyptian Physiotherapy Association', 15, 'إصابات العمود الفقري', 'Spinal Injuries', 1);

-- Sample FAQs
INSERT INTO faqs (question_ar, question_en, answer_ar, answer_en, display_order) VALUES
('كم يستغرق جلسة العلاج الطبيعي؟', 'How long does a physiotherapy session take?', 'تختلف مدة الجلسة حسب نوع العلاج والحالة، عادةً بين 30 إلى 60 دقيقة', 'Session duration varies by treatment type and condition, typically 30-60 minutes', 1),
('هل يجب إحالة من الطبيب؟', 'Do I need a doctor referral?', 'لا يشترط وجود إحالة طبية لحجز موعد، ولكن يفضل استشارة الطبيب للحالات الخاصة', 'No referral is required for booking, but consulting a doctor is recommended for special cases', 2),
('ما هي طرق الدفع المتاحة؟', 'What payment methods are available?', 'نقبل الدفع نقداً وبطاقات الائتمان والتحويل البنكي', 'We accept cash, credit cards, and bank transfers', 3);

-- Clinic contact settings
INSERT INTO website_settings (key, value_ar, value_en) VALUES
('clinic_name', 'عيادة الشفاء للعلاج الطبيعي', 'Al-Shifa Physiotherapy Clinic'),
('phone', '+966 50 123 4567', '+966 50 123 4567'),
('whatsapp', '+966 50 123 4567', '+966 50 123 4567'),
('email', 'info@alshifa-clinic.com', 'info@alshifa-clinic.com'),
('address_ar', 'شارع الملك فهد، حي النرجس، الرياض', 'King Fahd Road, Nargees District, Riyadh'),
('address_en', 'King Fahd Road, Nargees District, Riyadh', 'King Fahd Road, Nargees District, Riyadh'),
('opening_hours_ar', 'السبت - الخميس: 9 صباحاً - 10 مساءً', 'Saturday - Thursday: 9 AM - 10 PM'),
('opening_hours_en', 'Saturday - Thursday: 9 AM - 10 PM', 'Saturday - Thursday: 9 AM - 10 PM'),
('facebook', 'https://facebook.com/alshifaphysio', 'https://facebook.com/alshifaphysio'),
('twitter', 'https://twitter.com/alshifaphysio', 'https://twitter.com/alshifaphysio'),
('instagram', 'https://instagram.com/alshifaphysio', 'https://instagram.com/alshifaphysio'),
('youtube', 'https://youtube.com/@alshifaphysio', 'https://youtube.com/@alshifaphysio');
