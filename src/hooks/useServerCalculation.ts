import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DadosRescisao, ResultadoCalculo } from '@/types/rescisao';
import { calcularRescisao } from '@/utils/calculoRescisao';
import { toast } from 'sonner';

interface ServerCalculationResult {
  resultado: ResultadoCalculo;
  engineVersion: string;
  processingTimeMs: number;
  source: 'server' | 'client';
}

export function useServerCalculation() {
  const [isCalculating, setIsCalculating] = useState(false);

  const calcular = async (dados: DadosRescisao): Promise<ServerCalculationResult> => {
    setIsCalculating(true);

    try {
      // Try server-side calculation first
      const { data, error } = await supabase.functions.invoke('calcular-rescisao', {
        body: {
          ...dados,
          dataAdmissao: dados.dataAdmissao.toISOString(),
          dataDemissao: dados.dataDemissao.toISOString(),
        },
      });

      if (error) throw error;

      if (data?.success && data?.resultado) {
        console.log(`[Engine v${data.engineVersion}] Cálculo server-side em ${data.processingTimeMs}ms`);
        return {
          resultado: data.resultado,
          engineVersion: data.engineVersion,
          processingTimeMs: data.processingTimeMs,
          source: 'server',
        };
      }

      if (data?.errors) {
        const errorMessages = data.errors.map((e: any) => e.message).join(', ');
        toast.error('Erro de validação', { description: errorMessages });
        throw new Error(errorMessages);
      }

      throw new Error('Resposta inesperada do servidor');
    } catch (err) {
      console.warn('[Fallback] Usando cálculo client-side:', err);
      
      // Fallback to client-side calculation
      const resultado = calcularRescisao(dados);
      return {
        resultado,
        engineVersion: 'client-fallback',
        processingTimeMs: 0,
        source: 'client',
      };
    } finally {
      setIsCalculating(false);
    }
  };

  return { calcular, isCalculating };
}
