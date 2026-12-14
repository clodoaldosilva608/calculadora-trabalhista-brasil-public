import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Home, Calculator, ArrowLeft, Info, CheckCircle2 } from 'lucide-react';
import { calcularRescisaoDomestico, DadosDomestico, ResultadoDomestico } from '@/utils/calculoDomestico';
import { formatarMoeda } from '@/utils/calculoRescisao';

export function DomesticoCalculator() {
  const [step, setStep] = useState(1);
  const [resultado, setResultado] = useState<ResultadoDomestico | null>(null);
  
  const [salarioBruto, setSalarioBruto] = useState('');
  const [dataAdmissao, setDataAdmissao] = useState('');
  const [dataDemissao, setDataDemissao] = useState('');
  const [tipoRescisao, setTipoRescisao] = useState<DadosDomestico['tipoRescisao']>('sem_justa_causa');
  const [tipoAvisoPrevio, setTipoAvisoPrevio] = useState<DadosDomestico['tipoAvisoPrevio']>('indenizado');
  const [feriasVencidas, setFeriasVencidas] = useState(false);
  const [periodosFeriasVencidas, setPeriodosFeriasVencidas] = useState('1');

  const handleCalcular = () => {
    const dados: DadosDomestico = {
      dataAdmissao: new Date(dataAdmissao),
      dataDemissao: new Date(dataDemissao),
      salarioBruto: parseFloat(salarioBruto.replace(/\./g, '').replace(',', '.')) || 0,
      tipoRescisao,
      tipoAvisoPrevio,
      feriasVencidas,
      periodosFeriasVencidas: parseInt(periodosFeriasVencidas) || 1,
      valeTransporte: 0,
      valeAlimentacao: 0,
    };
    
    const result = calcularRescisaoDomestico(dados);
    setResultado(result);
    setStep(3);
  };

  const handleReset = () => {
    setSalarioBruto('');
    setDataAdmissao('');
    setDataDemissao('');
    setTipoRescisao('sem_justa_causa');
    setTipoAvisoPrevio('indenizado');
    setFeriasVencidas(false);
    setPeriodosFeriasVencidas('1');
    setResultado(null);
    setStep(1);
  };

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/\D/g, '');
    const number = parseInt(numericValue) / 100;
    if (isNaN(number)) return '';
    return number.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleSalarioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrency(e.target.value);
    setSalarioBruto(formatted);
  };

  if (resultado && step === 3) {
    return (
      <Card className="p-6 md:p-8 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-secondary text-primary">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold">Resultado - Empregado Doméstico</h2>
            <p className="text-sm text-muted-foreground">
              Tempo de serviço: {resultado.tempoServicoAnos} anos, {resultado.tempoServicoMeses} meses e {resultado.tempoServicoDias} dias
            </p>
          </div>
        </div>

        <Alert className="mb-6 border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CheckCircle2 className="h-5 w-5 text-green-600" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Cálculo realizado com base na LC 150/2015 (Lei dos Domésticos)
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="grid gap-3">
            <div className="flex justify-between py-2 border-b">
              <span>Saldo de Salário</span>
              <span className="font-semibold">{formatarMoeda(resultado.saldoSalario)}</span>
            </div>
            {resultado.avisoPrevioIndenizado > 0 && (
              <div className="flex justify-between py-2 border-b">
                <span>Aviso Prévio ({resultado.diasAvisoPrevio} dias)</span>
                <span className="font-semibold">{formatarMoeda(resultado.avisoPrevioIndenizado)}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-b">
              <span>13º Proporcional ({resultado.avosDecimoTerceiro}/12)</span>
              <span className="font-semibold">{formatarMoeda(resultado.decimoTerceiroProporcional)}</span>
            </div>
            {resultado.feriasVencidas > 0 && (
              <div className="flex justify-between py-2 border-b">
                <span>Férias Vencidas</span>
                <span className="font-semibold">{formatarMoeda(resultado.feriasVencidas)}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-b">
              <span>Férias Proporcionais ({resultado.avosFeriasProporcionais}/12)</span>
              <span className="font-semibold">{formatarMoeda(resultado.feriasProporcionais)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span>1/3 Constitucional</span>
              <span className="font-semibold">{formatarMoeda(resultado.tercoConstitucional)}</span>
            </div>
            {resultado.multaFgts > 0 && (
              <div className="flex justify-between py-2 border-b">
                <span>Multa 40% FGTS</span>
                <span className="font-semibold text-primary">{formatarMoeda(resultado.multaFgts)}</span>
              </div>
            )}
            {resultado.indenizacaoCompensatoria > 0 && (
              <div className="flex justify-between py-2 border-b">
                <span>Indenização Compensatória (3,4%)</span>
                <span className="font-semibold text-primary">{formatarMoeda(resultado.indenizacaoCompensatoria)}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t">
            <div className="flex justify-between py-2 text-destructive">
              <span>(-) INSS</span>
              <span className="font-semibold">{formatarMoeda(resultado.inss)}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Valor Líquido Estimado</span>
              <span className="text-2xl font-bold text-primary">{formatarMoeda(resultado.valorLiquido)}</span>
            </div>
          </div>

          <Card className="p-4 bg-accent/50 mt-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              FGTS Estimado
            </h4>
            <p className="text-sm text-muted-foreground">
              Saldo aproximado: <strong>{formatarMoeda(resultado.fgtsSaldoEstimado)}</strong><br/>
              (Baseado em depósitos de {formatarMoeda(resultado.fgtsDepositoMes)}/mês)
            </p>
          </Card>
        </div>

        <Button onClick={handleReset} className="w-full mt-6" variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Novo Cálculo
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 md:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-secondary text-primary">
          <Home className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold">Calculadora - Empregado Doméstico</h2>
          <p className="text-sm text-muted-foreground">LC 150/2015 - Lei dos Domésticos</p>
        </div>
      </div>

      <Alert className="mb-6">
        <Info className="h-4 w-4" />
        <AlertDescription className="text-sm">
          Esta calculadora considera as regras específicas da <strong>Lei Complementar 150/2015</strong>, 
          incluindo o FGTS obrigatório e a indenização compensatória de 3,4%.
        </AlertDescription>
      </Alert>

      <div className="space-y-6">
        {step === 1 && (
          <>
            <div className="space-y-2">
              <Label htmlFor="salario">Salário Mensal (R$)</Label>
              <Input
                id="salario"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={salarioBruto}
                onChange={handleSalarioChange}
                className="text-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="admissao">Data de Admissão</Label>
                <Input
                  id="admissao"
                  type="date"
                  value={dataAdmissao}
                  onChange={(e) => setDataAdmissao(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="demissao">Data de Demissão</Label>
                <Input
                  id="demissao"
                  type="date"
                  value={dataDemissao}
                  onChange={(e) => setDataDemissao(e.target.value)}
                />
              </div>
            </div>

            <Button 
              onClick={() => setStep(2)} 
              className="w-full"
              disabled={!salarioBruto || !dataAdmissao || !dataDemissao}
            >
              Continuar
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-3">
              <Label>Tipo de Rescisão</Label>
              <RadioGroup value={tipoRescisao} onValueChange={(v) => setTipoRescisao(v as DadosDomestico['tipoRescisao'])}>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                  <RadioGroupItem value="sem_justa_causa" id="sem_justa" />
                  <Label htmlFor="sem_justa" className="flex-1 cursor-pointer">
                    <span className="font-medium">Demissão sem justa causa</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                  <RadioGroupItem value="justa_causa" id="justa" />
                  <Label htmlFor="justa" className="flex-1 cursor-pointer">
                    <span className="font-medium">Demissão por justa causa</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                  <RadioGroupItem value="pedido_demissao" id="pedido" />
                  <Label htmlFor="pedido" className="flex-1 cursor-pointer">
                    <span className="font-medium">Pedido de demissão</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                  <RadioGroupItem value="acordo_mutuo" id="acordo" />
                  <Label htmlFor="acordo" className="flex-1 cursor-pointer">
                    <span className="font-medium">Acordo mútuo</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {tipoRescisao !== 'justa_causa' && tipoRescisao !== 'pedido_demissao' && (
              <div className="space-y-3">
                <Label>Aviso Prévio</Label>
                <RadioGroup value={tipoAvisoPrevio} onValueChange={(v) => setTipoAvisoPrevio(v as DadosDomestico['tipoAvisoPrevio'])}>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                    <RadioGroupItem value="trabalhado" id="trabalhado" />
                    <Label htmlFor="trabalhado" className="cursor-pointer">Trabalhado</Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                    <RadioGroupItem value="indenizado" id="indenizado" />
                    <Label htmlFor="indenizado" className="cursor-pointer">Indenizado</Label>
                  </div>
                </RadioGroup>
              </div>
            )}

            <div className="flex items-center space-x-3 p-3 rounded-lg border">
              <Checkbox
                id="ferias"
                checked={feriasVencidas}
                onCheckedChange={(checked) => setFeriasVencidas(checked as boolean)}
              />
              <Label htmlFor="ferias" className="cursor-pointer">Possui férias vencidas?</Label>
            </div>

            {feriasVencidas && (
              <div className="space-y-2">
                <Label htmlFor="periodos">Quantos períodos de férias vencidas?</Label>
                <Input
                  id="periodos"
                  type="number"
                  min="1"
                  max="3"
                  value={periodosFeriasVencidas}
                  onChange={(e) => setPeriodosFeriasVencidas(e.target.value)}
                />
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Voltar
              </Button>
              <Button onClick={handleCalcular} className="flex-1">
                <Calculator className="w-4 h-4 mr-2" />
                Calcular
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
