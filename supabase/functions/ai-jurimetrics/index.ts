const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { resultado, tipoRescisao, dadosContrato } = await req.json();

    const tipoLabels: Record<string, string> = {
      sem_justa_causa: "Demissão sem Justa Causa",
      justa_causa: "Demissão por Justa Causa",
      pedido_demissao: "Pedido de Demissão",
      acordo_mutuo: "Acordo Mútuo (Art. 484-A CLT)",
      fim_contrato_experiencia: "Fim do Contrato de Experiência",
    };

    const prompt = `Você é um jurimetrista brasileiro especialista em análise preditiva de processos trabalhistas. Com base nos dados abaixo, gere uma análise estratégica completa.

DADOS DO CASO:
- Tipo de Rescisão: ${tipoLabels[tipoRescisao] || tipoRescisao}
- Tempo de Serviço: ${resultado.tempoServicoAnos} anos, ${resultado.tempoServicoMeses} meses
- Valor Líquido Calculado: R$ ${resultado.valorLiquido?.toFixed(2)}
- Multa FGTS: R$ ${resultado.multaFgts?.toFixed(2)}
- Aviso Prévio: R$ ${resultado.avisoPrevioIndenizado?.toFixed(2)} (${resultado.diasAvisoPrevio} dias)
- 13º Proporcional: R$ ${resultado.decimoTerceiroProporcional?.toFixed(2)}
- Férias + 1/3: R$ ${(resultado.feriasProporcionais + resultado.tercoConstitucional)?.toFixed(2)}
- INSS: R$ ${resultado.inss?.toFixed(2)}
- IRRF: R$ ${resultado.irrf?.toFixed(2)}
- Seguro-Desemprego: ${resultado.parcelasSeguroDesemprego} parcelas

GERE O SEGUINTE RELATÓRIO EM MARKDOWN:

## 📊 Análise Jurimetrica

### Probabilidade de Êxito
Estime a probabilidade de sucesso em uma reclamação trabalhista com base no tipo de rescisão e perfil do caso. Considere estatísticas reais dos TRTs.

### 💰 Valor Estimado da Causa
Com base em casos similares, estime o valor potencial de uma ação trabalhista incluindo:
- Verbas rescisórias contestáveis
- Possíveis horas extras não pagas
- Dano moral (se aplicável)
- Honorários advocatícios

### 🎯 Argumentos Recomendados
Liste os 5 argumentos jurídicos mais fortes para este caso, citando artigos da CLT e Súmulas do TST.

### ⚡ Estratégia Processual
Recomende a melhor abordagem:
- Negociação extrajudicial vs ação judicial
- Tipo de petição recomendada
- Provas que devem ser produzidas
- Prazos prescricionais a observar

### ⚠️ Mapa de Riscos
Liste os principais riscos e como mitigá-los:
| Risco | Probabilidade | Impacto | Mitigação |

### 📋 Checklist do Advogado
Lista de verificação antes de protocolar a ação.

Seja preciso, use dados estatísticos quando possível, e cite artigos da CLT, Súmulas e OJs do TST.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: "Você é um jurimetrista brasileiro sênior especializado em análise preditiva de processos trabalhistas. Use dados estatísticos reais dos Tribunais Regionais do Trabalho e do TST. Responda sempre em português do Brasil.",
          },
          { role: "user", content: prompt },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Limite de requisições excedido." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos insuficientes." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Erro ao gerar análise" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("ai-jurimetrics error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
