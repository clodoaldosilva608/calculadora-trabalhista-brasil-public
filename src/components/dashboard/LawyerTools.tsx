import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Scale, 
  FileText, 
  Calculator, 
  Users, 
  Clock, 
  FileCheck, 
  Gavel,
  AlertTriangle,
  CheckCircle,
  Copy,
  Download,
  CalendarPlus
} from 'lucide-react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import { generateGoogleCalendarUrl, downloadIcsFile } from '@/utils/calendarIntegration';

interface LawyerToolsProps {
  oabNumber: string | null;
  oabState: string | null;
}

export function LawyerTools({ oabNumber, oabState }: LawyerToolsProps) {
  const [prazoData, setPrazoData] = useState({
    dataEvento: '',
    tipoPrazo: '15' // dias úteis padrão
  });
  const [prazoResult, setPrazoResult] = useState<Date | null>(null);
  
  const [peticaoData, setPeticaoData] = useState({
    tipo: 'inicial',
    nomeReclamante: '',
    cpfReclamante: '',
    nomeReclamada: '',
    cnpjReclamada: '',
    valorCausa: '',
    resumoFatos: ''
  });

  // Calculadora de prazos trabalhistas
  const calcularPrazo = () => {
    if (!prazoData.dataEvento) {
      toast.error('Informe a data do evento');
      return;
    }

    const dataInicio = new Date(prazoData.dataEvento);
    const diasUteis = parseInt(prazoData.tipoPrazo);
    
    let diasContados = 0;
    let dataAtual = new Date(dataInicio);
    
    while (diasContados < diasUteis) {
      dataAtual.setDate(dataAtual.getDate() + 1);
      const diaSemana = dataAtual.getDay();
      // Pula sábados (6) e domingos (0)
      if (diaSemana !== 0 && diaSemana !== 6) {
        diasContados++;
      }
    }
    
    setPrazoResult(dataAtual);
    toast.success('Prazo calculado com sucesso!');
  };

  // Gerador de petição inicial trabalhista
  const gerarPeticao = () => {
    if (!peticaoData.nomeReclamante || !peticaoData.nomeReclamada) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('EXCELENTÍSSIMO(A) SENHOR(A) JUIZ(A) DA VARA DO TRABALHO', pageWidth / 2, 20, { align: 'center' });
    doc.text('DE [CIDADE] - [ESTADO]', pageWidth / 2, 28, { align: 'center' });
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    
    let y = 50;
    
    // Qualificação do Reclamante
    doc.text(`${peticaoData.nomeReclamante.toUpperCase()}, brasileiro(a), portador(a) do CPF nº`, 20, y);
    y += 8;
    doc.text(`${peticaoData.cpfReclamante}, residente e domiciliado(a) em [ENDEREÇO COMPLETO],`, 20, y);
    y += 8;
    doc.text('vem, respeitosamente, perante Vossa Excelência, por seu(sua) advogado(a)', 20, y);
    y += 8;
    doc.text(`infra-assinado(a), inscrito(a) na OAB/${oabState} sob o nº ${oabNumber}, com endereço`, 20, y);
    y += 8;
    doc.text('profissional em [ENDEREÇO DO ESCRITÓRIO], propor a presente', 20, y);
    
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.text('RECLAMAÇÃO TRABALHISTA', pageWidth / 2, y, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    
    y += 12;
    doc.text('em face de', pageWidth / 2, y, { align: 'center' });
    
    y += 12;
    doc.text(`${peticaoData.nomeReclamada.toUpperCase()}, pessoa jurídica de direito privado,`, 20, y);
    y += 8;
    doc.text(`inscrita no CNPJ sob o nº ${peticaoData.cnpjReclamada}, com sede em [ENDEREÇO DA`, 20, y);
    y += 8;
    doc.text('EMPRESA], pelos fatos e fundamentos a seguir expostos.', 20, y);
    
    // Seções
    y += 20;
    doc.setFont('helvetica', 'bold');
    doc.text('I - DOS FATOS', 20, y);
    doc.setFont('helvetica', 'normal');
    y += 10;
    
    // Quebra o texto em linhas
    const fatos = doc.splitTextToSize(peticaoData.resumoFatos || '[DESCREVER OS FATOS QUE MOTIVAM A AÇÃO]', pageWidth - 40);
    doc.text(fatos, 20, y);
    
    y += fatos.length * 6 + 15;
    doc.setFont('helvetica', 'bold');
    doc.text('II - DO DIREITO', 20, y);
    doc.setFont('helvetica', 'normal');
    y += 10;
    doc.text('[FUNDAMENTAÇÃO JURÍDICA - CLT, CF, SÚMULAS, ETC]', 20, y);
    
    y += 20;
    doc.setFont('helvetica', 'bold');
    doc.text('III - DOS PEDIDOS', 20, y);
    doc.setFont('helvetica', 'normal');
    y += 10;
    doc.text('Ante o exposto, requer:', 20, y);
    y += 8;
    doc.text('a) Verbas rescisórias devidas;', 25, y);
    y += 6;
    doc.text('b) FGTS + multa de 40%;', 25, y);
    y += 6;
    doc.text('c) [DEMAIS PEDIDOS];', 25, y);
    
    y += 15;
    doc.text(`Dá-se à causa o valor de R$ ${peticaoData.valorCausa || '[VALOR]'}.`, 20, y);
    
    y += 20;
    doc.text('Nestes termos, pede deferimento.', 20, y);
    y += 15;
    doc.text(`[Cidade], ${new Date().toLocaleDateString('pt-BR')}`, 20, y);
    y += 20;
    doc.text('_________________________________', pageWidth / 2, y, { align: 'center' });
    y += 8;
    doc.text(`Advogado(a) - OAB/${oabState} ${oabNumber}`, pageWidth / 2, y, { align: 'center' });
    
    doc.save(`peticao_trabalhista_${Date.now()}.pdf`);
    toast.success('Petição gerada com sucesso!');
  };

  // Template de checklist para audiência
  const checklistAudiencia = [
    { item: 'Documento de identidade do cliente', checked: false },
    { item: 'CTPS (física ou digital)', checked: false },
    { item: 'Contrato de trabalho', checked: false },
    { item: 'Termo de rescisão (TRCT)', checked: false },
    { item: 'Holerites/contracheques', checked: false },
    { item: 'Comprovante de horário (cartão de ponto)', checked: false },
    { item: 'Extrato do FGTS', checked: false },
    { item: 'Testemunhas arroladas (dados completos)', checked: false },
    { item: 'Procuração atualizada', checked: false },
    { item: 'Cálculos atualizados', checked: false }
  ];

  const [checklist, setChecklist] = useState(checklistAudiencia);

  const toggleCheckItem = (index: number) => {
    const newChecklist = [...checklist];
    newChecklist[index].checked = !newChecklist[index].checked;
    setChecklist(newChecklist);
  };

  const copyChecklist = () => {
    const text = checklist.map(item => `${item.checked ? '✓' : '○'} ${item.item}`).join('\n');
    navigator.clipboard.writeText(text);
    toast.success('Checklist copiada!');
  };

  return (
    <div className="space-y-6">
      {/* Header com identificação */}
      <Card className="border-secondary/30 bg-gradient-to-r from-secondary/5 to-secondary/10">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-secondary/20 rounded-lg">
                <Scale className="h-6 w-6 text-secondary-foreground" />
              </div>
              <div>
                <CardTitle className="text-lg">Ferramentas Exclusivas para Advogados</CardTitle>
                <CardDescription>
                  OAB/{oabState} {oabNumber}
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="gap-1">
              <Gavel className="h-3 w-3" />
              Advogado(a)
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="prazos" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 h-auto">
          <TabsTrigger value="prazos" className="flex flex-col gap-1 py-3">
            <Clock className="h-4 w-4" />
            <span className="text-xs">Prazos</span>
          </TabsTrigger>
          <TabsTrigger value="peticao" className="flex flex-col gap-1 py-3">
            <FileText className="h-4 w-4" />
            <span className="text-xs">Petição</span>
          </TabsTrigger>
          <TabsTrigger value="checklist" className="flex flex-col gap-1 py-3">
            <FileCheck className="h-4 w-4" />
            <span className="text-xs">Checklist</span>
          </TabsTrigger>
          <TabsTrigger value="tabelas" className="flex flex-col gap-1 py-3">
            <Calculator className="h-4 w-4" />
            <span className="text-xs">Tabelas</span>
          </TabsTrigger>
        </TabsList>

        {/* Calculadora de Prazos */}
        <TabsContent value="prazos">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Calculadora de Prazos Trabalhistas
              </CardTitle>
              <CardDescription>
                Calcule prazos processuais considerando apenas dias úteis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Data do Evento (Intimação/Publicação)</Label>
                  <Input
                    type="date"
                    value={prazoData.dataEvento}
                    onChange={(e) => setPrazoData({ ...prazoData, dataEvento: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tipo de Prazo</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={prazoData.tipoPrazo}
                    onChange={(e) => setPrazoData({ ...prazoData, tipoPrazo: e.target.value })}
                  >
                    <option value="5">5 dias úteis - Embargos de Declaração</option>
                    <option value="8">8 dias úteis - Recurso Ordinário</option>
                    <option value="8">8 dias úteis - Recurso de Revista</option>
                    <option value="15">15 dias úteis - Contestação</option>
                    <option value="15">15 dias úteis - Manifestação</option>
                    <option value="2">2 dias úteis - Prazo para acordo</option>
                  </select>
                </div>
              </div>

              <Button onClick={calcularPrazo} className="w-full">
                <Calculator className="h-4 w-4 mr-2" />
                Calcular Prazo
              </Button>

              {prazoResult && (
                <div className="p-4 bg-success/10 border border-success/30 rounded-lg space-y-3">
                  <div className="flex items-center gap-2 text-success">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-semibold">Prazo Final:</span>
                  </div>
                  <p className="text-2xl font-bold">
                    {prazoResult.toLocaleDateString('pt-BR', { 
                      weekday: 'long', 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <AlertTriangle className="h-3 w-3 inline mr-1" />
                    Verifique feriados locais e nacionais
                  </p>
                  
                  {/* Calendar Integration */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-success/20">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => {
                        const tipoPrazoLabel = (document.querySelector('select') as HTMLSelectElement)?.selectedOptions[0]?.text || 'Prazo Processual';
                        const url = generateGoogleCalendarUrl({
                          title: `⚖️ ${tipoPrazoLabel}`,
                          date: prazoResult,
                          description: `Prazo processual calculado pela Calculadora Trabalhista Brasil.\nData do evento: ${prazoData.dataEvento}\nDias úteis: ${prazoData.tipoPrazo}`,
                        });
                        window.open(url, '_blank');
                        toast.success('Abrindo Google Calendar...');
                      }}
                    >
                      <CalendarPlus className="h-4 w-4" />
                      Google Calendar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => {
                        const tipoPrazoLabel = (document.querySelector('select') as HTMLSelectElement)?.selectedOptions[0]?.text || 'Prazo Processual';
                        downloadIcsFile({
                          title: `Prazo: ${tipoPrazoLabel}`,
                          date: prazoResult,
                          description: `Prazo processual calculado pela Calculadora Trabalhista Brasil.\nData do evento: ${prazoData.dataEvento}\nDias úteis: ${prazoData.tipoPrazo}`,
                        });
                        toast.success('Arquivo .ics baixado! Abra para adicionar ao seu calendário.');
                      }}
                    >
                      <Download className="h-4 w-4" />
                      Baixar .ics
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Gerador de Petição */}
        <TabsContent value="peticao">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Gerador de Petição Inicial Trabalhista
              </CardTitle>
              <CardDescription>
                Gere um rascunho de petição inicial para reclamações trabalhistas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Nome do Reclamante*</Label>
                  <Input
                    placeholder="Nome completo"
                    value={peticaoData.nomeReclamante}
                    onChange={(e) => setPeticaoData({ ...peticaoData, nomeReclamante: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>CPF do Reclamante</Label>
                  <Input
                    placeholder="000.000.000-00"
                    value={peticaoData.cpfReclamante}
                    onChange={(e) => setPeticaoData({ ...peticaoData, cpfReclamante: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nome da Reclamada*</Label>
                  <Input
                    placeholder="Razão social"
                    value={peticaoData.nomeReclamada}
                    onChange={(e) => setPeticaoData({ ...peticaoData, nomeReclamada: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>CNPJ da Reclamada</Label>
                  <Input
                    placeholder="00.000.000/0000-00"
                    value={peticaoData.cnpjReclamada}
                    onChange={(e) => setPeticaoData({ ...peticaoData, cnpjReclamada: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Valor da Causa</Label>
                <Input
                  placeholder="R$ 0,00"
                  value={peticaoData.valorCausa}
                  onChange={(e) => setPeticaoData({ ...peticaoData, valorCausa: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Resumo dos Fatos</Label>
                <Textarea
                  placeholder="Descreva brevemente os fatos que motivam a ação..."
                  rows={4}
                  value={peticaoData.resumoFatos}
                  onChange={(e) => setPeticaoData({ ...peticaoData, resumoFatos: e.target.value })}
                />
              </div>

              <Button onClick={gerarPeticao} className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Gerar Petição em PDF
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                * Este é um modelo básico. Revise e complemente conforme necessário.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Checklist de Audiência */}
        <TabsContent value="checklist">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-primary" />
                    Checklist para Audiência
                  </CardTitle>
                  <CardDescription>
                    Documentos essenciais para audiência trabalhista
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={copyChecklist}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copiar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {checklist.map((item, index) => (
                  <div 
                    key={index}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      item.checked ? 'bg-success/10 border-success/30' : 'hover:bg-muted/50'
                    }`}
                    onClick={() => toggleCheckItem(index)}
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      item.checked ? 'bg-success border-success text-success-foreground' : 'border-muted-foreground'
                    }`}>
                      {item.checked && <CheckCircle className="h-3 w-3" />}
                    </div>
                    <span className={item.checked ? 'line-through text-muted-foreground' : ''}>
                      {item.item}
                    </span>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>{checklist.filter(i => i.checked).length}</strong> de <strong>{checklist.length}</strong> itens verificados
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tabelas de Referência */}
        <TabsContent value="tabelas">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-primary" />
                Tabelas de Referência 2025
              </CardTitle>
              <CardDescription>
                Valores atualizados para cálculos trabalhistas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* INSS */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">INSS</Badge>
                  Tabela de Contribuição
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border rounded-lg">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-2 text-left">Faixa Salarial</th>
                        <th className="p-2 text-right">Alíquota</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t"><td className="p-2">Até R$ 1.518,00</td><td className="p-2 text-right">7,5%</td></tr>
                      <tr className="border-t"><td className="p-2">R$ 1.518,01 - R$ 2.793,88</td><td className="p-2 text-right">9%</td></tr>
                      <tr className="border-t"><td className="p-2">R$ 2.793,89 - R$ 4.190,83</td><td className="p-2 text-right">12%</td></tr>
                      <tr className="border-t"><td className="p-2">R$ 4.190,84 - R$ 8.157,41</td><td className="p-2 text-right">14%</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* IRRF */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">IRRF</Badge>
                  Imposto de Renda Retido na Fonte
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border rounded-lg">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-2 text-left">Base de Cálculo</th>
                        <th className="p-2 text-right">Alíquota</th>
                        <th className="p-2 text-right">Dedução</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t"><td className="p-2">Até R$ 2.428,80</td><td className="p-2 text-right">Isento</td><td className="p-2 text-right">-</td></tr>
                      <tr className="border-t"><td className="p-2">R$ 2.428,81 - R$ 3.200,00</td><td className="p-2 text-right">7,5%</td><td className="p-2 text-right">R$ 182,16</td></tr>
                      <tr className="border-t"><td className="p-2">R$ 3.200,01 - R$ 4.266,67</td><td className="p-2 text-right">15%</td><td className="p-2 text-right">R$ 422,16</td></tr>
                      <tr className="border-t"><td className="p-2">R$ 4.266,68 - R$ 5.333,33</td><td className="p-2 text-right">22,5%</td><td className="p-2 text-right">R$ 742,16</td></tr>
                      <tr className="border-t"><td className="p-2">Acima de R$ 5.333,33</td><td className="p-2 text-right">27,5%</td><td className="p-2 text-right">R$ 1.008,83</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Dedução por dependente: R$ 189,59
                </p>
              </div>

              {/* Valores de Referência */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="outline">Referência</Badge>
                  Valores Atuais
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Salário Mínimo</p>
                    <p className="text-xl font-bold">R$ 1.518,00</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Teto INSS</p>
                    <p className="text-xl font-bold">R$ 8.157,41</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Salário Família</p>
                    <p className="text-xl font-bold">R$ 65,00</p>
                    <p className="text-xs text-muted-foreground">Para salário até R$ 1.819,26</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Seguro-Desemprego (Máx)</p>
                    <p className="text-xl font-bold">R$ 2.424,11</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
