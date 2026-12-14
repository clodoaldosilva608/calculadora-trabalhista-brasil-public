import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Scale, CheckCircle, Gavel, FileText, Clock, Calculator } from 'lucide-react';
import { toast } from 'sonner';

interface LawyerSignupCardProps {
  onUpgrade: (oabNumber: string, oabState: string) => Promise<{ error: Error | null }>;
}

const brazilianStates = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export function LawyerSignupCard({ onUpgrade }: LawyerSignupCardProps) {
  const [oabNumber, setOabNumber] = useState('');
  const [oabState, setOabState] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const benefits = [
    { icon: Calculator, text: 'Calculadora de Prazos Trabalhistas' },
    { icon: FileText, text: 'Gerador de Petições em PDF' },
    { icon: Clock, text: 'Checklist para Audiências' },
    { icon: Gavel, text: 'Tabelas de INSS/IRRF Atualizadas' }
  ];

  const handleSubmit = async () => {
    if (!oabNumber.trim()) {
      toast.error('Informe o número da OAB');
      return;
    }
    if (!oabState) {
      toast.error('Selecione o estado da OAB');
      return;
    }

    setIsSubmitting(true);
    const { error } = await onUpgrade(oabNumber, oabState);
    setIsSubmitting(false);

    if (error) {
      toast.error('Erro ao ativar conta de advogado');
    } else {
      toast.success('Conta de advogado ativada com sucesso!');
    }
  };

  if (!showForm) {
    return (
      <Card className="border-2 border-dashed border-secondary/40 bg-gradient-to-br from-secondary/5 to-transparent">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-secondary/20 rounded-xl">
              <Scale className="h-8 w-8 text-secondary-foreground" />
            </div>
            <div>
              <CardTitle className="text-xl">É Advogado(a)?</CardTitle>
              <CardDescription>
                Ative ferramentas exclusivas para profissionais do Direito
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <benefit.icon className="h-4 w-4 text-secondary-foreground shrink-0" />
                <span>{benefit.text}</span>
              </div>
            ))}
          </div>

          <Button 
            onClick={() => setShowForm(true)} 
            variant="secondary"
            className="w-full"
          >
            <Gavel className="h-4 w-4 mr-2" />
            Ativar Conta de Advogado
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-secondary/40 bg-gradient-to-br from-secondary/5 to-transparent">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-3 bg-secondary/20 rounded-xl">
            <Scale className="h-8 w-8 text-secondary-foreground" />
          </div>
          <div>
            <CardTitle className="text-xl">Ativar Conta de Advogado</CardTitle>
            <CardDescription>
              Informe seus dados da OAB para desbloquear ferramentas exclusivas
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="oab-number">Número da OAB</Label>
            <Input
              id="oab-number"
              placeholder="Ex: 123456"
              value={oabNumber}
              onChange={(e) => setOabNumber(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="oab-state">Estado</Label>
            <Select value={oabState} onValueChange={setOabState}>
              <SelectTrigger id="oab-state">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {brazilianStates.map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowForm(false)}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? (
              'Ativando...'
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Confirmar
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
