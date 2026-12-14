import { TipoAvisoPrevio, TipoRescisao } from '@/types/rescisao';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Briefcase, Banknote, XCircle, AlertCircle } from 'lucide-react';

interface AvisoPrevioStepProps {
  tipoRescisao: TipoRescisao;
  value: TipoAvisoPrevio | null;
  onChange: (tipo: TipoAvisoPrevio) => void;
}

const opcoes: { tipo: TipoAvisoPrevio; label: string; descricao: string; icon: React.ReactNode }[] = [
  {
    tipo: 'trabalhado',
    label: 'Aviso Prévio Trabalhado',
    descricao: 'O trabalhador cumpriu o período de aviso na empresa',
    icon: <Briefcase className="w-6 h-6" />,
  },
  {
    tipo: 'indenizado',
    label: 'Aviso Prévio Indenizado',
    descricao: 'O empregador dispensou o cumprimento e pagará o valor',
    icon: <Banknote className="w-6 h-6" />,
  },
  {
    tipo: 'nao_aplicavel',
    label: 'Não Aplicável',
    descricao: 'Não houve aviso prévio nesta situação',
    icon: <XCircle className="w-6 h-6" />,
  },
];

export function AvisoPrevioStep({ tipoRescisao, value, onChange }: AvisoPrevioStepProps) {
  const getInfoMessage = () => {
    switch (tipoRescisao) {
      case 'justa_causa':
        return 'Na demissão por justa causa, não há direito ao aviso prévio.';
      case 'pedido_demissao':
        return 'No pedido de demissão, você deve cumprir o aviso ou pode ter desconto.';
      case 'acordo_mutuo':
        return 'No acordo mútuo, o aviso indenizado é pago pela metade (50%).';
      default:
        return null;
    }
  };

  const infoMessage = getInfoMessage();

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-display font-bold text-foreground">
          Aviso Prévio
        </h2>
        <p className="text-muted-foreground mt-2">
          Como foi tratado o período de aviso prévio?
        </p>
      </div>

      {infoMessage && (
        <div className="flex items-start gap-3 p-4 bg-accent rounded-xl mb-4">
          <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
          <p className="text-sm text-accent-foreground">{infoMessage}</p>
        </div>
      )}

      <div className="grid gap-3">
        {opcoes.map((opcao) => {
          const isDisabled = 
            tipoRescisao === 'justa_causa' && opcao.tipo !== 'nao_aplicavel';

          return (
            <Card
              key={opcao.tipo}
              className={cn(
                'p-4 cursor-pointer transition-all duration-200 hover:shadow-card border-2',
                value === opcao.tipo
                  ? 'border-primary bg-accent shadow-card'
                  : 'border-transparent hover:border-primary/30',
                isDisabled && 'opacity-50 cursor-not-allowed hover:border-transparent'
              )}
              onClick={() => !isDisabled && onChange(opcao.tipo)}
            >
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    'p-3 rounded-xl transition-colors',
                    value === opcao.tipo
                      ? 'gradient-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {opcao.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{opcao.label}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {opcao.descricao}
                  </p>
                </div>
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                    value === opcao.tipo
                      ? 'border-primary bg-primary'
                      : 'border-muted-foreground/30'
                  )}
                >
                  {value === opcao.tipo && (
                    <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
