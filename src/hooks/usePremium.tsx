import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type PlanType = 'free' | 'pro' | 'enterprise';

// Stripe product/price mapping
export const STRIPE_PLANS = {
  pro: {
    product_id: 'prod_TwfHTZDvmOvtCm',
    price_id: 'price_1SylwcHT6FljEClrYGWm9waA',
    name: 'Profissional',
    price: 'R$ 29,90',
  },
  enterprise: {
    product_id: 'prod_TwfHSN9fRZHrBZ',
    price_id: 'price_1Sylx8HT6FljEClrm1CYD8UC',
    name: 'Escritório',
    price: 'R$ 99,90',
  },
} as const;

interface PremiumContextType {
  plan: PlanType;
  isPro: boolean;
  isEnterprise: boolean;
  calculationsToday: number;
  maxFreeCalculations: number;
  canCalculate: boolean;
  showUpgradeModal: boolean;
  setShowUpgradeModal: (show: boolean) => void;
  incrementCalculation: () => void;
  subscriptionEnd: string | null;
  isLoadingSubscription: boolean;
  checkSubscription: () => Promise<void>;
  features: {
    detailedReport: boolean;
    comparativeAnalysis: boolean;
    advancedPDF: boolean;
    unlimitedCalculations: boolean;
    savedHistory: boolean;
    prioritySupport: boolean;
    customBranding: boolean;
    jurimetrics: boolean;
    marketplace: boolean;
  };
}

const PremiumContext = createContext<PremiumContextType | null>(null);

const MAX_FREE_CALCULATIONS = 3;

export function PremiumProvider({ children }: { children: ReactNode }) {
  const { user, session } = useAuth();
  const [plan, setPlan] = useState<PlanType>('free');
  const [calculationsToday, setCalculationsToday] = useState(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [subscriptionEnd, setSubscriptionEnd] = useState<string | null>(null);
  const [isLoadingSubscription, setIsLoadingSubscription] = useState(false);

  // Load today's calculation count
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(`calc_count_${today}`);
    if (stored) {
      setCalculationsToday(parseInt(stored, 10));
    } else {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('calc_count_') && key !== `calc_count_${today}`) {
          localStorage.removeItem(key);
        }
      });
    }
  }, []);

  const checkSubscription = useCallback(async () => {
    if (!session?.access_token) {
      setPlan('free');
      setSubscriptionEnd(null);
      return;
    }

    setIsLoadingSubscription(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) {
        console.error('Subscription check error:', error);
        return;
      }

      if (data?.subscribed) {
        setPlan((data.plan as PlanType) || 'pro');
        setSubscriptionEnd(data.subscription_end || null);
      } else {
        setPlan('free');
        setSubscriptionEnd(null);
      }
    } catch (err) {
      console.error('Failed to check subscription:', err);
    } finally {
      setIsLoadingSubscription(false);
    }
  }, [session?.access_token]);

  // Check subscription on auth change
  useEffect(() => {
    if (user) {
      checkSubscription();
    } else {
      setPlan('free');
      setSubscriptionEnd(null);
    }
  }, [user, checkSubscription]);

  // Auto-refresh subscription every 60 seconds
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(checkSubscription, 60000);
    return () => clearInterval(interval);
  }, [user, checkSubscription]);

  // Check for checkout success in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'success') {
      toast.success('Assinatura ativada!', { description: 'Bem-vindo ao plano PRO! 🎉' });
      setTimeout(checkSubscription, 2000);
      window.history.replaceState({}, '', window.location.pathname);
    } else if (params.get('checkout') === 'cancelled') {
      toast.info('Checkout cancelado', { description: 'Você pode assinar quando quiser.' });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [checkSubscription]);

  const isPro = plan === 'pro' || plan === 'enterprise';
  const isEnterprise = plan === 'enterprise';
  const canCalculate = isPro || calculationsToday < MAX_FREE_CALCULATIONS;

  const features = {
    detailedReport: isPro,
    comparativeAnalysis: isPro,
    advancedPDF: isPro,
    unlimitedCalculations: isPro,
    savedHistory: !!user,
    prioritySupport: isEnterprise,
    customBranding: isEnterprise,
    jurimetrics: isPro,
    marketplace: true,
  };

  const incrementCalculation = () => {
    const today = new Date().toISOString().split('T')[0];
    const newCount = calculationsToday + 1;
    setCalculationsToday(newCount);
    localStorage.setItem(`calc_count_${today}`, newCount.toString());
  };

  return (
    <PremiumContext.Provider value={{
      plan,
      isPro,
      isEnterprise,
      calculationsToday,
      maxFreeCalculations: MAX_FREE_CALCULATIONS,
      canCalculate,
      showUpgradeModal,
      setShowUpgradeModal,
      incrementCalculation,
      subscriptionEnd,
      isLoadingSubscription,
      checkSubscription,
      features,
    }}>
      {children}
    </PremiumContext.Provider>
  );
}

export function usePremium() {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium must be used within PremiumProvider');
  return ctx;
}
