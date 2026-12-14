import { usePremium } from '@/hooks/usePremium';
import { Button } from '@/components/ui/button';
import { Crown, AlertTriangle } from 'lucide-react';

export function CalculationLimitBanner() {
  const { isPro, calculationsToday, maxFreeCalculations, canCalculate, setShowUpgradeModal } = usePremium();

  if (isPro) return null;

  const remaining = maxFreeCalculations - calculationsToday;
  const isLow = remaining <= 1;
  const isExhausted = remaining <= 0;

  if (calculationsToday === 0) return null;

  return (
    <div className={`flex items-center justify-between px-4 py-2.5 rounded-lg text-sm ${
      isExhausted
        ? 'bg-destructive/10 border border-destructive/30 text-destructive'
        : isLow
          ? 'bg-warning/10 border border-warning/30 text-warning-foreground'
          : 'bg-muted border border-border text-muted-foreground'
    }`}>
      <div className="flex items-center gap-2">
        {isExhausted ? (
          <AlertTriangle className="w-4 h-4" />
        ) : null}
        <span>
          {isExhausted
            ? 'Limite diário atingido'
            : `${remaining} cálculo${remaining !== 1 ? 's' : ''} restante${remaining !== 1 ? 's' : ''} hoje`}
        </span>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="text-xs gap-1 h-7"
        onClick={() => setShowUpgradeModal(true)}
      >
        <Crown className="w-3 h-3" />
        Ilimitado com PRO
      </Button>
    </div>
  );
}
