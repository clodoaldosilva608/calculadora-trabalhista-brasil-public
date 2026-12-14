import { useState } from 'react';
import { usePremium, STRIPE_PLANS } from '@/hooks/usePremium';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Check, Crown, Zap, Building2, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const plans = [
  {
    id: 'free' as const,
    name: 'Gratuito',
    price: 'R$ 0',
    period: '/mês',
    icon: Zap,
    description: 'Para uso pessoal básico',
    features: [
      '3 cálculos por dia',
      'PDF básico',
      'Resultado completo',
      'Tooltips jurídicos',
    ],
    limitations: [
      'Sem relatório detalhado',
      'Sem análise comparativa',
      'Sem jurimetria com IA',
    ],
    highlight: false,
  },
  {
    id: 'pro' as const,
    name: 'Profissional',
    price: 'R$ 29,90',
    period: '/mês',
    icon: Crown,
    description: 'Para advogados e contadores',
    features: [
      'Cálculos ilimitados',
      'Relatório com fundamentação legal (IA)',
      'Análise jurimetrica preditiva',
      'Comparativo de cenários',
      'PDF avançado personalizado',
      'Histórico completo salvo',
      'Marketplace de advogados',
    ],
    limitations: [],
    highlight: true,
  },
  {
    id: 'enterprise' as const,
    name: 'Escritório',
    price: 'R$ 99,90',
    period: '/mês',
    icon: Building2,
    description: 'Para escritórios e empresas',
    features: [
      'Tudo do Profissional',
      'Multi-usuários',
      'Branding personalizado no PDF',
      'API de integração',
      'Relatórios em lote',
      'Suporte dedicado',
    ],
    limitations: [],
    highlight: false,
  },
];

export function UpgradeModal() {
  const { showUpgradeModal, setShowUpgradeModal, plan: currentPlan } = usePremium();
  const { user, session } = useAuth();
  const navigate = useNavigate();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleSubscribe = async (planId: string) => {
    if (planId === 'free') return;

    if (!user || !session) {
      toast.info('Faça login primeiro', { description: 'Você precisa estar logado para assinar.' });
      setShowUpgradeModal(false);
      navigate('/auth');
      return;
    }

    const stripePlan = STRIPE_PLANS[planId as keyof typeof STRIPE_PLANS];
    if (!stripePlan) return;

    setLoadingPlan(planId);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId: stripePlan.price_id },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
        toast.info('Checkout aberto', { description: 'Complete o pagamento na nova aba.' });
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      toast.error('Erro ao iniciar checkout', { description: err.message });
    } finally {
      setLoadingPlan(null);
      setShowUpgradeModal(false);
    }
  };

  return (
    <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-display flex items-center justify-center gap-2">
            <Crown className="w-6 h-6 text-secondary" />
            Escolha seu Plano
          </DialogTitle>
          <DialogDescription>
            Desbloqueie ferramentas profissionais para cálculos trabalhistas
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-3 gap-4 mt-6">
          {plans.map((p) => {
            const Icon = p.icon;
            const isCurrent = p.id === currentPlan;
            const isLoading = loadingPlan === p.id;

            return (
              <Card
                key={p.id}
                className={`p-5 relative flex flex-col ${
                  p.highlight
                    ? 'border-primary shadow-elevated ring-2 ring-primary/20'
                    : 'border-border'
                }`}
              >
                {p.highlight && (
                  <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2 gradient-primary text-primary-foreground text-xs">
                    Mais Popular
                  </Badge>
                )}

                <div className="text-center mb-4">
                  <div className={`inline-flex p-2.5 rounded-xl mb-3 ${
                    p.highlight ? 'bg-primary/10' : 'bg-muted'
                  }`}>
                    <Icon className={`w-5 h-5 ${p.highlight ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <h3 className="font-display font-bold text-lg">{p.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{p.description}</p>
                  <div className="mt-3">
                    <span className="text-3xl font-bold">{p.price}</span>
                    <span className="text-sm text-muted-foreground">{p.period}</span>
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                  {p.limitations.map((l) => (
                    <div key={l} className="flex items-start gap-2 text-sm text-muted-foreground/60">
                      <span className="w-4 text-center flex-shrink-0">—</span>
                      <span className="line-through">{l}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className={`w-full mt-4 ${p.highlight ? 'gradient-primary' : ''}`}
                  variant={p.highlight ? 'default' : 'outline'}
                  disabled={isCurrent || p.id === 'free' || isLoading}
                  onClick={() => handleSubscribe(p.id)}
                >
                  {isLoading ? (
                    <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Processando...</>
                  ) : isCurrent ? (
                    'Plano Atual ✓'
                  ) : p.id === 'free' ? (
                    'Plano Gratuito'
                  ) : (
                    <><ExternalLink className="w-4 h-4 mr-1.5" /> Assinar {p.name}</>
                  )}
                </Button>
              </Card>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
