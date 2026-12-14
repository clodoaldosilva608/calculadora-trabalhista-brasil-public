import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { DollarSign, Calculator, TrendingDown, TrendingUp, Info } from 'lucide-react';
import { calcularSalarioLiquido, ResultadoSalarioLiquido } from '@/utils/calculoSalarioLiquido';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function SalarioLiquidoCalculator() {
  const [salarioBruto, setSalarioBruto] = useState('');
  const [numeroDependentes, setNumeroDependentes] = useState('0');
  const [outrasDeducoes, setOutrasDeducoes] = useState('0');
  const [valeTransporte, setValeTransporte] = useState(false);
  const [valeRefeicao, setValeRefeicao] = useState('0');
  const [planoSaude, setPlanoSaude] = useState('0');
  const [outrosBeneficios, setOutrosBeneficios] = useState('0');
  const [resultado, setResultado] = useState<ResultadoSalarioLiquido | null>(null);

  const handleCalcular = () => {
    const dados = {
      salarioBruto: parseFloat(salarioBruto) || 0,
      numeroDependentes: parseInt(numeroDependentes) || 0,
      outrasDeducoes: parseFloat(outrasDeducoes) || 0,
      valeTransporte,
      valeRefeicao: parseFloat(valeRefeicao) || 0,
      planoSaude: parseFloat(planoSaude) || 0,
      outrosBeneficios: parseFloat(outrosBeneficios) || 0,
    };

    if (dados.salarioBruto <= 0) {
      return;
    }

    const result = calcularSalarioLiquido(dados);
    setResultado(result);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Formulário */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Calculadora de Salário Líquido
          </CardTitle>
          <CardDescription>
            Calcule seu salário líquido com INSS, IRRF e benefícios
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Salário Bruto */}
          <div className="space-y-2">
            <Label htmlFor="salario-bruto" className="flex items-center gap-2">
              Salário Bruto (R$)
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Valor total antes dos descontos</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <Input
              id="salario-bruto"
              type="number"
              placeholder="Ex: 5000.00"
              value={salarioBruto}
              onChange={(e) => setSalarioBruto(e.target.value)}
            />
          </div>

          <Separator />

          {/* Deduções */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm text-muted-foreground">Deduções IRRF</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dependentes">Nº de Dependentes</Label>
                <Input
                  id="dependentes"
                  type="number"
                  min="0"
                  value={numeroDependentes}
                  onChange={(e) => setNumeroDependentes(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="outras-deducoes">Outras Deduções (R$)</Label>
                <Input
                  id="outras-deducoes"
                  type="number"
                  placeholder="0.00"
                  value={outrasDeducoes}
                  onChange={(e) => setOutrasDeducoes(e.target.value)}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Benefícios */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm text-muted-foreground">Benefícios</h3>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="vt" className="flex items-center gap-2">
                Vale-Transporte
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Desconto de 6% do salário</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <Switch
                id="vt"
                checked={valeTransporte}
                onCheckedChange={setValeTransporte}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vr">Vale-Refeição (R$)</Label>
                <Input
                  id="vr"
                  type="number"
                  placeholder="0.00"
                  value={valeRefeicao}
                  onChange={(e) => setValeRefeicao(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="plano-saude">Plano de Saúde (R$)</Label>
                <Input
                  id="plano-saude"
                  type="number"
                  placeholder="0.00"
                  value={planoSaude}
                  onChange={(e) => setPlanoSaude(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="outros">Outros Benefícios (R$)</Label>
              <Input
                id="outros"
                type="number"
                placeholder="0.00"
                value={outrosBeneficios}
                onChange={(e) => setOutrosBeneficios(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleCalcular} className="w-full" size="lg">
            <Calculator className="w-4 h-4 mr-2" />
            Calcular Salário Líquido
          </Button>
        </CardContent>
      </Card>

      {/* Resultado */}
      <Card>
        <CardHeader>
          <CardTitle>Resultado do Cálculo</CardTitle>
        </CardHeader>
        <CardContent>
          {resultado ? (
            <div className="space-y-6">
              {/* Valor principal */}
              <div className="text-center p-6 bg-primary/10 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Salário Líquido</p>
                <p className="text-4xl font-bold text-primary">
                  {formatCurrency(resultado.salarioLiquido)}
                </p>
              </div>

              {/* Descontos */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="w-4 h-4 text-destructive" />
                  <h4 className="font-medium">Descontos</h4>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span>INSS</span>
                      <Badge variant="outline" className="text-xs">
                        {resultado.faixaINSS}
                      </Badge>
                    </div>
                    <span className="text-destructive">
                      -{formatCurrency(resultado.inss)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span>IRRF</span>
                      <Badge variant="outline" className="text-xs">
                        {resultado.faixaIRRF}
                      </Badge>
                    </div>
                    <span className="text-destructive">
                      -{formatCurrency(resultado.irrf)}
                    </span>
                  </div>

                  {resultado.descontoVT > 0 && (
                    <div className="flex justify-between">
                      <span>Vale-Transporte (6%)</span>
                      <span className="text-destructive">
                        -{formatCurrency(resultado.descontoVT)}
                      </span>
                    </div>
                  )}

                  <Separator />

                  <div className="flex justify-between font-medium">
                    <span>Total de Descontos</span>
                    <span className="text-destructive">
                      -{formatCurrency(resultado.totalDescontos)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Benefícios */}
              {resultado.totalBeneficios > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-success" />
                    <h4 className="font-medium">Benefícios</h4>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span>Total de Benefícios</span>
                    <span className="text-green-600 dark:text-green-400">
                      +{formatCurrency(resultado.totalBeneficios)}
                    </span>
                  </div>

                  <Separator />

                  <div className="flex justify-between font-medium">
                    <span>Renda Total</span>
                    <span className="text-green-600 dark:text-green-400">
                      {formatCurrency(resultado.rendaTotal)}
                    </span>
                  </div>
                </div>
              )}

              {/* Alíquota efetiva */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Alíquota efetiva de IRRF</span>
                  <span className="font-medium">{resultado.aliquotaEfetivaIRRF}%</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Preencha os dados e clique em calcular</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
