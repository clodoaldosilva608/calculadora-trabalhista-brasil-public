
-- Fix RLS: only service role should insert, no one reads via client
DROP POLICY "Service role can manage logs" ON public.calculation_logs;

-- No client-side policies needed - edge function uses service role key
-- Public cannot read or write logs
CREATE POLICY "No public access to logs"
ON public.calculation_logs
FOR SELECT
USING (false);
