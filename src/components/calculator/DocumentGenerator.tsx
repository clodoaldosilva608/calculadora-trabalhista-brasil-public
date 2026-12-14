import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Download, 
  Copy,
  Check,
  Building,
  User,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { SavedCalculation } from '@/types/rescisao';

interface DocumentGeneratorProps {
  calculations: SavedCalculation[];
}

type DocumentType = 'carta_demissao' | 'acordo_extrajudicial' | 'recibo_rescisao';

const documentTypes = [
  { value: 'carta_demissao', label: 'Carta de Demissão', icon: FileText },
  { value: 'acordo_extrajudicial', label: 'Acordo Extrajudicial', icon: FileText },
  { value: 'recibo_rescisao', label: 'Recibo de Rescisão', icon: FileText },
];

export function DocumentGenerator({ calculations }: DocumentGeneratorProps) {
  const [documentType, setDocumentType] = useState<DocumentType>('carta_demissao');
  const [selectedCalculation, setSelectedCalculation] = useState<string>('');
  const [nomeEmpregado, setNomeEmpregado] = useState('');
  const [cpfEmpregado, setCpfEmpregado] = useState('');
  const [nomeEmpresa, setNomeEmpresa] = useState('');
  const [cnpjEmpresa, setCnpjEmpresa] = useState('');
  const [cargo, setCargo] = useState('');
  const [dataAdmissao, setDataAdmissao] = useState('');
  const [dataDemissao, setDataDemissao] = useState('');
  const [motivoDemissao, setMotivoDemissao] = useState('');
  const [generatedDocument, setGeneratedDocument] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const formatDate = (dateString: string) => {
    if (!dateString) return '_______________';
    return format(new Date(dateString), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  const generateCartaDemissao = () => {
    const hoje = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    
    return `
CARTA DE DEMISSÃO

${nomeEmpresa || '[NOME DA EMPRESA]'}
${cnpjEmpresa ? `CNPJ: ${cnpjEmpresa}` : '[CNPJ DA EMPRESA]'}

Prezados Senhores,

Venho por meio desta comunicar formalmente meu pedido de desligamento do cargo de ${cargo || '[CARGO]'}, que exerço nesta empresa desde ${formatDate(dataAdmissao)}.

${motivoDemissao ? `Motivo: ${motivoDemissao}\n` : ''}
Informo que cumprirei o aviso prévio de 30 (trinta) dias, conforme previsto na CLT, permanecendo em minhas funções até ${formatDate(dataDemissao)}.

${dataDemissao ? `Data prevista para término: ${formatDate(dataDemissao)}` : ''}

Agradeço a oportunidade de ter feito parte desta equipe e coloco-me à disposição para contribuir com a transição de minhas atividades.

Atenciosamente,

_________________________________
${nomeEmpregado || '[NOME DO EMPREGADO]'}
${cpfEmpregado ? `CPF: ${cpfEmpregado}` : '[CPF DO EMPREGADO]'}

Local e Data: _________________, ${hoje}
    `.trim();
  };

  const generateAcordoExtrajudicial = () => {
    const hoje = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    const calc = calculations.find(c => c.id === selectedCalculation);
    const totalRescisao = calc?.result_data?.totalLiquido || calc?.result_data?.total || 0;
    
    return `
ACORDO EXTRAJUDICIAL DE RESCISÃO CONTRATUAL
(Art. 484-A da CLT)

EMPREGADOR: ${nomeEmpresa || '[NOME DA EMPRESA]'}
CNPJ: ${cnpjEmpresa || '[CNPJ]'}

EMPREGADO: ${nomeEmpregado || '[NOME DO EMPREGADO]'}
CPF: ${cpfEmpregado || '[CPF]'}
Cargo: ${cargo || '[CARGO]'}

As partes acima qualificadas, de comum acordo, resolvem celebrar o presente termo de rescisão contratual, nos termos do art. 484-A da Consolidação das Leis do Trabalho, mediante as seguintes condições:

CLÁUSULA PRIMEIRA - DA RESCISÃO
O contrato de trabalho firmado entre as partes fica rescindido a partir de ${formatDate(dataDemissao)}, por acordo mútuo.

CLÁUSULA SEGUNDA - DOS VALORES
O EMPREGADOR pagará ao EMPREGADO as seguintes verbas rescisórias:
${calc ? Object.entries(calc.result_data)
  .filter(([_, value]) => typeof value === 'number' && value > 0)
  .map(([key, value]) => `- ${key.replace(/_/g, ' ')}: R$ ${(value as number).toFixed(2)}`)
  .join('\n') : '- [VALORES A SEREM CALCULADOS]'}

VALOR TOTAL: R$ ${typeof totalRescisao === 'number' ? totalRescisao.toFixed(2) : '0,00'}

CLÁUSULA TERCEIRA - DO FGTS
O EMPREGADO terá direito a sacar 80% (oitenta por cento) do saldo do FGTS depositado.
A multa sobre o FGTS será de 20% (vinte por cento) do saldo.

CLÁUSULA QUARTA - DO SEGURO-DESEMPREGO
Por se tratar de acordo, o EMPREGADO não terá direito ao seguro-desemprego.

CLÁUSULA QUINTA - DA QUITAÇÃO
O EMPREGADO dá plena e total quitação de todas as verbas trabalhistas decorrentes do contrato de trabalho ora rescindido.

Por estarem assim justas e acordadas, as partes assinam o presente termo em 2 (duas) vias de igual teor.

Local e Data: _________________, ${hoje}


_________________________________
${nomeEmpresa || 'EMPREGADOR'}


_________________________________
${nomeEmpregado || 'EMPREGADO'}
    `.trim();
  };

  const generateReciboRescisao = () => {
    const hoje = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    const calc = calculations.find(c => c.id === selectedCalculation);
    
    return `
RECIBO DE RESCISÃO DE CONTRATO DE TRABALHO

EMPREGADOR
Razão Social: ${nomeEmpresa || '[NOME DA EMPRESA]'}
CNPJ: ${cnpjEmpresa || '[CNPJ]'}

EMPREGADO
Nome: ${nomeEmpregado || '[NOME DO EMPREGADO]'}
CPF: ${cpfEmpregado || '[CPF]'}
Cargo: ${cargo || '[CARGO]'}
Data de Admissão: ${formatDate(dataAdmissao)}
Data de Demissão: ${formatDate(dataDemissao)}

DISCRIMINAÇÃO DAS VERBAS RESCISÓRIAS
══════════════════════════════════════════════════════════
${calc ? Object.entries(calc.result_data)
  .filter(([_, value]) => typeof value === 'number' && value > 0)
  .map(([key, value]) => `${key.replace(/_/g, ' ').padEnd(40)} R$ ${(value as number).toFixed(2).padStart(12)}`)
  .join('\n') : '[VALORES A SEREM CALCULADOS]'}
══════════════════════════════════════════════════════════

Declaro ter recebido a importância líquida acima discriminada, referente à rescisão do meu contrato de trabalho, dando plena e geral quitação.

Local e Data: _________________, ${hoje}


_________________________________
Assinatura do Empregado


_________________________________
Assinatura do Empregador
    `.trim();
  };

  const handleGenerate = () => {
    let document = '';
    
    switch (documentType) {
      case 'carta_demissao':
        document = generateCartaDemissao();
        break;
      case 'acordo_extrajudicial':
        document = generateAcordoExtrajudicial();
        break;
      case 'recibo_rescisao':
        document = generateReciboRescisao();
        break;
    }
    
    setGeneratedDocument(document);
    toast.success('Documento gerado com sucesso!');
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedDocument);
    setCopied(true);
    toast.success('Documento copiado!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedDocument], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${documentType}_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Documento baixado!');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Formulário */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Gerador de Documentos
          </CardTitle>
          <CardDescription>
            Gere documentos trabalhistas com seus dados preenchidos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Tipo de documento */}
          <div className="space-y-2">
            <Label>Tipo de Documento</Label>
            <Select value={documentType} onValueChange={(v) => setDocumentType(v as DocumentType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {documentTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <type.icon className="w-4 h-4" />
                      {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Cálculo de referência */}
          {(documentType === 'acordo_extrajudicial' || documentType === 'recibo_rescisao') && (
            <div className="space-y-2">
              <Label>Cálculo de Referência (opcional)</Label>
              <Select value={selectedCalculation} onValueChange={setSelectedCalculation}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cálculo salvo" />
                </SelectTrigger>
                <SelectContent>
                  {calculations.map((calc) => (
                    <SelectItem key={calc.id} value={calc.id}>
                      {calc.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Separator />

          {/* Dados do empregado */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm flex items-center gap-2">
              <User className="w-4 h-4" />
              Dados do Empregado
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nome-empregado">Nome Completo</Label>
                <Input
                  id="nome-empregado"
                  placeholder="Nome do empregado"
                  value={nomeEmpregado}
                  onChange={(e) => setNomeEmpregado(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF</Label>
                <Input
                  id="cpf"
                  placeholder="000.000.000-00"
                  value={cpfEmpregado}
                  onChange={(e) => setCpfEmpregado(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cargo">Cargo</Label>
              <Input
                id="cargo"
                placeholder="Cargo exercido"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
              />
            </div>
          </div>

          <Separator />

          {/* Dados da empresa */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm flex items-center gap-2">
              <Building className="w-4 h-4" />
              Dados da Empresa
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nome-empresa">Razão Social</Label>
                <Input
                  id="nome-empresa"
                  placeholder="Nome da empresa"
                  value={nomeEmpresa}
                  onChange={(e) => setNomeEmpresa(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input
                  id="cnpj"
                  placeholder="00.000.000/0000-00"
                  value={cnpjEmpresa}
                  onChange={(e) => setCnpjEmpresa(e.target.value)}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Datas */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Datas do Contrato
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="data-admissao">Data de Admissão</Label>
                <Input
                  id="data-admissao"
                  type="date"
                  value={dataAdmissao}
                  onChange={(e) => setDataAdmissao(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data-demissao">Data de Demissão</Label>
                <Input
                  id="data-demissao"
                  type="date"
                  value={dataDemissao}
                  onChange={(e) => setDataDemissao(e.target.value)}
                />
              </div>
            </div>
          </div>

          {documentType === 'carta_demissao' && (
            <div className="space-y-2">
              <Label htmlFor="motivo">Motivo (opcional)</Label>
              <Textarea
                id="motivo"
                placeholder="Motivo da demissão..."
                value={motivoDemissao}
                onChange={(e) => setMotivoDemissao(e.target.value)}
                rows={2}
              />
            </div>
          )}

          <Button onClick={handleGenerate} className="w-full" size="lg">
            <FileText className="w-4 h-4 mr-2" />
            Gerar Documento
          </Button>
        </CardContent>
      </Card>

      {/* Documento gerado */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Documento Gerado</span>
            {generatedDocument && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {generatedDocument ? (
            <div className="bg-muted p-4 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm font-mono">
                {generatedDocument}
              </pre>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Preencha os dados e clique em gerar</p>
              <p className="text-sm mt-2">
                O documento será exibido aqui para revisão
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
