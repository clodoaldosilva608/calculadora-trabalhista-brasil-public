
-- Table for anonymized calculation logs (monitoring & auditing)
CREATE TABLE public.calculation_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  calculation_type TEXT NOT NULL DEFAULT 'rescisao',
  input_hash TEXT NOT NULL,
  result_summary JSONB NOT NULL,
  engine_version TEXT NOT NULL DEFAULT '2025.1',
  processing_time_ms INTEGER,
  validation_errors JSONB DEFAULT '[]'::jsonb,
  ip_country TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.calculation_logs ENABLE ROW LEVEL SECURITY;

-- Allow inserts from anyone (anonymous logging via edge function with service role)
CREATE POLICY "Service role can manage logs"
ON public.calculation_logs
FOR ALL
USING (true)
WITH CHECK (true);

-- Index for analytics queries
CREATE INDEX idx_calculation_logs_type_date ON public.calculation_logs (calculation_type, created_at DESC);
CREATE INDEX idx_calculation_logs_version ON public.calculation_logs (engine_version);
