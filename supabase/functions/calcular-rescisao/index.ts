import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ENGINE_VERSION = "2025.1";

// ==================== TABELAS 2025 ====================
const TABELA_INSS = [
  { limite: 1518.0, aliquota: 0.075 },
  { limite: 2793.88, aliquota: 0.09 },
  { limite: 4190.83, aliquota: 0.12 },
  { limite: 8157.41, aliquota: 0.14 },
];

const TABELA_IRRF = [
  { limite: 2259.2, aliquota: 0, deducao: 0 },
  { limite: 2826.65, aliquota: 0.075, deducao: 169.44 },
  { limite: 3751.05, aliquota: 0.15, deducao: 381.44 },
  { limite: 4664.68, aliquota: 0.225, deducao: 662.77 },
  { limite: Infinity, aliquota: 0.275, deducao: 896.0 },
];

const DEDUCAO_DEPENDENTE_IRRF = 189.59;
const TETO_INSS = 8157.41;

// ==================== VALIDATION ====================
interface ValidationError {
  field: string;
  message: string;
}

function validarDados(dados: any): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!dados.tipoRescisao || !["sem_justa_causa", "justa_causa", "pedido_demissao", "acordo_mutuo", "fim_contrato_experiencia"].includes(dados.tipoRescisao)) {
    errors.push({ field: "tipoRescisao", message: "Tipo de rescisão inválido" });
  }

  if (!dados.dataAdmissao) {
    errors.push({ field: "dataAdmissao", message: "Data de admissão é obrigatória" });
  }

  if (!dados.dataDemissao) {
    errors.push({ field: "dataDemissao", message: "Data de demissão é obrigatória" });
  }

  if (dados.dataAdmissao && dados.dataDemissao) {
    const admissao = new Date(dados.dataAdmissao);
    const demissao = new Date(dados.dataDemissao);
    if (isNaN(admissao.getTime())) {
      errors.push({ field: "dataAdmissao", message: "Data de admissão inválida" });
    }
    if (isNaN(demissao.getTime())) {
      errors.push({ field: "dataDemissao", message: "Data de demissão inválida" });
    }
    if (admissao >= demissao) {
      errors.push({ field: "dataDemissao", message: "Data de demissão deve ser posterior à admissão" });
    }
    if (demissao > new Date()) {
      errors.push({ field: "dataDemissao", message: "Data de demissão não pode ser no futuro" });
    }
  }

  if (typeof dados.salarioBruto !== "number" || dados.salarioBruto <= 0) {
    errors.push({ field: "salarioBruto", message: "Salário bruto deve ser maior que zero" });
  } else if (dados.salarioBruto > 500000) {
    errors.push({ field: "salarioBruto", message: "Salário bruto acima do limite aceito" });
  }

  if (!dados.tipoAvisoPrevio || !["trabalhado", "indenizado", "nao_aplicavel"].includes(dados.tipoAvisoPrevio)) {
    errors.push({ field: "tipoAvisoPrevio", message: "Tipo de aviso prévio inválido" });
  }

  if (typeof dados.dependentes === "number" && (dados.dependentes < 0 || dados.dependentes > 20)) {
    errors.push({ field: "dependentes", message: "Número de dependentes inválido" });
  }

  const camposNumericos = ["mediaHorasExtras", "adicionalNoturno", "comissoes", "outrosAdicionais"];
  for (const campo of camposNumericos) {
    if (typeof dados[campo] === "number" && dados[campo] < 0) {
      errors.push({ field: campo, message: `${campo} não pode ser negativo` });
    }
  }

  return errors;
}

// ==================== CALCULATION ENGINE ====================
function calcularINSS(salarioBruto: number): number {
  let inss = 0;
  let salarioRestante = Math.min(salarioBruto, TETO_INSS);
  let faixaAnterior = 0;

  for (const faixa of TABELA_INSS) {
    if (salarioRestante <= 0) break;
    const baseFaixa = Math.min(salarioRestante, faixa.limite - faixaAnterior);
    inss += baseFaixa * faixa.aliquota;
    salarioRestante -= baseFaixa;
    faixaAnterior = faixa.limite;
  }

  return Number(inss.toFixed(2));
}

function calcularIRRF(baseCalculo: number, dependentes: number, inss: number): number {
  const deducaoDependentes = dependentes * DEDUCAO_DEPENDENTE_IRRF;
  const baseTributavel = baseCalculo - inss - deducaoDependentes;

  if (baseTributavel <= 0) return 0;

  for (const faixa of TABELA_IRRF) {
    if (baseTributavel <= faixa.limite) {
      const irrf = baseTributavel * faixa.aliquota - faixa.deducao;
      return Math.max(0, Number(irrf.toFixed(2)));
    }
  }

  return 0;
}

function calcularDiasAvisoPrevio(anos: number): number {
  const diasAdicionais = Math.min(anos * 3, 60);
  return 30 + diasAdicionais;
}

function differenceInDays(date1: Date, date2: Date): number {
  const diffTime = date1.getTime() - date2.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function differenceInMonths(date1: Date, date2: Date): number {
  return (date1.getFullYear() - date2.getFullYear()) * 12 + (date1.getMonth() - date2.getMonth());
}

function differenceInYears(date1: Date, date2: Date): number {
  return Math.floor(differenceInMonths(date1, date2) / 12);
}

function getDaysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

function calcularRescisao(dados: any) {
  const dataAdmissao = new Date(dados.dataAdmissao);
  const dataDemissao = new Date(dados.dataDemissao);
  const salarioBruto = dados.salarioBruto;
  const tipoRescisao = dados.tipoRescisao;
  const tipoAvisoPrevio = dados.tipoAvisoPrevio;
  const feriasVencidas = dados.feriasVencidas || false;
  const periodosFeriasVencidas = dados.periodosFeriasVencidas || 0;
  const dependentes = dados.dependentes || 0;
  const mediaHorasExtras = dados.mediaHorasExtras || 0;
  const adicionalNoturno = dados.adicionalNoturno || 0;
  const comissoes = dados.comissoes || 0;
  const outrosAdicionais = dados.outrosAdicionais || 0;

  const remuneracaoTotal = salarioBruto + mediaHorasExtras + adicionalNoturno + comissoes + outrosAdicionais;

  const anos = differenceInYears(dataDemissao, dataAdmissao);
  const mesesRestantes = differenceInMonths(dataDemissao, dataAdmissao) % 12;
  const diasRestantes = differenceInDays(dataDemissao, dataAdmissao) % 30;
  const mesesTrabalhados = differenceInMonths(dataDemissao, dataAdmissao);

  const diaTrabalhado = dataDemissao.getDate();
  const saldoSalario = Number(((remuneracaoTotal / 30) * diaTrabalhado).toFixed(2));

  // Aviso prévio
  let diasAvisoPrevio = 0;
  let avisoPrevioIndenizado = 0;

  if (tipoRescisao === "sem_justa_causa" || tipoRescisao === "acordo_mutuo") {
    diasAvisoPrevio = calcularDiasAvisoPrevio(anos);
    if (tipoAvisoPrevio === "indenizado") {
      avisoPrevioIndenizado =
        tipoRescisao === "acordo_mutuo"
          ? Number(((remuneracaoTotal / 30) * diasAvisoPrevio * 0.5).toFixed(2))
          : Number(((remuneracaoTotal / 30) * diasAvisoPrevio).toFixed(2));
    }
  }

  // 13º proporcional
  const mesDemissao = dataDemissao.getMonth();
  let avosDecimoTerceiro = mesDemissao + 1;
  if (diaTrabalhado < 15) {
    avosDecimoTerceiro = Math.max(0, avosDecimoTerceiro - 1);
  }

  let decimoTerceiroProporcional = 0;
  if (tipoRescisao !== "justa_causa") {
    decimoTerceiroProporcional = Number(((remuneracaoTotal / 12) * avosDecimoTerceiro).toFixed(2));
  }

  // Férias vencidas
  let feriasVencidasValor = 0;
  if (feriasVencidas && periodosFeriasVencidas > 0) {
    feriasVencidasValor = Number((remuneracaoTotal * periodosFeriasVencidas).toFixed(2));
  }

  // Férias proporcionais
  const mesesDesdeUltimasFerias = mesesTrabalhados % 12;
  let avosFeriasProporcionais = mesesDesdeUltimasFerias;
  if (diaTrabalhado >= 15) {
    avosFeriasProporcionais += 1;
  }
  avosFeriasProporcionais = Math.min(12, avosFeriasProporcionais);

  let feriasProporcionais = 0;
  if (tipoRescisao !== "justa_causa") {
    feriasProporcionais = Number(((remuneracaoTotal / 12) * avosFeriasProporcionais).toFixed(2));
  }

  // 1/3 constitucional
  const tercoConstitucional =
    tipoRescisao !== "justa_causa"
      ? Number(((feriasVencidasValor + feriasProporcionais) / 3).toFixed(2))
      : Number((feriasVencidasValor / 3).toFixed(2));

  // FGTS
  const fgtsDepositoMes = Number((saldoSalario * 0.08).toFixed(2));
  const fgtsAvisoPrevio = tipoAvisoPrevio === "indenizado" ? Number((avisoPrevioIndenizado * 0.08).toFixed(2)) : 0;
  const saldoFgtsEstimado = Number((mesesTrabalhados * remuneracaoTotal * 0.08).toFixed(2));

  let multaFgts = 0;
  if (tipoRescisao === "sem_justa_causa") {
    multaFgts = Number(((saldoFgtsEstimado + fgtsDepositoMes + fgtsAvisoPrevio) * 0.4).toFixed(2));
  } else if (tipoRescisao === "acordo_mutuo") {
    multaFgts = Number(((saldoFgtsEstimado + fgtsDepositoMes + fgtsAvisoPrevio) * 0.2).toFixed(2));
  }

  // Deduções
  const inss = Number((calcularINSS(saldoSalario) + calcularINSS(decimoTerceiroProporcional)).toFixed(2));
  const irrf = Number(
    (
      calcularIRRF(saldoSalario, dependentes, calcularINSS(saldoSalario)) +
      calcularIRRF(decimoTerceiroProporcional, 0, calcularINSS(decimoTerceiroProporcional))
    ).toFixed(2)
  );

  const totalVerbas = Number(
    (
      saldoSalario +
      avisoPrevioIndenizado +
      decimoTerceiroProporcional +
      feriasVencidasValor +
      feriasProporcionais +
      tercoConstitucional +
      fgtsDepositoMes +
      fgtsAvisoPrevio +
      multaFgts
    ).toFixed(2)
  );

  const totalDeducoes = Number((inss + irrf).toFixed(2));
  const valorLiquido = Number((totalVerbas - totalDeducoes).toFixed(2));

  // Seguro desemprego
  let parcelasSeguroDesemprego = 0;
  if (tipoRescisao === "sem_justa_causa") {
    if (mesesTrabalhados >= 24) parcelasSeguroDesemprego = 5;
    else if (mesesTrabalhados >= 12) parcelasSeguroDesemprego = 4;
    else if (mesesTrabalhados >= 6) parcelasSeguroDesemprego = 4;
    else parcelasSeguroDesemprego = 3;
  }

  return {
    saldoSalario,
    avisoPrevioIndenizado,
    diasAvisoPrevio,
    decimoTerceiroProporcional,
    avosDecimoTerceiro,
    feriasVencidas: feriasVencidasValor,
    feriasProporcionais,
    avosFeriasProporcionais,
    tercoConstitucional,
    fgtsDepositoMes,
    fgtsAvisoPrevio,
    multaFgts,
    saldoFgtsEstimado,
    inss,
    irrf,
    totalVerbas,
    totalDeducoes,
    valorLiquido,
    tempoServicoAnos: anos,
    tempoServicoMeses: mesesRestantes,
    tempoServicoDias: diasRestantes,
    parcelasSeguroDesemprego,
    engineVersion: ENGINE_VERSION,
  };
}

// ==================== MAIN HANDLER ====================
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dados = await req.json();
    console.log("[calcular-rescisao] Input received:", JSON.stringify({ tipo: dados.tipoRescisao, salario: dados.salarioBruto }));

    // Server-side validation
    const validationErrors = validarDados(dados);
    if (validationErrors.length > 0) {
      console.warn("[calcular-rescisao] Validation failed:", JSON.stringify(validationErrors));
      return new Response(
        JSON.stringify({
          success: false,
          errors: validationErrors,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Calculate
    const resultado = calcularRescisao(dados);
    const processingTime = Date.now() - startTime;

    console.log("[calcular-rescisao] Calculation completed in", processingTime, "ms. Valor líquido:", resultado.valorLiquido);

    // Log calculation (async, don't block response)
    try {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      // Create anonymized hash (no PII stored)
      const inputHash = btoa(
        `${dados.tipoRescisao}-${dados.salarioBruto}-${new Date(dados.dataAdmissao).getFullYear()}`
      ).slice(0, 16);

      await supabase.from("calculation_logs").insert({
        calculation_type: "rescisao",
        input_hash: inputHash,
        result_summary: {
          valorLiquido: resultado.valorLiquido,
          totalVerbas: resultado.totalVerbas,
          totalDeducoes: resultado.totalDeducoes,
          tipoRescisao: dados.tipoRescisao,
        },
        engine_version: ENGINE_VERSION,
        processing_time_ms: processingTime,
        validation_errors: [],
      });
    } catch (logError) {
      console.error("[calcular-rescisao] Error logging calculation:", logError);
      // Don't fail the request if logging fails
    }

    return new Response(
      JSON.stringify({
        success: true,
        resultado,
        engineVersion: ENGINE_VERSION,
        processingTimeMs: processingTime,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("[calcular-rescisao] Unexpected error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: "Erro interno no servidor. Tente novamente.",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
