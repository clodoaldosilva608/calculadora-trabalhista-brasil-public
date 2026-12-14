import { useState } from 'react';
import { ResultadoCalculo, TipoRescisao } from '@/types/rescisao';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Brain, Crown, TrendingUp } from 'lucide-react';
import { usePremium } from '@/hooks/usePremium';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';

interface JurimetricsAnalysisProps {
  resultado: ResultadoCalculo;
  tipoRescisao: TipoRescisao;
}

export function JurimetricsAnalysis({ resultado, tipoRescisao }: JurimetricsAnalysisProps) {
  const { isPro, setShowUpgradeModal } = usePremium();
  const [report, setReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const generateAnalysis = async () => {
    if (!isPro) {
      setShowUpgradeModal(true);
      return;
    }

    setIsGenerating(true);
    setReport('');

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-jurimetrics`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ resultado, tipoRescisao }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || `Erro ${resp.status}`);
      }
      if (!resp.body) throw new Error('Stream não disponível');

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullReport = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIdx: number;
        while ((newlineIdx = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, newlineIdx);
          buffer = buffer.slice(newlineIdx + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullReport += content;
              setReport(fullReport);
            }
          } catch {
            buffer = line + '\n' + buffer;
            break;
          }
        }
      }

      setHasGenerated(true);
    } catch (err: any) {
      console.error('Jurimetrics error:', err);
      toast.error('Erro ao gerar análise', { description: err.message });
    } finally {
      setIsGenerating(false);
    }
  };

  if (!hasGenerated && !isGenerating) {
    return (
      <Card className="p-5 border-secondary/30 bg-gradient-to-br from-secondary/5 to-transparent">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-5 h-5 text-secondary-foreground" />
          <h4 className="font-display font-bold">Análise Jurimetrica com IA</h4>
          <Badge variant="secondary" className="text-xs">PRO</Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-2">
          Análise preditiva completa com probabilidade de êxito, valor estimado da causa, argumentos recomendados e mapa de riscos.
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {['Probabilidade de Êxito', 'Valor da Causa', 'Estratégia', 'Mapa de Riscos'].map(t => (
            <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
          ))}
        </div>
        <Button
          onClick={generateAnalysis}
          className={isPro ? 'bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground' : 'gradient-golden text-secondary-foreground'}
        >
          {isPro ? (
            <><TrendingUp className="w-4 h-4 mr-1.5" /> Gerar Análise Jurimetrica</>
          ) : (
            <><Crown className="w-4 h-4 mr-1.5" /> Desbloquear com PRO</>
          )}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-5 border-secondary/30">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-secondary-foreground" />
          <h4 className="font-display font-bold">Análise Jurimetrica</h4>
          <Badge variant="secondary" className="text-xs">IA</Badge>
        </div>
        {hasGenerated && (
          <Button variant="outline" size="sm" onClick={generateAnalysis} disabled={isGenerating}>
            Regenerar
          </Button>
        )}
      </div>

      {isGenerating && !report && (
        <div className="flex items-center gap-3 py-8 justify-center text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Gerando análise preditiva...</span>
        </div>
      )}

      {report && (
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown>{report}</ReactMarkdown>
        </div>
      )}

      {isGenerating && report && (
        <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
          <Loader2 className="w-3 h-3 animate-spin" />
          Analisando...
        </div>
      )}
    </Card>
  );
}
