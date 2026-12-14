import { useState } from 'react';
import { ResultadoCalculo, TipoRescisao, DadosRescisao } from '@/types/rescisao';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, BarChart3, Crown, ArrowRight } from 'lucide-react';
import { usePremium } from '@/hooks/usePremium';
import { formatarMoeda } from '@/utils/calculoRescisao';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ComparativeAnalysisProps {
  resultado: ResultadoCalculo;
  tipoRescisao: TipoRescisao;
  dadosOriginais: DadosRescisao;
}

type Cenario = {
  tipo: TipoRescisao;
  label: string;
  resultado: ResultadoCalculo | null;
  loading: boolean;
};

const cenarios: { tipo: TipoRescisao; label: string }[] = [
  { tipo: 'sem_justa_causa', label: 'Sem Justa Causa' },
  { tipo: 'acordo_mutuo', label: 'Acordo Mútuo' },
  { tipo: 'pedido_demissao', label: 'Pedido de Demissão' },
];

export function ComparativeAnalysis({ resultado, tipoRescisao, dadosOriginais }: ComparativeAnalysisProps) {
  const { isPro, setShowUpgradeModal } = usePremium();
  const [scenarios, setScenarios] = useState<Cenario[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const [hasCompared, setHasCompared] = useState(false);

  const runComparison = async () => {
    if (!isPro) {
      setShowUpgradeModal(true);
      return;
    }

    setIsComparing(true);
    const newScenarios: Cenario[] = cenarios.map(c => ({
      ...c,
      resultado: c.tipo === tipoRescisao ? resultado : null,
      loading: c.tipo !== tipoRescisao,
    }));
    setScenarios(newScenarios);

    const tiposParaCalcular = cenarios.filter(c => c.tipo !== tipoRescisao);

    await Promise.all(
      tiposParaCalcular.map(async (cenario) => {
        try {
          const tipoAviso = cenario.tipo === 'pedido_demissao' ? 'nao_aplicavel' : 'indenizado';
          const { data, error } = await supabase.functions.invoke('calcular-rescisao', {
            body: {
              ...dadosOriginais,
              tipoRescisao: cenario.tipo,
              tipoAvisoPrevio: tipoAviso,
              dataAdmissao: dadosOriginais.dataAdmissao instanceof Date
                ? dadosOriginais.dataAdmissao.toISOString()
                : dadosOriginais.dataAdmissao,
              dataDemissao: dadosOriginais.dataDemissao instanceof Date
                ? dadosOriginais.dataDemissao.toISOString()
                : dadosOriginais.dataDemissao,
            },
          });

          if (error) throw error;

          setScenarios(prev =>
            prev.map(s =>
              s.tipo === cenario.tipo
                ? { ...s, resultado: data?.resultado || null, loading: false }
                : s
            )
          );
        } catch (err) {
          console.error(`Error calculating ${cenario.tipo}:`, err);
          setScenarios(prev =>
            prev.map(s =>
              s.tipo === cenario.tipo ? { ...s, loading: false } : s
            )
          );
        }
      })
    );

    setIsComparing(false);
    setHasCompared(true);
  };

  if (!hasCompared && !isComparing) {
    return (
      <Card className="p-5 border-primary/20">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h4 className="font-display font-bold">Comparativo de Cenários</h4>
          <Badge variant="secondary" className="text-xs">PRO</Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Compare os resultados de diferentes tipos de rescisão com o mesmo salário e tempo de serviço.
        </p>
        <Button
          onClick={runComparison}
          className={isPro ? 'gradient-primary' : 'gradient-golden text-secondary-foreground'}
        >
          {isPro ? (
            <>
              <BarChart3 className="w-4 h-4 mr-1.5" />
              Comparar Cenários
            </>
          ) : (
            <>
              <Crown className="w-4 h-4 mr-1.5" />
              Desbloquear com PRO
            </>
          )}
        </Button>
      </Card>
    );
  }

  const bestScenario = scenarios.reduce((best, s) =>
    s.resultado && (!best.resultado || s.resultado.valorLiquido > best.resultado.valorLiquido)
      ? s
      : best
  , scenarios[0]);

  return (
    <Card className="p-5 border-primary/20">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-primary" />
        <h4 className="font-display font-bold">Comparativo de Cenários</h4>
        {hasCompared && (
          <Button variant="ghost" size="sm" className="ml-auto text-xs" onClick={runComparison} disabled={isComparing}>
            Recalcular
          </Button>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {scenarios.map((s) => {
          const isCurrent = s.tipo === tipoRescisao;
          const isBest = s.tipo === bestScenario?.tipo;

          return (
            <Card
              key={s.tipo}
              className={`p-4 relative ${
                isCurrent
                  ? 'border-primary ring-1 ring-primary/30'
                  : isBest
                    ? 'border-success ring-1 ring-success/30'
                    : 'border-border'
              }`}
            >
              {isCurrent && (
                <Badge className="absolute -top-2 left-3 text-[10px] gradient-primary text-primary-foreground">
                  Atual
                </Badge>
              )}
              {isBest && !isCurrent && (
                <Badge className="absolute -top-2 left-3 text-[10px] bg-success text-success-foreground">
                  Melhor
                </Badge>
              )}

              <h5 className="font-semibold text-sm mb-3 mt-1">{s.label}</h5>

              {s.loading ? (
                <div className="flex items-center gap-2 py-4 justify-center text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              ) : s.resultado ? (
                <div className="space-y-2 text-sm">
                  <div className="text-center mb-3">
                    <p className="text-xs text-muted-foreground">Valor Líquido</p>
                    <p className={`text-xl font-bold ${isBest ? 'text-success' : ''}`}>
                      {formatarMoeda(s.resultado.valorLiquido)}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Aviso Prévio</span>
                      <span>{formatarMoeda(s.resultado.avisoPrevioIndenizado)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">13º Prop.</span>
                      <span>{formatarMoeda(s.resultado.decimoTerceiroProporcional)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Férias + 1/3</span>
                      <span>{formatarMoeda(s.resultado.feriasProporcionais + s.resultado.tercoConstitucional)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Multa FGTS</span>
                      <span>{formatarMoeda(s.resultado.multaFgts)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Seg. Desemp.</span>
                      <span>{s.resultado.parcelasSeguroDesemprego}x</span>
                    </div>
                  </div>

                  {!isCurrent && s.resultado && resultado && (
                    <div className="pt-2 border-t mt-2">
                      <div className="flex items-center justify-center gap-1 text-xs">
                        <ArrowRight className="w-3 h-3" />
                        <span className={
                          s.resultado.valorLiquido > resultado.valorLiquido
                            ? 'text-success font-medium'
                            : 'text-destructive font-medium'
                        }>
                          {s.resultado.valorLiquido > resultado.valorLiquido ? '+' : ''}
                          {formatarMoeda(s.resultado.valorLiquido - resultado.valorLiquido)}
                        </span>
                        <span className="text-muted-foreground">vs atual</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">Erro no cálculo</p>
              )}
            </Card>
          );
        })}
      </div>
    </Card>
  );
}
