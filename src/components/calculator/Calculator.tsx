import { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StepIndicator } from '@/components/ui/StepIndicator';
import { TipoRescisaoStep } from './TipoRescisaoStep';
import { DadosContratoStep } from './DadosContratoStep';
import { AvisoPrevioStep } from './AvisoPrevioStep';
import { DadosAdicionaisStep } from './DadosAdicionaisStep';
import { ResultadoStep } from './ResultadoStep';
import { DadosRescisao, TipoRescisao, TipoAvisoPrevio, ResultadoCalculo } from '@/types/rescisao';
import { useServerCalculation } from '@/hooks/useServerCalculation';
import { usePremium } from '@/hooks/usePremium';
import { CalculationLimitBanner } from '@/components/premium/CalculationLimitBanner';
import { useAutoSave } from '@/hooks/useAutoSave';
import { ChevronLeft, ChevronRight, Calculator as CalcIcon, Loader2, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const steps = [
  { id: 1, title: 'Tipo' },
  { id: 2, title: 'Contrato' },
  { id: 3, title: 'Aviso' },
  { id: 4, title: 'Adicionais' },
  { id: 5, title: 'Resultado' },
];

export function Calculator() {
  const [currentStep, setCurrentStep] = useState(1);
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);
  const [engineInfo, setEngineInfo] = useState<{ version: string; source: string } | null>(null);
  const [dadosOriginais, setDadosOriginais] = useState<DadosRescisao | null>(null);
  const { calcular, isCalculating } = useServerCalculation();
  const { canCalculate, incrementCalculation, setShowUpgradeModal } = usePremium();
  const { save, load, clear } = useAutoSave();

  // Form state
  const [tipoRescisao, setTipoRescisao] = useState<TipoRescisao | null>(null);
  const [dataAdmissao, setDataAdmissao] = useState<Date | null>(null);
  const [dataDemissao, setDataDemissao] = useState<Date | null>(null);
  const [salarioBruto, setSalarioBruto] = useState(0);
  const [tipoAvisoPrevio, setTipoAvisoPrevio] = useState<TipoAvisoPrevio | null>(null);
  const [feriasVencidas, setFeriasVencidas] = useState(false);
  const [periodosFeriasVencidas, setPeriodosFeriasVencidas] = useState(1);
  const [dependentes, setDependentes] = useState(0);
  const [mediaHorasExtras, setMediaHorasExtras] = useState(0);
  const [adicionalNoturno, setAdicionalNoturno] = useState(0);
  const [comissoes, setComissoes] = useState(0);
  const [outrosAdicionais, setOutrosAdicionais] = useState(0);
  const [restoredFromSave, setRestoredFromSave] = useState(false);

  // Restore autosaved data on mount
  useEffect(() => {
    const saved = load();
    if (saved && saved.currentStep < 5) {
      setTipoRescisao(saved.tipoRescisao as TipoRescisao | null);
      setDataAdmissao(saved.dataAdmissao ? new Date(saved.dataAdmissao) : null);
      setDataDemissao(saved.dataDemissao ? new Date(saved.dataDemissao) : null);
      setSalarioBruto(saved.salarioBruto);
      setTipoAvisoPrevio(saved.tipoAvisoPrevio as TipoAvisoPrevio | null);
      setFeriasVencidas(saved.feriasVencidas);
      setPeriodosFeriasVencidas(saved.periodosFeriasVencidas);
      setDependentes(saved.dependentes);
      setMediaHorasExtras(saved.mediaHorasExtras);
      setAdicionalNoturno(saved.adicionalNoturno);
      setComissoes(saved.comissoes);
      setOutrosAdicionais(saved.outrosAdicionais);
      setCurrentStep(saved.currentStep);
      setRestoredFromSave(true);
      toast.info('Dados restaurados', { description: 'Seu progresso anterior foi recuperado automaticamente.' });
    }
  }, []);

  // Autosave on state change
  useEffect(() => {
    if (currentStep < 5) {
      save({
        tipoRescisao,
        dataAdmissao: dataAdmissao?.toISOString() ?? null,
        dataDemissao: dataDemissao?.toISOString() ?? null,
        salarioBruto,
        tipoAvisoPrevio,
        feriasVencidas,
        periodosFeriasVencidas,
        dependentes,
        mediaHorasExtras,
        adicionalNoturno,
        comissoes,
        outrosAdicionais,
        currentStep,
      });
    }
  }, [tipoRescisao, dataAdmissao, dataDemissao, salarioBruto, tipoAvisoPrevio, feriasVencidas, periodosFeriasVencidas, dependentes, mediaHorasExtras, adicionalNoturno, comissoes, outrosAdicionais, currentStep]);

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return tipoRescisao !== null;
      case 2:
        return dataAdmissao !== null && dataDemissao !== null && salarioBruto > 0;
      case 3:
        return tipoAvisoPrevio !== null;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const handleNext = async () => {
    if (currentStep === 4) {
      if (!canCalculate) {
        setShowUpgradeModal(true);
        toast.error('Limite diário atingido', {
          description: 'Assine o plano PRO para cálculos ilimitados.',
        });
        return;
      }

      const dados: DadosRescisao = {
        tipoRescisao: tipoRescisao!,
        dataAdmissao: dataAdmissao!,
        dataDemissao: dataDemissao!,
        salarioBruto,
        tipoAvisoPrevio: tipoAvisoPrevio!,
        feriasVencidas,
        periodosFeriasVencidas,
        dependentes,
        mediaHorasExtras,
        adicionalNoturno,
        comissoes,
        outrosAdicionais,
      };

      try {
        const { resultado: result, engineVersion, source } = await calcular(dados);
        setResultado(result);
        setDadosOriginais(dados);
        setEngineInfo({ version: engineVersion, source });
        incrementCalculation();
        
        if (source === 'server') {
          toast.success('Cálculo realizado com sucesso', {
            description: `Engine v${engineVersion} • Validado no servidor`,
          });
        }
      } catch (err) {
        toast.error('Erro ao calcular', {
          description: 'Verifique os dados informados e tente novamente.',
        });
        return;
      }
    }
    setCurrentStep((prev) => Math.min(prev + 1, 5));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleRecalcular = () => {
    setCurrentStep(1);
    setResultado(null);
    setEngineInfo(null);
    setTipoRescisao(null);
    setDataAdmissao(null);
    setDataDemissao(null);
    setSalarioBruto(0);
    setTipoAvisoPrevio(null);
    setFeriasVencidas(false);
    setPeriodosFeriasVencidas(1);
    setDependentes(0);
    setMediaHorasExtras(0);
    setAdicionalNoturno(0);
    setComissoes(0);
    setOutrosAdicionais(0);
    setRestoredFromSave(false);
    clear();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <CalculationLimitBanner />
      <StepIndicator steps={steps} currentStep={currentStep} />

      <Card className="p-6 md:p-8 shadow-card">
        {currentStep === 1 && (
          <TipoRescisaoStep
            value={tipoRescisao}
            onChange={setTipoRescisao}
          />
        )}

        {currentStep === 2 && (
          <DadosContratoStep
            dataAdmissao={dataAdmissao}
            dataDemissao={dataDemissao}
            salarioBruto={salarioBruto}
            onDataAdmissaoChange={(date) => setDataAdmissao(date || null)}
            onDataDemissaoChange={(date) => setDataDemissao(date || null)}
            onSalarioChange={setSalarioBruto}
          />
        )}

        {currentStep === 3 && tipoRescisao && (
          <AvisoPrevioStep
            tipoRescisao={tipoRescisao}
            value={tipoAvisoPrevio}
            onChange={setTipoAvisoPrevio}
          />
        )}

        {currentStep === 4 && (
          <DadosAdicionaisStep
            dependentes={dependentes}
            feriasVencidas={feriasVencidas}
            periodosFeriasVencidas={periodosFeriasVencidas}
            mediaHorasExtras={mediaHorasExtras}
            adicionalNoturno={adicionalNoturno}
            comissoes={comissoes}
            outrosAdicionais={outrosAdicionais}
            onDependentesChange={setDependentes}
            onFeriasVencidasChange={setFeriasVencidas}
            onPeriodosFeriasChange={setPeriodosFeriasVencidas}
            onMediaHorasExtrasChange={setMediaHorasExtras}
            onAdicionalNoturnoChange={setAdicionalNoturno}
            onComissoesChange={setComissoes}
            onOutrosAdicionaisChange={setOutrosAdicionais}
          />
        )}

        {currentStep === 5 && resultado && tipoRescisao && (
          <ResultadoStep
            resultado={resultado}
            tipoRescisao={tipoRescisao}
            onRecalcular={handleRecalcular}
            engineInfo={engineInfo}
            dadosOriginais={dadosOriginais || undefined}
          />
        )}

        {/* Navigation */}
        {currentStep < 5 && (
          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 1}
              className={cn(currentStep === 1 && 'invisible')}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>

            <Button
              onClick={handleNext}
              disabled={!canProceed() || isCalculating}
              className="gradient-primary"
            >
              {isCalculating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Calculando...
                </>
              ) : currentStep === 4 ? (
                <>
                  <CalcIcon className="w-4 h-4 mr-2" />
                  Calcular
                </>
              ) : (
                <>
                  Próximo
                  <ChevronRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
