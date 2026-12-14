import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { DocumentScanner } from '@/components/scanner/DocumentScanner';
import { useAuth } from '@/hooks/useAuth';

interface DadosContratoStepProps {
  dataAdmissao: Date | null;
  dataDemissao: Date | null;
  salarioBruto: number;
  onDataAdmissaoChange: (date: Date | undefined) => void;
  onDataDemissaoChange: (date: Date | undefined) => void;
  onSalarioChange: (value: number) => void;
}

export function DadosContratoStep({
  dataAdmissao,
  dataDemissao,
  salarioBruto,
  onDataAdmissaoChange,
  onDataDemissaoChange,
  onSalarioChange,
}: DadosContratoStepProps) {
  const { user } = useAuth();

  const handleSalarioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    onSalarioChange(Number(value) / 100);
  };

  const formatSalarioDisplay = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleScannedData = (data: {
    salarioBase?: number;
    dataAdmissao?: string;
    dataDemissao?: string;
  }) => {
    if (data.salarioBase) {
      onSalarioChange(data.salarioBase);
    }
    if (data.dataAdmissao) {
      try {
        onDataAdmissaoChange(parseISO(data.dataAdmissao));
      } catch (e) {
        console.error('Error parsing admission date:', e);
      }
    }
    if (data.dataDemissao) {
      try {
        onDataDemissaoChange(parseISO(data.dataDemissao));
      } catch (e) {
        console.error('Error parsing dismissal date:', e);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-display font-bold text-foreground">
          Dados do Contrato
        </h2>
        <p className="text-muted-foreground mt-2">
          Informe as datas e o salário do contrato de trabalho
        </p>
      </div>

      {/* Document Scanner - only show if user is logged in */}
      {user && (
        <DocumentScanner 
          documentType="holerite" 
          onDataExtracted={handleScannedData}
        />
      )}

      <div className="grid gap-6">
        {/* Data de Admissão */}
        <div className="space-y-2">
          <Label htmlFor="dataAdmissao" className="text-sm font-medium">
            Data de Admissão
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal h-12',
                  !dataAdmissao && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dataAdmissao ? (
                  format(dataAdmissao, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                ) : (
                  <span>Selecione a data</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dataAdmissao || undefined}
                onSelect={onDataAdmissaoChange}
                disabled={(date) => date > new Date()}
                initialFocus
                locale={ptBR}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Data de Demissão */}
        <div className="space-y-2">
          <Label htmlFor="dataDemissao" className="text-sm font-medium">
            Data de Demissão
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal h-12',
                  !dataDemissao && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dataDemissao ? (
                  format(dataDemissao, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                ) : (
                  <span>Selecione a data</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dataDemissao || undefined}
                onSelect={onDataDemissaoChange}
                disabled={(date) => dataAdmissao ? date < dataAdmissao : false}
                initialFocus
                locale={ptBR}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Salário Bruto */}
        <div className="space-y-2">
          <Label htmlFor="salarioBruto" className="text-sm font-medium">
            Último Salário Bruto
          </Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
              R$
            </span>
            <Input
              id="salarioBruto"
              type="text"
              placeholder="0,00"
              value={salarioBruto > 0 ? formatSalarioDisplay(salarioBruto).replace('R$', '').trim() : ''}
              onChange={handleSalarioChange}
              className="pl-12 h-12 text-lg font-semibold"
            />
          </div>
          {salarioBruto > 0 && salarioBruto < 1518 && (
            <p className="text-xs text-destructive font-medium">
              ⚠ O valor informado é inferior ao salário mínimo vigente (R$ 1.518,00).
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Informe o valor bruto (antes dos descontos)
          </p>
        </div>

        {/* Validation warnings */}
        {dataAdmissao && dataDemissao && dataDemissao <= dataAdmissao && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive font-medium">
              ⚠ A data de demissão deve ser posterior à data de admissão.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
