
-- Tabela para alertas legislativos (CLT, súmulas, etc.)
CREATE TABLE public.legislative_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  source TEXT,
  category TEXT DEFAULT 'clt',
  severity TEXT DEFAULT 'info',
  effective_date DATE,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.legislative_alerts ENABLE ROW LEVEL SECURITY;

-- Todos podem ver alertas ativos (informação pública)
CREATE POLICY "Anyone can view active alerts"
ON public.legislative_alerts
FOR SELECT
USING (is_active = true);
