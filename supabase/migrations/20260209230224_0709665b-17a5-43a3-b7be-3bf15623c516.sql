
-- ============================================
-- MARKETPLACE: Lawyer Profiles & Services
-- ============================================

-- Lawyer profiles for marketplace (extends user_roles)
CREATE TABLE public.lawyer_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  bio TEXT,
  specialties TEXT[] DEFAULT '{}',
  city TEXT,
  state TEXT,
  phone TEXT,
  avatar_url TEXT,
  hourly_rate NUMERIC(10,2),
  fixed_rate NUMERIC(10,2),
  years_experience INTEGER DEFAULT 0,
  cases_won INTEGER DEFAULT 0,
  rating NUMERIC(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.lawyer_profiles ENABLE ROW LEVEL SECURITY;

-- Everyone can view available lawyer profiles
CREATE POLICY "Anyone can view available lawyer profiles"
  ON public.lawyer_profiles FOR SELECT
  USING (is_available = true);

-- Lawyers can create their own profile
CREATE POLICY "Users can create own lawyer profile"
  ON public.lawyer_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Lawyers can update their own profile
CREATE POLICY "Users can update own lawyer profile"
  ON public.lawyer_profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Lawyers can delete their own profile
CREATE POLICY "Users can delete own lawyer profile"
  ON public.lawyer_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- Lawyer reviews
CREATE TABLE public.lawyer_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyer_profiles(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.lawyer_reviews ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can view reviews
CREATE POLICY "Anyone can view reviews"
  ON public.lawyer_reviews FOR SELECT
  USING (true);

-- Authenticated users can create reviews
CREATE POLICY "Users can create reviews"
  ON public.lawyer_reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);

-- Users can delete own reviews
CREATE POLICY "Users can delete own reviews"
  ON public.lawyer_reviews FOR DELETE
  USING (auth.uid() = reviewer_id);

-- Service requests / consultations
CREATE TABLE public.consultation_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL,
  lawyer_id UUID NOT NULL REFERENCES public.lawyer_profiles(id) ON DELETE CASCADE,
  calculation_id UUID REFERENCES public.severance_calculations(id),
  status TEXT NOT NULL DEFAULT 'pending',
  description TEXT,
  urgency TEXT DEFAULT 'normal',
  budget NUMERIC(10,2),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;

-- Clients can view their own requests
CREATE POLICY "Clients can view own requests"
  ON public.consultation_requests FOR SELECT
  USING (auth.uid() = client_id);

-- Lawyers can view requests sent to them
CREATE POLICY "Lawyers can view their requests"
  ON public.consultation_requests FOR SELECT
  USING (auth.uid() IN (SELECT user_id FROM public.lawyer_profiles WHERE id = lawyer_id));

-- Clients can create requests
CREATE POLICY "Clients can create requests"
  ON public.consultation_requests FOR INSERT
  WITH CHECK (auth.uid() = client_id);

-- Lawyers can update request status
CREATE POLICY "Lawyers can update request status"
  ON public.consultation_requests FOR UPDATE
  USING (auth.uid() IN (SELECT user_id FROM public.lawyer_profiles WHERE id = lawyer_id));

-- Trigger for updated_at on lawyer_profiles
CREATE TRIGGER update_lawyer_profiles_updated_at
  BEFORE UPDATE ON public.lawyer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for updated_at on consultation_requests
CREATE TRIGGER update_consultation_requests_updated_at
  BEFORE UPDATE ON public.consultation_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update lawyer rating when review is added
CREATE OR REPLACE FUNCTION public.update_lawyer_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.lawyer_profiles
  SET 
    rating = (SELECT COALESCE(AVG(rating), 0) FROM public.lawyer_reviews WHERE lawyer_id = NEW.lawyer_id),
    total_reviews = (SELECT COUNT(*) FROM public.lawyer_reviews WHERE lawyer_id = NEW.lawyer_id)
  WHERE id = NEW.lawyer_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_rating_on_review
  AFTER INSERT OR DELETE ON public.lawyer_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_lawyer_rating();
