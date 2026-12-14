import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Calculator, AlertCircle, CheckCircle2, Info, ArrowLeft } from 'lucide-react';
import { calcularSeguroDesemprego, ResultadoSeguroDesemprego, TABELA_SEGURO_DESEMPREGO_2024 } from '@/utils/seguroDesemprego';
import { formatarMoeda } from '@/utils/calculoRescisao';

export function SeguroDesempregoCalculator() {
  const [salarioMedio, setSalarioMedio] = useState('');
  const [mesesTrabalhados, setMesesTrabalhados] = useState('');
  const [solicitacoesAnteriores, setSolicitacoesAnteriores] = useState('0');
  const [resultado, setResultado] = useState<ResultadoSeguroDesemprego | null>(null);

  const handleCalcular = () => {
    const dados = {
      salarioMedio: parseFloat(salarioMedio) || 0,
      mesesTrabalhados: parseInt(mesesTrabalhados) || 0,
      solicitacoesAnteriores: parseInt(solicitacoesAnteriores),
    };
    
    const result = calcularSeguroDesemprego(dados);
    setResultado(result);
  };

  const handleReset = () => {
    setSalarioMedio('');
    setMesesTrabalhados('');
    setSolicitacoesAnteriores('0');
    setResultado(null);
  };

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/\D/g, '');
    const number = parseInt(numericValue) / 100;
    if (isNaN(number)) return '';
    return number.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleSalarioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrency(e.target.value);
    setSalarioMedio(formatted);
  };

  const parseSalario = (value: string): number => {
    return parseFloat(value.replace(/\./g, '').replace(',', '.')) || 0;
  };

  if (resultado) {
    return (
      <Card className="p-6 md:p-8 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-secondary text-primary">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold">Resultado do Seguro-Desemprego</h2>
            <p className="text-sm text-muted-foreground">Valores estimados para 2024</p>
          </div>
        </div>

        {resultado.temDireito ? (
          <div className="space-y-6">
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Você tem direito ao Seguro-Desemprego!</strong>
              </AlertDescription>
            </Alert>

            <div className="grid gap-4">
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                <p className="text-sm text-muted-foreground mb-1">Valor de cada parcela</p>
                <p className="text-3xl font-bold text-primary">
                  {formatarMoeda(resultado.valorParcela)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-muted">
                  <p className="text-sm text-muted-foreground mb-1">Número de parcelas</p>
                  <p className="text-2xl font-bold">{resultado.numeroParcelas}</p>
                </div>
                <div className="p-4 rounded-xl bg-muted">
                  <p className="text-sm text-muted-foreground mb-1">Valor total estimado</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatarMoeda(resultado.valorTotal)}
                  </p>
                </div>
              </div>
            </div>

            <Card className="p-4 bg-accent/50">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                Detalhamento do Cálculo
              </h4>
              <div className="text-sm space-y-1 text-muted-foreground">
                <p><strong>Faixa aplicada:</strong> {resultado.detalhamento.faixaUsada}</p>
                <p><strong>Cálculo:</strong> {resultado.detalhamento.calculoDetalhado}</p>
              </div>
            </Card>

            <Card className="p-4">
              <h4 className="font-semibold mb-3">Tabela de Referência 2024</h4>
              <div className="text-sm space-y-2">
                <div className="flex justify-between py-2 border-b">
                  <span>Até R$ {TABELA_SEGURO_DESEMPREGO_2024.faixa1.limite.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  <span className="text-muted-foreground">Salário médio × 0,80</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>De R$ {TABELA_SEGURO_DESEMPREGO_2024.faixa1.limite.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} a R$ {TABELA_SEGURO_DESEMPREGO_2024.faixa2.limite.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  <span className="text-muted-foreground">Excedente × 0,50 + R$ 1.633,11</span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Acima de R$ {TABELA_SEGURO_DESEMPREGO_2024.faixa2.limite.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  <span className="text-muted-foreground">Valor fixo: R$ {TABELA_SEGURO_DESEMPREGO_2024.faixa3.valorFixo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <Alert variant="destructive">
            <AlertCircle className="h-5 w-5" />
            <AlertDescription>
              <strong>Você não tem direito ao Seguro-Desemprego</strong>
              <p className="mt-2">{resultado.mensagemErro}</p>
            </AlertDescription>
          </Alert>
        )}

        <Button onClick={handleReset} className="w-full mt-6" variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Fazer Novo Cálculo
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 md:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-secondary text-primary">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold">Calculadora de Seguro-Desemprego</h2>
          <p className="text-sm text-muted-foreground">Calcule o valor estimado das suas parcelas</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="salarioMedio">Média dos últimos 3 salários (R$)</Label>
          <Input
            id="salarioMedio"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={salarioMedio}
            onChange={handleSalarioChange}
            className="text-lg"
          />
          <p className="text-xs text-muted-foreground">
            Some os 3 últimos salários e divida por 3
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="mesesTrabalhados">Meses trabalhados nos últimos 18 meses</Label>
          <Input
            id="mesesTrabalhados"
            type="number"
            inputMode="numeric"
            min="0"
            max="18"
            placeholder="Ex: 12"
            value={mesesTrabalhados}
            onChange={(e) => setMesesTrabalhados(e.target.value)}
            className="text-lg"
          />
        </div>

        <div className="space-y-3">
          <Label>Quantas vezes você já recebeu o Seguro-Desemprego?</Label>
          <RadioGroup
            value={solicitacoesAnteriores}
            onValueChange={setSolicitacoesAnteriores}
            className="space-y-2"
          >
            <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <RadioGroupItem value="0" id="primeira" />
              <Label htmlFor="primeira" className="flex-1 cursor-pointer">
                <span className="font-medium">Primeira vez</span>
                <p className="text-xs text-muted-foreground">Nunca recebi o benefício</p>
              </Label>
            </div>
            <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <RadioGroupItem value="1" id="segunda" />
              <Label htmlFor="segunda" className="flex-1 cursor-pointer">
                <span className="font-medium">Segunda vez</span>
                <p className="text-xs text-muted-foreground">Já recebi 1 vez</p>
              </Label>
            </div>
            <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <RadioGroupItem value="2" id="terceira" />
              <Label htmlFor="terceira" className="flex-1 cursor-pointer">
                <span className="font-medium">Terceira vez ou mais</span>
                <p className="text-xs text-muted-foreground">Já recebi 2 ou mais vezes</p>
              </Label>
            </div>
          </RadioGroup>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            O Seguro-Desemprego é pago a trabalhadores dispensados <strong>sem justa causa</strong>. 
            Quem pede demissão ou é demitido por justa causa não tem direito ao benefício.
          </AlertDescription>
        </Alert>

        <Button 
          onClick={handleCalcular} 
          className="w-full h-12"
          disabled={!salarioMedio || !mesesTrabalhados}
        >
          <Calculator className="w-5 h-5 mr-2" />
          Calcular Seguro-Desemprego
        </Button>
      </div>
    </Card>
  );
}
