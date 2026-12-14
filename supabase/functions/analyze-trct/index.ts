import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ANALYSIS_PROMPT = `Você é um especialista em análise de documentos trabalhistas brasileiros, especificamente TRCT (Termo de Rescisão de Contrato de Trabalho).

Analise a imagem do TRCT fornecida e extraia as seguintes informações:

1. **Dados do Trabalhador:**
   - Nome completo
   - CPF
   - Data de admissão
   - Data de demissão
   - Tipo de contrato
   - Motivo do afastamento/tipo de rescisão

2. **Valores do TRCT (extraia todos os campos preenchidos):**
   - Saldo de salário
   - Aviso prévio (trabalhado ou indenizado)
   - 13º salário proporcional
   - Férias proporcionais
   - Férias vencidas
   - 1/3 constitucional de férias
   - FGTS (valor depositado)
   - Multa do FGTS (40% ou 20%)
   - Descontos (INSS, IRRF, etc.)
   - Valor líquido total

3. **Observações:**
   - Qualquer informação relevante ou irregularidade detectada

Retorne os dados em formato JSON estruturado com as seguintes chaves:
{
  "dadosTrabalhador": {
    "nome": "",
    "cpf": "",
    "dataAdmissao": "",
    "dataDemissao": "",
    "tipoContrato": "",
    "tipoRescisao": ""
  },
  "valores": {
    "saldoSalario": 0,
    "avisoPrevio": 0,
    "decimoTerceiro": 0,
    "feriasProporcionais": 0,
    "feriasVencidas": 0,
    "tercoConstitucional": 0,
    "fgts": 0,
    "multaFgts": 0,
    "totalBruto": 0,
    "descontoINSS": 0,
    "descontoIRRF": 0,
    "outrosDescontos": 0,
    "totalDescontos": 0,
    "valorLiquido": 0
  },
  "observacoes": []
}

Se algum campo não estiver legível ou não existir no documento, deixe como null.
Se não conseguir identificar o documento como um TRCT válido, retorne {"erro": "Documento não reconhecido como TRCT válido"}.`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY não configurada');
    }

    const { analysisId, imageUrl } = await req.json();

    if (!analysisId || !imageUrl) {
      throw new Error('analysisId e imageUrl são obrigatórios');
    }

    console.log('Starting TRCT analysis for:', analysisId);

    // Initialize Supabase client
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // Update status to processing
    await supabase
      .from('trct_analyses')
      .update({ status: 'processing' })
      .eq('id', analysisId);

    // Call AI API with image
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: ANALYSIS_PROMPT },
              { 
                type: 'image_url', 
                image_url: { url: imageUrl } 
              }
            ]
          }
        ],
        max_tokens: 2048,
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API Error:', errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || '';
    
    console.log('AI Response:', aiResponse);

    // Parse JSON from AI response
    let extractedData;
    try {
      // Try to extract JSON from the response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        extractedData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Parse error:', parseError);
      extractedData = { 
        erro: 'Não foi possível extrair dados do documento',
        rawResponse: aiResponse 
      };
    }

    // Update the analysis record with extracted data
    const { error: updateError } = await supabase
      .from('trct_analyses')
      .update({ 
        extracted_data: extractedData,
        status: extractedData.erro ? 'error' : 'completed'
      })
      .eq('id', analysisId);

    if (updateError) {
      console.error('Update error:', updateError);
      throw updateError;
    }

    return new Response(JSON.stringify({ 
      success: true, 
      data: extractedData 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in analyze-trct function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    
    return new Response(JSON.stringify({ 
      success: false,
      error: errorMessage 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
