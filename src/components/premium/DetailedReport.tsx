import { useState } from 'react';
import { ResultadoCalculo, TipoRescisao } from '@/types/rescisao';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, FileText, Crown, Download } from 'lucide-react';
import { usePremium } from '@/hooks/usePremium';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';

interface DetailedReportProps {
  resultado: ResultadoCalculo;
  tipoRescisao: TipoRescisao;
}

export function DetailedReport({ resultado, tipoRescisao }: DetailedReportProps) {
  const { isPro, setShowUpgradeModal } = usePremium();
  const [report, setReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const generateReport = async () => {
    if (!isPro) {
      setShowUpgradeModal(true);
      return;
    }

    setIsGenerating(true);
    setReport('');

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-legal-report`;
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
      console.error('Report generation error:', err);
      toast.error('Erro ao gerar relatório', { description: err.message });
    } finally {
      setIsGenerating(false);
    }
  };

  if (!hasGenerated && !isGenerating) {
    return (
      <Card className="p-5 border-primary/20">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-5 h-5 text-primary" />
          <h4 className="font-display font-bold">Relatório com Fundamentação Legal</h4>
          <Badge variant="secondary" className="text-xs">PRO</Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Gere um relatório detalhado com IA citando artigos da CLT, Súmulas do TST e análise personalizada de cada verba.
        </p>
        <Button
          onClick={generateReport}
          className={isPro ? 'gradient-primary' : 'gradient-golden text-secondary-foreground'}
          disabled={isGenerating}
        >
          {isPro ? (
            <>
              <FileText className="w-4 h-4 mr-1.5" />
              Gerar Relatório com IA
            </>
          ) : (
            <>
              <Crown className="w-4 h-4 mr-1.5" />
              Desbloquear com PRO
            </>
          )}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-5 border-primary/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h4 className="font-display font-bold">Relatório Jurídico</h4>
          <Badge variant="secondary" className="text-xs">IA</Badge>
        </div>
        {hasGenerated && (
          <Button variant="outline" size="sm" onClick={generateReport} disabled={isGenerating}>
            Regenerar
          </Button>
        )}
      </div>

      {isGenerating && !report && (
        <div className="flex items-center gap-3 py-8 justify-center text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Gerando análise jurídica com IA...</span>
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
          Gerando...
        </div>
      )}
    </Card>
  );
}
