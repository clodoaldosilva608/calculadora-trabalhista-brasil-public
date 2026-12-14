import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, AlertTriangle, Info, AlertCircle, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface LegislativeAlert {
  id: string;
  title: string;
  description: string;
  source: string | null;
  category: string;
  severity: string;
  effective_date: string | null;
  published_at: string;
}

const severityConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  info: { icon: Info, color: 'text-blue-500', label: 'Informativo' },
  warning: { icon: AlertTriangle, color: 'text-yellow-500', label: 'Atenção' },
  critical: { icon: AlertCircle, color: 'text-red-500', label: 'Crítico' },
};

export function LegislativeAlerts() {
  const [alerts, setAlerts] = useState<LegislativeAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    const { data, error } = await supabase
      .from('legislative_alerts')
      .select('*')
      .eq('is_active', true)
      .order('published_at', { ascending: false })
      .limit(10);

    if (!error && data) {
      setAlerts(data as LegislativeAlert[]);
    }
    setLoading(false);
  };

  if (loading || alerts.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <CardTitle className="text-lg">Alertas Legislativos</CardTitle>
          <Badge variant="secondary" className="text-xs">{alerts.length} novos</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.map((alert) => {
            const config = severityConfig[alert.severity] || severityConfig.info;
            const Icon = config.icon;

            return (
              <div key={alert.id} className="flex gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                <Icon className={`w-5 h-5 ${config.color} flex-shrink-0 mt-0.5`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-medium text-sm leading-tight">{alert.title}</h4>
                    <Badge variant="outline" className="text-xs flex-shrink-0">{alert.category.toUpperCase()}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alert.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>{format(new Date(alert.published_at), "dd/MM/yyyy", { locale: ptBR })}</span>
                    {alert.effective_date && (
                      <span>Vigência: {format(new Date(alert.effective_date), "dd/MM/yyyy", { locale: ptBR })}</span>
                    )}
                    {alert.source && (
                      <a href={alert.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-primary hover:underline">
                        Fonte <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
