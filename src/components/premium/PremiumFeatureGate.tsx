import { usePremium } from '@/hooks/usePremium';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown, Lock } from 'lucide-react';

interface PremiumFeatureGateProps {
  featureName: string;
  description: string;
  children: React.ReactNode;
}

export function PremiumFeatureGate({ featureName, description, children }: PremiumFeatureGateProps) {
  const { isPro, setShowUpgradeModal } = usePremium();

  if (isPro) return <>{children}</>;

  return (
    <Card className="p-5 border-dashed border-2 border-secondary/40 bg-secondary/5 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-secondary/5 pointer-events-none" />
      <div className="text-center space-y-3 relative">
        <div className="inline-flex p-3 rounded-full bg-secondary/10">
          <Lock className="w-5 h-5 text-secondary" />
        </div>
        <h4 className="font-display font-bold text-base">{featureName}</h4>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">{description}</p>
        <Button
          size="sm"
          className="gradient-golden text-secondary-foreground"
          onClick={() => setShowUpgradeModal(true)}
        >
          <Crown className="w-4 h-4 mr-1.5" />
          Desbloquear com PRO
        </Button>
      </div>
    </Card>
  );
}
