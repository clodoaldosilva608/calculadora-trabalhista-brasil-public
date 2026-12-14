
-- Create cases table for lawyer case management
CREATE TABLE public.lawyer_cases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  client_name TEXT NOT NULL,
  case_number TEXT,
  case_type TEXT NOT NULL DEFAULT 'trabalhista',
  court TEXT,
  status TEXT NOT NULL DEFAULT 'em_andamento',
  priority TEXT NOT NULL DEFAULT 'normal',
  description TEXT,
  notes TEXT,
  value_estimated NUMERIC,
  value_awarded NUMERIC,
  filing_date DATE,
  next_hearing_date TIMESTAMP WITH TIME ZONE,
  calculation_id UUID REFERENCES public.severance_calculations(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lawyer_cases ENABLE ROW LEVEL SECURITY;

-- RLS policies - only the owner can CRUD
CREATE POLICY "Lawyers can view own cases" ON public.lawyer_cases
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Lawyers can create own cases" ON public.lawyer_cases
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Lawyers can update own cases" ON public.lawyer_cases
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Lawyers can delete own cases" ON public.lawyer_cases
  FOR DELETE USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_lawyer_cases_updated_at
  BEFORE UPDATE ON public.lawyer_cases
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
