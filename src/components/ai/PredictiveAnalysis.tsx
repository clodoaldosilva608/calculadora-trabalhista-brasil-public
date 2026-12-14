import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Brain, Loader2, Sparkles, TrendingUp, AlertTriangle, Scale } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export function PredictiveAnalysis() {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const [form, setForm] = useState({
    tipoRescisao: 'sem_justa_causa',
    tempoServicoAnos: '',
    tempoServicoMeses: '',
    salarioBase: '',
    fgtsAcumulado: '',
    descricaoCaso: '',
  });

  const handleAnalyze = async () => {
    if (!form.salarioBase || !form.tempoServicoAnos) {
      return;
    }

    setLoading(true);
    setAnalysis('');

    const salario = parseFloat(form.salarioBase);
    const anos = parseInt(form.tempoServicoAnos) || 0;
    const meses = parseInt(form.tempoServicoMeses) || 0;

    // Build a synthetic resultado for the edge function
    const resultado = {
      tempoServicoAnos: anos,
      tempoServicoMeses: meses,
      valorLiquido: salario * (anos + meses / 12) * 1.5,
      multaFgts: parseFloat(form.fgtsAcumulado || '0') * 0.4,
      avisoPrevioIndenizado: salario + (Math.min(anos, 20) * salario / 30 * 3),
      diasAvisoPrevio: 30 + Math.min(anos, 20) * 3,
      decimoTerceiroProporcional: (salario / 12) * meses,
      feriasProporcionais: (salario / 12) * meses,
      tercoConstitucional: ((salario / 12) * meses) / 3,
      inss: salario * 0.11,
      irrf: 0,
      parcelasSeguroDesemprego: anos >= 2 ? (anos >= 4 ? 5 : anos >= 2 ? 4 : 3) : 0,
    };

    try {
      const response = await supabase.functions.invoke('ai-jurimetrics', {
        body: {
          resultado,
          tipoRescisao: form.tipoRescisao,
          dadosContrato: { salarioBase: salario, descricao: form.descricaoCaso },
        },
      });

      if (response.error) throw response.error;

      // Handle streaming response
      const reader = response.data.getReader?.();
      if (reader) {
        const decoder = new TextDecoder();
        let fullText = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n').filter(l => l.startsWith('data: '));
          for (const line of lines) {
            const data = line.replace('data: ', '');
            if (data === '[DONE]') continue;
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullText += content;
                setAnalysis(fullText);
              }
            } catch { /* skip */ }
          }
        }
      } else if (typeof response.data === 'string') {
        setAnalysis(response.data);
      }
    } catch (err: any) {
      console.error('AI analysis error:', err);
      setAnalysis('❌ Erro ao gerar análise. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            Análise Preditiva com IA
          </CardTitle>
          <CardDescription>
            Insira os dados do caso para obter uma análise jurimetrica com probabilidade de êxito, estratégia processual e mapa de riscos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Tipo de Rescisão</Label>
              <Select value={form.tipoRescisao} onValueChange={v => setForm({ ...form, tipoRescisao: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sem_justa_causa">Demissão sem Justa Causa</SelectItem>
                  <SelectItem value="justa_causa">Demissão por Justa Causa</SelectItem>
                  <SelectItem value="pedido_demissao">Pedido de Demissão</SelectItem>
                  <SelectItem value="acordo_mutuo">Acordo Mútuo</SelectItem>
                  <SelectItem value="fim_contrato_experiencia">Fim Contrato Experiência</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Salário Base (R$)</Label>
              <Input type="number" value={form.salarioBase} onChange={e => setForm({ ...form, salarioBase: e.target.value })} placeholder="Ex: 3500" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Tempo de Serviço (anos)</Label>
              <Input type="number" value={form.tempoServicoAnos} onChange={e => setForm({ ...form, tempoServicoAnos: e.target.value })} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>Meses adicionais</Label>
              <Input type="number" value={form.tempoServicoMeses} onChange={e => setForm({ ...form, tempoServicoMeses: e.target.value })} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>FGTS Acumulado (R$)</Label>
              <Input type="number" value={form.fgtsAcumulado} onChange={e => setForm({ ...form, fgtsAcumulado: e.target.value })} placeholder="0" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Descrição do Caso (opcional)</Label>
            <Textarea
              rows={3}
              value={form.descricaoCaso}
              onChange={e => setForm({ ...form, descricaoCaso: e.target.value })}
              placeholder="Descreva circunstâncias relevantes: horas extras não pagas, assédio, falta de registro..."
            />
          </div>
          <Button onClick={handleAnalyze} disabled={loading || !form.salarioBase || !form.tempoServicoAnos} className="w-full gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Analisando com IA...' : 'Gerar Análise Preditiva'}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Resultado da Análise
              <Badge variant="secondary" className="ml-auto gap-1">
                <Brain className="w-3 h-3" /> IA Gemini
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[600px]">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{analysis}</ReactMarkdown>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Info cards */}
      {!analysis && !loading && (
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="border-dashed">
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary opacity-60" />
              <h4 className="font-medium text-sm">Probabilidade de Êxito</h4>
              <p className="text-xs text-muted-foreground mt-1">Baseada em dados dos TRTs e TST</p>
            </CardContent>
          </Card>
          <Card className="border-dashed">
            <CardContent className="p-4 text-center">
              <Scale className="w-8 h-8 mx-auto mb-2 text-primary opacity-60" />
              <h4 className="font-medium text-sm">Argumentos Jurídicos</h4>
              <p className="text-xs text-muted-foreground mt-1">Artigos CLT e Súmulas do TST</p>
            </CardContent>
          </Card>
          <Card className="border-dashed">
            <CardContent className="p-4 text-center">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-primary opacity-60" />
              <h4 className="font-medium text-sm">Mapa de Riscos</h4>
              <p className="text-xs text-muted-foreground mt-1">Riscos e estratégias de mitigação</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
