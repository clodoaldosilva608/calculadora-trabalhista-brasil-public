import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  Clock, 
  Star, 
  TrendingUp, 
  AlertCircle,
  CheckCircle2,
  Timer
} from 'lucide-react';
import { calcularAposentadoria, DadosAposentadoria, ResultadoAposentadoria, RegraAposentadoria } from '@/utils/calculoAposentadoria';
import { format, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function AposentadoriaCalculator() {
  const [dataNascimento, setDataNascimento] = useState('');
  const [genero, setGenero] = useState<'masculino' | 'feminino'>('masculino');
  const [dataPrimeiroEmprego, setDataPrimeiroEmprego] = useState('');
  const [tempoContribuicaoAnos, setTempoContribuicaoAnos] = useState('');
  const [tempoContribuicaoMeses, setTempoContribuicaoMeses] = useState('');
  const [resultado, setResultado] = useState<ResultadoAposentadoria | null>(null);
  const [erro, setErro] = useState('');

  const handleCalcular = () => {
    setErro('');
    
    if (!dataNascimento || !dataPrimeiroEmprego || !tempoContribuicaoAnos) {
      setErro('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const dados: DadosAposentadoria = {
        dataNascimento: parse(dataNascimento, 'yyyy-MM-dd', new Date()),
        genero,
        dataPrimeiroEmprego: parse(dataPrimeiroEmprego, 'yyyy-MM-dd', new Date()),
        tempoContribuicaoAnos: parseInt(tempoContribuicaoAnos) || 0,
        tempoContribuicaoMeses: parseInt(tempoContribuicaoMeses) || 0,
      };

      const result = calcularAposentadoria(dados);
      setResultado(result);
    } catch (e) {
      setErro('Erro ao calcular. Verifique as datas informadas.');
    }
  };

  const formatarData = (data: Date | null) => {
    if (!data) return 'Não elegível';
    return format(data, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  const renderRegra = (regra: RegraAposentadoria, isBest: boolean) => (
    <Card 
      key={regra.nome} 
      className={`p-4 ${isBest ? 'border-2 border-primary bg-primary/5' : ''} ${regra.elegivel ? 'bg-success/5' : ''}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {isBest && <Star className="w-5 h-5 text-primary fill-primary" />}
          <h4 className="font-semibold text-foreground">{regra.nome}</h4>
        </div>
        {regra.elegivel ? (
          <Badge variant="default" className="bg-success text-success-foreground">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Elegível
          </Badge>
        ) : (
          <Badge variant="secondary">
            <Timer className="w-3 h-3 mr-1" />
            Pendente
          </Badge>
        )}
      </div>
      
      <p className="text-sm text-muted-foreground mb-3">{regra.descricao}</p>
      
      <div className="flex items-center gap-2 text-sm">
        <Calendar className="w-4 h-4 text-primary" />
        <span className="font-medium">
          {regra.elegivel ? 'Já pode se aposentar!' : `Elegibilidade: ${formatarData(regra.dataElegibilidade)}`}
        </span>
      </div>
      
      {!regra.elegivel && regra.motivoInelegibilidade && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
          <AlertCircle className="w-4 h-4" />
          <span>{regra.motivoInelegibilidade}</span>
        </div>
      )}
    </Card>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="p-6 md:p-8 shadow-card">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-display font-bold text-foreground">
            Simulador de Aposentadoria
          </h2>
          <p className="text-muted-foreground mt-2">
            Calcule quando você poderá se aposentar com base nas regras da Reforma da Previdência (EC 103/2019)
          </p>
        </div>

        {!resultado ? (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="dataNascimento">Data de Nascimento *</Label>
                <Input
                  id="dataNascimento"
                  type="date"
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Gênero *</Label>
                <RadioGroup value={genero} onValueChange={(v) => setGenero(v as 'masculino' | 'feminino')}>
                  <div className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="masculino" id="masculino" />
                      <Label htmlFor="masculino" className="cursor-pointer">Masculino</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="feminino" id="feminino" />
                      <Label htmlFor="feminino" className="cursor-pointer">Feminino</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataPrimeiroEmprego">Data do Primeiro Emprego *</Label>
                <Input
                  id="dataPrimeiroEmprego"
                  type="date"
                  value={dataPrimeiroEmprego}
                  onChange={(e) => setDataPrimeiroEmprego(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Tempo de Contribuição Atual *</Label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      type="number"
                      placeholder="Anos"
                      value={tempoContribuicaoAnos}
                      onChange={(e) => setTempoContribuicaoAnos(e.target.value)}
                      min="0"
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      type="number"
                      placeholder="Meses"
                      value={tempoContribuicaoMeses}
                      onChange={(e) => setTempoContribuicaoMeses(e.target.value)}
                      min="0"
                      max="11"
                    />
                  </div>
                </div>
              </div>
            </div>

            {erro && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="w-4 h-4" />
                {erro}
              </div>
            )}

            <Button onClick={handleCalcular} className="w-full gradient-primary" size="lg">
              <TrendingUp className="w-5 h-5 mr-2" />
              Simular Aposentadoria
            </Button>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            {/* Resumo */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">{resultado.idadeAtual}</div>
                <div className="text-sm text-muted-foreground">Anos de idade</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">{resultado.tempoContribuicaoTotal.toFixed(1)}</div>
                <div className="text-sm text-muted-foreground">Anos de contribuição</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">{resultado.pontosAtuais.toFixed(0)}</div>
                <div className="text-sm text-muted-foreground">Pontos atuais</div>
              </Card>
            </div>

            {/* Melhor Opção */}
            {resultado.melhorOpcao && (
              <div>
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-primary" />
                  Melhor Opção para Você
                </h3>
                {renderRegra(resultado.melhorOpcao, true)}
              </div>
            )}

            <Separator />

            {/* Todas as Regras */}
            <div>
              <h3 className="font-semibold text-lg mb-3">Todas as Regras de Transição</h3>
              <div className="grid gap-4">
                {resultado.regras
                  .filter(r => r.nome !== resultado.melhorOpcao?.nome)
                  .map(regra => renderRegra(regra, false))}
              </div>
            </div>

            {/* Aviso */}
            <Card className="p-4 bg-warning/10 border-warning/30">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-warning flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-foreground mb-1">Importante</p>
                  <p className="text-muted-foreground">
                    Esta é uma simulação baseada nas informações fornecidas. Para uma análise precisa do seu caso, 
                    consulte o INSS ou um advogado previdenciário. Podem existir regras especiais para profissões 
                    específicas (professores, policiais, etc.).
                  </p>
                </div>
              </div>
            </Card>

            <Button 
              variant="outline" 
              onClick={() => setResultado(null)} 
              className="w-full"
            >
              Nova Simulação
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
