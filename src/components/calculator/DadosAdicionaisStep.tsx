import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { 
  Users, 
  Palmtree, 
  Clock, 
  Moon, 
  BadgeDollarSign,
  Plus 
} from 'lucide-react';

interface DadosAdicionaisStepProps {
  dependentes: number;
  feriasVencidas: boolean;
  periodosFeriasVencidas: number;
  mediaHorasExtras: number;
  adicionalNoturno: number;
  comissoes: number;
  outrosAdicionais: number;
  onDependentesChange: (value: number) => void;
  onFeriasVencidasChange: (value: boolean) => void;
  onPeriodosFeriasChange: (value: number) => void;
  onMediaHorasExtrasChange: (value: number) => void;
  onAdicionalNoturnoChange: (value: number) => void;
  onComissoesChange: (value: number) => void;
  onOutrosAdicionaisChange: (value: number) => void;
}

export function DadosAdicionaisStep({
  dependentes,
  feriasVencidas,
  periodosFeriasVencidas,
  mediaHorasExtras,
  adicionalNoturno,
  comissoes,
  outrosAdicionais,
  onDependentesChange,
  onFeriasVencidasChange,
  onPeriodosFeriasChange,
  onMediaHorasExtrasChange,
  onAdicionalNoturnoChange,
  onComissoesChange,
  onOutrosAdicionaisChange,
}: DadosAdicionaisStepProps) {
  const formatCurrency = (value: number) => {
    if (value === 0) return '';
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handleCurrencyChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    onChange: (value: number) => void
  ) => {
    const value = e.target.value.replace(/\D/g, '');
    onChange(Number(value) / 100);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-display font-bold text-foreground">
          Informações Adicionais
        </h2>
        <p className="text-muted-foreground mt-2">
          Preencha os dados complementares para um cálculo mais preciso
        </p>
      </div>

      <div className="grid gap-4">
        {/* Dependentes */}
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-accent">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <Label className="font-medium">Número de Dependentes</Label>
              <p className="text-xs text-muted-foreground">
                Para cálculo de IRRF e salário-família
              </p>
            </div>
            <Input
              type="number"
              min="0"
              max="10"
              value={dependentes}
              onChange={(e) => onDependentesChange(Number(e.target.value))}
              className="w-20 text-center"
            />
          </div>
        </Card>

        {/* Férias Vencidas */}
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-accent">
              <Palmtree className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <Label className="font-medium">Possui Férias Vencidas?</Label>
              <p className="text-xs text-muted-foreground">
                Períodos de férias não gozados
              </p>
            </div>
            <Switch
              checked={feriasVencidas}
              onCheckedChange={onFeriasVencidasChange}
            />
          </div>
          {feriasVencidas && (
            <div className="mt-4 pt-4 border-t">
              <Label className="text-sm text-muted-foreground">
                Quantos períodos vencidos?
              </Label>
              <Input
                type="number"
                min="1"
                max="3"
                value={periodosFeriasVencidas}
                onChange={(e) => onPeriodosFeriasChange(Number(e.target.value))}
                className="w-20 mt-2"
              />
            </div>
          )}
        </Card>

        {/* Adicionais */}
        <div className="space-y-3">
          <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
            Médias dos últimos 12 meses (opcional)
          </h3>

          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <Label className="font-medium">Média de Horas Extras</Label>
              </div>
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  R$
                </span>
                <Input
                  type="text"
                  placeholder="0,00"
                  value={formatCurrency(mediaHorasExtras)}
                  onChange={(e) => handleCurrencyChange(e, onMediaHorasExtrasChange)}
                  className="pl-9"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent">
                <Moon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <Label className="font-medium">Adicional Noturno</Label>
              </div>
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  R$
                </span>
                <Input
                  type="text"
                  placeholder="0,00"
                  value={formatCurrency(adicionalNoturno)}
                  onChange={(e) => handleCurrencyChange(e, onAdicionalNoturnoChange)}
                  className="pl-9"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent">
                <BadgeDollarSign className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <Label className="font-medium">Comissões</Label>
              </div>
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  R$
                </span>
                <Input
                  type="text"
                  placeholder="0,00"
                  value={formatCurrency(comissoes)}
                  onChange={(e) => handleCurrencyChange(e, onComissoesChange)}
                  className="pl-9"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent">
                <Plus className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <Label className="font-medium">Outros Adicionais</Label>
              </div>
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  R$
                </span>
                <Input
                  type="text"
                  placeholder="0,00"
                  value={formatCurrency(outrosAdicionais)}
                  onChange={(e) => handleCurrencyChange(e, onOutrosAdicionaisChange)}
                  className="pl-9"
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
