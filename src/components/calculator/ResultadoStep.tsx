import { ResultadoCalculo, TipoRescisao, DadosRescisao } from '@/types/rescisao';
import { formatarMoeda } from '@/utils/calculoRescisao';
import { exportarResultadoPDF } from '@/utils/pdfExport';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DetailedReport } from '@/components/premium/DetailedReport';
import { ComparativeAnalysis } from '@/components/premium/ComparativeAnalysis';
import { JurimetricsAnalysis } from '@/components/premium/JurimetricsAnalysis';
import { BlockchainRegistration } from '@/components/blockchain/BlockchainRegistration';
import { usePremium } from '@/hooks/usePremium';
import { 
  Download, 
  RefreshCw, 
  TrendingUp, 
  TrendingDown,
  Info,
  Clock,
  Shield,
  Server,
  HelpCircle,
  Crown,
} from 'lucide-react';

interface ResultadoStepProps {
  resultado: ResultadoCalculo;
  tipoRescisao: TipoRescisao;
  onRecalcular: () => void;
  engineInfo?: { version: string; source: string } | null;
  dadosOriginais?: DadosRescisao;
}

const tipoRescisaoLabels: Record<TipoRescisao, string> = {
  sem_justa_causa: 'Demissão sem Justa Causa',
  justa_causa: 'Demissão por Justa Causa',
  pedido_demissao: 'Pedido de Demissão',
  acordo_mutuo: 'Acordo entre as Partes',
  fim_contrato_experiencia: 'Fim do Contrato de Experiência',
};

const tooltips: Record<string, string> = {
  saldoSalario: 'Valor proporcional aos dias trabalhados no mês da rescisão. Calculado como (salário / 30) × dias trabalhados.',
  avisoPrevio: 'Indenização devida quando o empregador dispensa o cumprimento do aviso. Base: 30 dias + 3 dias por ano trabalhado (máximo 90 dias). Art. 487 CLT e Lei 12.506/11.',
  decimoTerceiro: 'Proporção do 13º salário referente aos meses trabalhados no ano da rescisão. Cada mês com 15+ dias trabalhados conta como 1/12 avo. Art. 3º da Lei 4.090/62.',
  feriasVencidas: 'Férias que já completaram o período aquisitivo (12 meses) mas não foram gozadas. Devem ser pagas em dobro se vencidas há mais de 12 meses. Art. 137 CLT.',
  feriasProporcionais: 'Férias proporcionais ao período aquisitivo incompleto. Calculado por avos (meses trabalhados / 12). Art. 146 CLT.',
  tercoConstitucional: 'Adicional obrigatório de 1/3 sobre o valor das férias (vencidas + proporcionais). Direito garantido pelo Art. 7º, XVII da Constituição Federal.',
  fgts: 'Depósito de 8% sobre a remuneração do mês da rescisão. O empregador deve depositar na conta vinculada do FGTS. Art. 15 da Lei 8.036/90.',
  fgtsAvisoPrevio: 'FGTS de 8% incidente sobre o valor do aviso prévio indenizado. Deve ser depositado juntamente com o FGTS rescisório.',
  multaFgts: 'Multa rescisória de 40% sobre o saldo total do FGTS (sem justa causa) ou 20% (acordo mútuo). Art. 18 da Lei 8.036/90 e Art. 484-A CLT.',
  inss: 'Contribuição previdenciária calculada de forma progressiva sobre o saldo de salário e 13º. Tabela INSS com alíquotas de 7,5% a 14%.',
  irrf: 'Imposto de Renda Retido na Fonte calculado sobre a base tributável (salário - INSS - dependentes). Férias e FGTS são isentos.',
  seguroDesemprego: 'Benefício pago ao trabalhador demitido sem justa causa. O número de parcelas depende do tempo trabalhado e quantas vezes já recebeu o benefício.',
};

function VerbaTooltip({ tooltipKey, children }: { tooltipKey: string; children: React.ReactNode }) {
  const tip = tooltips[tooltipKey];
  if (!tip) return <>{children}</>;
  
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center gap-1.5 cursor-help">
            {children}
            <HelpCircle className="w-3.5 h-3.5 text-muted-foreground/60 flex-shrink-0" />
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs text-xs leading-relaxed">
          <p>{tip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function ResultadoStep({ resultado, tipoRescisao, onRecalcular, engineInfo, dadosOriginais }: ResultadoStepProps) {
  const { features, setShowUpgradeModal } = usePremium();

  const handleExportPDF = () => {
    exportarResultadoPDF(resultado, tipoRescisao);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-display font-bold text-foreground">
          Resultado da Simulação
        </h2>
        <p className="text-muted-foreground mt-2">
          {tipoRescisaoLabels[tipoRescisao]}
        </p>
        {engineInfo && (
          <div className="flex items-center justify-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs gap-1">
              <Server className="w-3 h-3" />
              Engine v{engineInfo.version}
            </Badge>
            {engineInfo.source === 'server' && (
              <Badge variant="secondary" className="text-xs gap-1">
                <Shield className="w-3 h-3" />
                Validado no servidor
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Tempo de Serviço */}
      <Card className="p-4 bg-accent/50">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-primary" />
          <div>
            <span className="text-sm text-muted-foreground">Tempo de Serviço:</span>
            <span className="ml-2 font-semibold">
              {resultado.tempoServicoAnos} anos, {resultado.tempoServicoMeses} meses e {resultado.tempoServicoDias} dias
            </span>
          </div>
        </div>
      </Card>

      {/* Valor Líquido Principal - DESTAQUE */}
      <Card className="p-8 gradient-primary text-primary-foreground shadow-elevated relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
        <div className="text-center relative">
          <p className="text-sm opacity-90 mb-1 uppercase tracking-wider font-medium">Valor Líquido Estimado</p>
          <p className="text-5xl md:text-6xl font-display font-bold tracking-tight animate-scale-in">
            {formatarMoeda(resultado.valorLiquido)}
          </p>
          <p className="text-xs opacity-75 mt-3">
            Verbas: {formatarMoeda(resultado.totalVerbas)} − Descontos: {formatarMoeda(resultado.totalDeducoes)}
          </p>
        </div>
      </Card>

      {/* Resumo Rápido */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-success" />
            <span className="text-sm text-muted-foreground">Total Verbas</span>
          </div>
          <p className="text-xl font-bold text-success">
            {formatarMoeda(resultado.totalVerbas)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-destructive" />
            <span className="text-sm text-muted-foreground">Total Descontos</span>
          </div>
          <p className="text-xl font-bold text-destructive">
            {formatarMoeda(resultado.totalDeducoes)}
          </p>
        </Card>
      </div>

      {/* Detalhamento */}
      <Accordion type="single" collapsible className="space-y-2" defaultValue="verbas">
        {/* Verbas Rescisórias */}
        <AccordionItem value="verbas" className="border rounded-lg px-4">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="font-semibold">Verbas Rescisórias</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center">
                <VerbaTooltip tooltipKey="saldoSalario">
                  <span className="text-muted-foreground">Saldo de Salário</span>
                </VerbaTooltip>
                <span className="font-medium">{formatarMoeda(resultado.saldoSalario)}</span>
              </div>
              
              {resultado.avisoPrevioIndenizado > 0 && (
                <div className="flex justify-between items-center">
                  <VerbaTooltip tooltipKey="avisoPrevio">
                    <span className="text-muted-foreground">
                      Aviso Prévio Indenizado ({resultado.diasAvisoPrevio} dias)
                    </span>
                  </VerbaTooltip>
                  <span className="font-medium">{formatarMoeda(resultado.avisoPrevioIndenizado)}</span>
                </div>
              )}
              
              {resultado.decimoTerceiroProporcional > 0 && (
                <div className="flex justify-between items-center">
                  <VerbaTooltip tooltipKey="decimoTerceiro">
                    <span className="text-muted-foreground">
                      13º Proporcional ({resultado.avosDecimoTerceiro}/12 avos)
                    </span>
                  </VerbaTooltip>
                  <span className="font-medium">{formatarMoeda(resultado.decimoTerceiroProporcional)}</span>
                </div>
              )}
              
              {resultado.feriasVencidas > 0 && (
                <div className="flex justify-between items-center">
                  <VerbaTooltip tooltipKey="feriasVencidas">
                    <span className="text-muted-foreground">Férias Vencidas</span>
                  </VerbaTooltip>
                  <span className="font-medium">{formatarMoeda(resultado.feriasVencidas)}</span>
                </div>
              )}
              
              {resultado.feriasProporcionais > 0 && (
                <div className="flex justify-between items-center">
                  <VerbaTooltip tooltipKey="feriasProporcionais">
                    <span className="text-muted-foreground">
                      Férias Proporcionais ({resultado.avosFeriasProporcionais}/12 avos)
                    </span>
                  </VerbaTooltip>
                  <span className="font-medium">{formatarMoeda(resultado.feriasProporcionais)}</span>
                </div>
              )}
              
              {resultado.tercoConstitucional > 0 && (
                <div className="flex justify-between items-center">
                  <VerbaTooltip tooltipKey="tercoConstitucional">
                    <span className="text-muted-foreground">1/3 Constitucional</span>
                  </VerbaTooltip>
                  <span className="font-medium">{formatarMoeda(resultado.tercoConstitucional)}</span>
                </div>
              )}

              <Separator />
              
              <div className="flex justify-between items-center">
                <VerbaTooltip tooltipKey="fgts">
                  <span className="text-muted-foreground">FGTS do Mês</span>
                </VerbaTooltip>
                <span className="font-medium">{formatarMoeda(resultado.fgtsDepositoMes)}</span>
              </div>
              
              {resultado.fgtsAvisoPrevio > 0 && (
                <div className="flex justify-between items-center">
                  <VerbaTooltip tooltipKey="fgtsAvisoPrevio">
                    <span className="text-muted-foreground">FGTS s/ Aviso Prévio</span>
                  </VerbaTooltip>
                  <span className="font-medium">{formatarMoeda(resultado.fgtsAvisoPrevio)}</span>
                </div>
              )}
              
              {resultado.multaFgts > 0 && (
                <div className="flex justify-between items-center">
                  <VerbaTooltip tooltipKey="multaFgts">
                    <span className="text-muted-foreground">
                      Multa FGTS ({tipoRescisao === 'acordo_mutuo' ? '20%' : '40%'})
                    </span>
                  </VerbaTooltip>
                  <span className="font-medium">{formatarMoeda(resultado.multaFgts)}</span>
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Deduções */}
        <AccordionItem value="deducoes" className="border rounded-lg px-4">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <span className="font-semibold">Deduções</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center">
                <VerbaTooltip tooltipKey="inss">
                  <span className="text-muted-foreground">INSS</span>
                </VerbaTooltip>
                <span className="font-medium text-destructive">- {formatarMoeda(resultado.inss)}</span>
              </div>
              <div className="flex justify-between items-center">
                <VerbaTooltip tooltipKey="irrf">
                  <span className="text-muted-foreground">IRRF</span>
                </VerbaTooltip>
                <span className="font-medium text-destructive">- {formatarMoeda(resultado.irrf)}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Informações Importantes */}
        <AccordionItem value="info" className="border rounded-lg px-4">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-info" />
              <span className="font-semibold">Informações Importantes</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 pt-2 text-sm text-muted-foreground">
              <div>
                <h4 className="font-medium text-foreground mb-1">Saldo de FGTS Estimado</h4>
                <p>{formatarMoeda(resultado.saldoFgtsEstimado)}</p>
                <p className="text-xs mt-1">
                  Este valor é uma estimativa. Consulte seu extrato do FGTS para o valor exato.
                </p>
              </div>
              
              {resultado.parcelasSeguroDesemprego > 0 && (
                <div>
                  <VerbaTooltip tooltipKey="seguroDesemprego">
                    <h4 className="font-medium text-foreground mb-1">Seguro-Desemprego</h4>
                  </VerbaTooltip>
                  <p>Você pode ter direito a {resultado.parcelasSeguroDesemprego} parcelas de seguro-desemprego.</p>
                  <p className="text-xs mt-1">
                    Sujeito às regras do programa e verificação dos requisitos.
                  </p>
                </div>
              )}
              
              <div>
                <h4 className="font-medium text-foreground mb-1">Prazo de Pagamento</h4>
                <p>
                  O empregador tem até 10 dias corridos após o término do contrato para efetuar o pagamento da rescisão.
                </p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Relatório Detalhado com IA */}
      <DetailedReport resultado={resultado} tipoRescisao={tipoRescisao} />

      {/* Análise Jurimetrica */}
      <JurimetricsAnalysis resultado={resultado} tipoRescisao={tipoRescisao} />

      {/* Análise Comparativa */}
      {dadosOriginais && (
        <ComparativeAnalysis
          resultado={resultado}
          tipoRescisao={tipoRescisao}
          dadosOriginais={dadosOriginais}
        />
      )}

      {/* Registro Blockchain + QR Code */}
      <BlockchainRegistration resultado={resultado} tipoRescisao={tipoRescisao} />

      {/* Aviso Legal */}
      <Card className="p-4 bg-warning/10 border-warning/30">
        <div className="flex gap-3">
          <Shield className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-foreground mb-1">Importante</p>
            <p className="text-muted-foreground">
              Este é um cálculo estimado baseado nas informações fornecidas e na legislação vigente. 
              O valor final pode variar conforme acordos coletivos, benefícios e outras particularidades do contrato.
              Consulte um advogado trabalhista ou contador para uma análise completa.
            </p>
          </div>
        </div>
      </Card>

      {/* Ações */}
      <div className="flex gap-3 pt-4">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onRecalcular}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Novo Cálculo
        </Button>
        <Button
          className="flex-1 gradient-primary"
          onClick={handleExportPDF}
        >
          <Download className="w-4 h-4 mr-2" />
          Exportar PDF
        </Button>
      </div>

      {/* Premium PDF CTA */}
      {!features.advancedPDF && (
        <Button
          variant="outline"
          className="w-full border-secondary/40 text-secondary-foreground hover:bg-secondary/10"
          onClick={() => setShowUpgradeModal(true)}
        >
          <Crown className="w-4 h-4 mr-1.5 text-secondary" />
          PDF Avançado com logo e branding • PRO
        </Button>
      )}
    </div>
  );
}
