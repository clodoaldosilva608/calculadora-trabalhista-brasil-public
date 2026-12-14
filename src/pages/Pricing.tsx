import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { usePremium, STRIPE_PLANS } from '@/hooks/usePremium';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { 
  Check, Crown, Briefcase, Calculator, FileText, Brain, 
  Shield, Users, Loader2, ArrowRight, Sparkles, Zap
} from 'lucide-react';
import { motion } from 'framer-motion';

const plans = [
  {
    id: 'free' as const,
    name: 'Gratuito',
    price: 'R$ 0',
    period: 'para sempre',
    description: 'Ideal para trabalhadores que precisam calcular sua rescisão',
    icon: Calculator,
    features: [
      '3 cálculos por dia',
      'Cálculo de rescisão CLT',
      'Exportação PDF básica',
      'Assistente IA (limitado)',
      'Seguro-Desemprego',
    ],
    notIncluded: [
      'Relatório detalhado com IA',
      'Análise jurimetrica',
      'Cálculos ilimitados',
      'Registro em blockchain',
    ],
    cta: 'Começar Grátis',
    popular: false,
  },
  {
    id: 'pro' as const,
    name: 'Profissional',
    price: 'R$ 29,90',
    period: '/mês',
    description: 'Para advogados e profissionais de RH que precisam de ferramentas avançadas',
    icon: Crown,
    priceId: STRIPE_PLANS.pro.price_id,
    features: [
      'Cálculos ilimitados',
      'Relatório detalhado com fundamentação CLT',
      'Análise jurimetrica com IA',
      'PDF avançado com branding',
      'Registro em blockchain',
      'QR Code Jurídico',
      'Análise comparativa de cenários',
      'Gerador de petições',
      'Histórico completo',
    ],
    notIncluded: [
      'Multi-usuários',
      'API de integração',
      'Suporte dedicado',
    ],
    cta: 'Assinar PRO',
    popular: true,
  },
  {
    id: 'enterprise' as const,
    name: 'Escritório',
    price: 'R$ 99,90',
    period: '/mês',
    description: 'Para escritórios de advocacia e empresas com grande volume de cálculos',
    icon: Briefcase,
    priceId: STRIPE_PLANS.enterprise.price_id,
    features: [
      'Tudo do Profissional',
      'Multi-usuários (até 10)',
      'API de integração',
      'Relatórios em lote',
      'Suporte dedicado',
      'Branding personalizado',
      'Dashboard de métricas',
      'Marketplace prioritário',
      'Treinamento exclusivo',
    ],
    notIncluded: [],
    cta: 'Assinar Escritório',
    popular: false,
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring' as const, stiffness: 80, damping: 16 },
  },
};

const faqVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.4 },
  }),
};

export default function Pricing() {
  const { user } = useAuth();
  const { plan: currentPlan, isPro } = usePremium();
  const navigate = useNavigate();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleSubscribe = async (priceId: string, planId: string) => {
    if (!user) {
      toast.info('Faça login para assinar', { description: 'Você será redirecionado.' });
      navigate('/auth');
      return;
    }
    setLoadingPlan(planId);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', { body: { priceId } });
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (err: any) {
      toast.error('Erro ao iniciar checkout', { description: err.message });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Planos e Preços | Calculadora Trabalhista Brasil</title>
        <meta name="description" content="Escolha o plano ideal para suas necessidades. Calcule rescisões, gere petições e analise casos com IA. Planos a partir de R$ 29,90/mês." />
      </Helmet>

      <Header />

      <main className="flex-1 container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          >
            <Badge className="mb-4 gradient-primary text-primary-foreground">Planos</Badge>
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">
            Escolha o plano ideal para você
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comece gratuitamente e faça upgrade quando precisar de mais funcionalidades. 
            Cancele a qualquer momento.
          </p>
        </motion.div>

        <motion.div
          className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {plans.map((plan) => {
            const isCurrentPlan = plan.id === currentPlan;
            const Icon = plan.icon;

            return (
              <motion.div key={plan.id} variants={cardVariants}>
                <Card className={`relative h-full flex flex-col transition-all duration-300 group ${
                  plan.popular 
                    ? 'border-2 border-primary shadow-elevated hover:shadow-xl' 
                    : 'border hover:border-primary/50 hover:shadow-elevated'
                }`}>
                  {plan.popular && (
                    <motion.div
                      className="absolute -top-3 left-1/2 -translate-x-1/2"
                      initial={{ y: -10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.5, type: 'spring' }}
                    >
                      <Badge className="gradient-primary text-primary-foreground gap-1">
                        <Sparkles className="w-3 h-3" /> Mais Popular
                      </Badge>
                    </motion.div>
                  )}
                  {isCurrentPlan && (
                    <div className="absolute -top-3 right-4">
                      <Badge variant="secondary" className="gap-1">
                        <Check className="w-3 h-3" /> Seu Plano
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader className="text-center pb-2">
                    <motion.div
                      className={`inline-flex mx-auto p-3 rounded-xl mb-3 ${plan.popular ? 'bg-primary/10' : 'bg-accent'}`}
                      whileHover={{ scale: 1.15, rotate: 10 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <Icon className={`w-6 h-6 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                    </motion.div>
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <div className="mt-2">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground text-sm">{plan.period}</span>
                    </div>
                    <CardDescription className="mt-2">{plan.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col">
                    <ul className="space-y-2.5 flex-1">
                      {plan.features.map((feature, i) => (
                        <motion.li
                          key={i}
                          className="flex items-start gap-2 text-sm"
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + i * 0.04 }}
                        >
                          <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </motion.li>
                      ))}
                      {plan.notIncluded.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground/50">
                          <span className="w-4 h-4 flex-shrink-0 mt-0.5 text-center">—</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6">
                      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                        {plan.id === 'free' ? (
                          <Button variant="outline" className="w-full" onClick={() => navigate('/')} disabled={isCurrentPlan}>
                            {isCurrentPlan ? 'Plano Atual' : plan.cta}
                          </Button>
                        ) : (
                          <Button
                            className={`w-full ${plan.popular ? 'gradient-primary' : ''}`}
                            variant={plan.popular ? 'default' : 'outline'}
                            onClick={() => plan.priceId && handleSubscribe(plan.priceId, plan.id)}
                            disabled={isCurrentPlan || loadingPlan === plan.id}
                          >
                            {loadingPlan === plan.id ? (
                              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processando...</>
                            ) : isCurrentPlan ? (
                              'Plano Atual'
                            ) : (
                              <>{plan.cta} <ArrowRight className="w-4 h-4 ml-2" /></>
                            )}
                          </Button>
                        )}
                      </motion.div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto mt-16">
          <motion.h2
            className="text-2xl font-display font-bold text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Perguntas Frequentes
          </motion.h2>
          <div className="space-y-4">
            {[
              { q: 'Posso cancelar a qualquer momento?', a: 'Sim, você pode cancelar sua assinatura a qualquer momento. O acesso PRO continua até o fim do período pago.' },
              { q: 'Como funciona o período gratuito?', a: 'O plano gratuito permite até 3 cálculos por dia, sem necessidade de cadastro. Para cálculos ilimitados e funcionalidades avançadas, assine o PRO.' },
              { q: 'Quais formas de pagamento são aceitas?', a: 'Aceitamos cartão de crédito (Visa, Mastercard, Amex) e boleto bancário via Stripe.' },
              { q: 'O registro em blockchain é seguro?', a: 'Sim, utilizamos a rede Polygon (Layer 2 do Ethereum) que garante imutabilidade e baixo custo de transação.' },
            ].map((faq, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={faqVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <Card className="p-4 hover:shadow-card transition-shadow duration-300">
                  <h3 className="font-semibold mb-1">{faq.q}</h3>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
