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
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { resultado, tipoRescisao, dadosContrato } = await req.json();

    const tipoLabels: Record<string, string> = {
      sem_justa_causa: "Demissão sem Justa Causa",
      justa_causa: "Demissão por Justa Causa",
      pedido_demissao: "Pedido de Demissão",
      acordo_mutuo: "Acordo Mútuo (Art. 484-A CLT)",
      fim_contrato_experiencia: "Fim do Contrato de Experiência",
    };

    const prompt = `Você é um advogado trabalhista brasileiro especializado em rescisões contratuais. Gere um relatório jurídico detalhado e profissional para o seguinte cálculo de rescisão.

DADOS DO CÁLCULO:
- Tipo: ${tipoLabels[tipoRescisao] || tipoRescisao}
- Salário Bruto: R$ ${resultado.saldoSalario ? (resultado.saldoSalario * 30 / (dadosContrato?.diaTrabalhado || 15)).toFixed(2) : "N/A"}
- Tempo de Serviço: ${resultado.tempoServicoAnos} anos, ${resultado.tempoServicoMeses} meses e ${resultado.tempoServicoDias} dias
- Valor Líquido: R$ ${resultado.valorLiquido?.toFixed(2)}

VERBAS CALCULADAS:
- Saldo de Salário: R$ ${resultado.saldoSalario?.toFixed(2)}
- Aviso Prévio Indenizado (${resultado.diasAvisoPrevio} dias): R$ ${resultado.avisoPrevioIndenizado?.toFixed(2)}
- 13º Proporcional (${resultado.avosDecimoTerceiro}/12): R$ ${resultado.decimoTerceiroProporcional?.toFixed(2)}
- Férias Proporcionais (${resultado.avosFeriasProporcionais}/12): R$ ${resultado.feriasProporcionais?.toFixed(2)}
- 1/3 Constitucional: R$ ${resultado.tercoConstitucional?.toFixed(2)}
- FGTS Mês: R$ ${resultado.fgtsDepositoMes?.toFixed(2)}
- Multa FGTS: R$ ${resultado.multaFgts?.toFixed(2)}
- INSS: R$ ${resultado.inss?.toFixed(2)}
- IRRF: R$ ${resultado.irrf?.toFixed(2)}

INSTRUÇÕES:
Gere o relatório em Markdown com as seguintes seções:

## 📋 Parecer Jurídico

Breve parecer sobre a rescisão, tipo aplicável e direitos do trabalhador.

## 📖 Fundamentação Legal por Verba

Para CADA verba acima (que tenha valor > 0), inclua:
- **Nome da verba**
- Artigo da CLT, Lei ou Súmula do TST que fundamenta
- Explicação concisa de como o valor foi calculado
- Eventuais observações importantes

## ⚠️ Pontos de Atenção

Liste 3-5 pontos que o trabalhador deve verificar, como:
- Convenção coletiva que pode alterar valores
- Prazo de pagamento (Art. 477 CLT)
- Documentos que deve exigir
- Direito ao saque do FGTS e seguro-desemprego (se aplicável)

## 📌 Conclusão

Resumo final com valor líquido estimado e recomendação de conferência.

Seja preciso, cite artigos específicos e use linguagem profissional mas acessível. Não invente valores, use apenas os fornecidos.`;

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
            content: "Você é um advogado trabalhista brasileiro sênior. Responda sempre em português do Brasil, com precisão jurídica, citando artigos da CLT, leis complementares e súmulas do TST quando pertinente.",
          },
          { role: "user", content: prompt },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Limite de requisições excedido. Tente novamente em alguns minutos." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos insuficientes para gerar o relatório." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Erro ao gerar relatório com IA" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("generate-legal-report error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
