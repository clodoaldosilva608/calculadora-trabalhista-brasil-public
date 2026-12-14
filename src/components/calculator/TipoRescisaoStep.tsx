import { TipoRescisao } from '@/types/rescisao';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  UserX, 
  UserMinus, 
  HandshakeIcon, 
  FileX, 
  Clock 
} from 'lucide-react';

interface TipoRescisaoStepProps {
  value: TipoRescisao | null;
  onChange: (tipo: TipoRescisao) => void;
}

const opcoes: { tipo: TipoRescisao; label: string; descricao: string; icon: React.ReactNode }[] = [
  {
    tipo: 'sem_justa_causa',
    label: 'Demissão sem Justa Causa',
    descricao: 'O empregador demitiu o trabalhador sem motivo grave',
    icon: <UserX className="w-6 h-6" />,
  },
  {
    tipo: 'justa_causa',
    label: 'Demissão por Justa Causa',
    descricao: 'Demissão por falta grave cometida pelo trabalhador',
    icon: <FileX className="w-6 h-6" />,
  },
  {
    tipo: 'pedido_demissao',
    label: 'Pedido de Demissão',
    descricao: 'O trabalhador decidiu sair da empresa',
    icon: <UserMinus className="w-6 h-6" />,
  },
  {
    tipo: 'acordo_mutuo',
    label: 'Acordo entre as Partes',
    descricao: 'Empregador e trabalhador concordam com a rescisão',
    icon: <HandshakeIcon className="w-6 h-6" />,
  },
  {
    tipo: 'fim_contrato_experiencia',
    label: 'Fim do Contrato de Experiência',
    descricao: 'O contrato de experiência chegou ao fim',
    icon: <Clock className="w-6 h-6" />,
  },
];

export function TipoRescisaoStep({ value, onChange }: TipoRescisaoStepProps) {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-display font-bold text-foreground">
          Qual o tipo de rescisão?
        </h2>
        <p className="text-muted-foreground mt-2">
          Selecione como ocorreu o término do contrato de trabalho
        </p>
      </div>

      <div className="grid gap-3">
        {opcoes.map((opcao) => (
          <Card
            key={opcao.tipo}
            className={cn(
              'p-4 cursor-pointer transition-all duration-200 hover:shadow-card border-2',
              value === opcao.tipo
                ? 'border-primary bg-accent shadow-card'
                : 'border-transparent hover:border-primary/30'
            )}
            onClick={() => onChange(opcao.tipo)}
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
        ))}
      </div>
    </div>
  );
}
