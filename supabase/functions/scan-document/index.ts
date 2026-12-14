import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { filePath, documentType } = await req.json();

    if (!filePath) {
      throw new Error("filePath is required");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("trct-documents")
      .download(filePath);

    if (downloadError) {
      throw new Error(`Error downloading file: ${downloadError.message}`);
    }

    // Convert file to base64
    const arrayBuffer = await fileData.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    
    // Determine MIME type
    const mimeType = filePath.toLowerCase().endsWith('.pdf') 
      ? 'application/pdf' 
      : 'image/jpeg';

    // Call Lovable AI for OCR and data extraction
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `Você é um especialista em análise de documentos trabalhistas brasileiros.
Sua tarefa é extrair dados de documentos como holerites, contracheques, carteira de trabalho e TRCTs.

Extraia os seguintes dados quando disponíveis:
- Nome completo do trabalhador
- Salário base (valor numérico)
- Data de admissão (formato YYYY-MM-DD)
- Data de demissão (formato YYYY-MM-DD, se aplicável)
- Média de horas extras (valor numérico)
- Adicional noturno (valor numérico)
- Comissões (valor numérico)
- Cargo
- Nome da empresa

Retorne os dados em formato JSON válido.`;

    const userPrompt = `Analise este documento do tipo "${documentType}" e extraia os dados do trabalhador.
Retorne apenas o JSON com os dados extraídos, sem explicações adicionais.`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: userPrompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${base64}`,
                },
              },
            ],
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_document_data",
              description: "Extract structured data from a work document",
              parameters: {
                type: "object",
                properties: {
                  nomeCompleto: { type: "string", description: "Full name of the worker" },
                  salarioBase: { type: "number", description: "Base salary" },
                  dataAdmissao: { type: "string", description: "Admission date in YYYY-MM-DD format" },
                  dataDemissao: { type: "string", description: "Dismissal date in YYYY-MM-DD format" },
                  mediaHorasExtras: { type: "number", description: "Average overtime pay" },
                  adicionalNoturno: { type: "number", description: "Night shift bonus" },
                  comissoes: { type: "number", description: "Commissions" },
                  cargo: { type: "string", description: "Job title" },
                  empresa: { type: "string", description: "Company name" },
                },
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_document_data" } },
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI API error:", aiResponse.status, errorText);
      throw new Error(`AI API error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    console.log("AI Response:", JSON.stringify(aiData, null, 2));

    // Extract the function call arguments
    let extractedData = {};
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    
    if (toolCall?.function?.arguments) {
      try {
        extractedData = JSON.parse(toolCall.function.arguments);
      } catch (e) {
        console.error("Error parsing tool call arguments:", e);
      }
    }

    // Also try to parse from content if tool call didn't work
    if (Object.keys(extractedData).length === 0) {
      const content = aiData.choices?.[0]?.message?.content;
      if (content) {
        try {
          // Try to extract JSON from the content
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            extractedData = JSON.parse(jsonMatch[0]);
          }
        } catch (e) {
          console.error("Error parsing content as JSON:", e);
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        extractedData,
        documentType,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in scan-document:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
        success: false,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
