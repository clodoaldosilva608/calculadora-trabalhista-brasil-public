import {
  DadosRescisao,
  ResultadoCalculo,
  TABELA_INSS_2024,
  TABELA_IRRF_2024,
  DEDUCAO_DEPENDENTE_IRRF,
  TETO_INSS_2024,
} from '@/types/rescisao';
import { differenceInDays, differenceInMonths, differenceInYears, getDaysInMonth } from 'date-fns';

export function calcularINSS(salarioBruto: number): number {
  let inss = 0;
  let salarioRestante = Math.min(salarioBruto, TETO_INSS_2024);
  let faixaAnterior = 0;

  for (const faixa of TABELA_INSS_2024) {
    if (salarioRestante <= 0) break;
    
    const baseFaixa = Math.min(salarioRestante, faixa.limite - faixaAnterior);
    inss += baseFaixa * faixa.aliquota;
    salarioRestante -= baseFaixa;
    faixaAnterior = faixa.limite;
  }

  return inss;
}

export function calcularIRRF(baseCalculo: number, dependentes: number, inss: number): number {
  const deducaoDependentes = dependentes * DEDUCAO_DEPENDENTE_IRRF;
  const baseTributavel = baseCalculo - inss - deducaoDependentes;

  if (baseTributavel <= 0) return 0;

  for (const faixa of TABELA_IRRF_2024) {
    if (baseTributavel <= faixa.limite) {
      const irrf = baseTributavel * faixa.aliquota - faixa.deducao;
      return Math.max(0, irrf);
    }
  }

  return 0;
}

export function calcularDiasAvisoPrevio(anos: number): number {
  // 30 dias base + 3 dias por ano trabalhado, máximo 90 dias
  const diasAdicionais = Math.min(anos * 3, 60);
  return 30 + diasAdicionais;
}

export function calcularTempoServico(dataAdmissao: Date, dataDemissao: Date) {
  const anos = differenceInYears(dataDemissao, dataAdmissao);
  const mesesRestantes = differenceInMonths(dataDemissao, dataAdmissao) % 12;
  const diasRestantes = differenceInDays(dataDemissao, dataAdmissao) % 30;

  return { anos, meses: mesesRestantes, dias: diasRestantes };
}

export function calcularParcelasSeguroDesemprego(mesesTrabalhados: number, vezesRecebeu: number = 0): number {
  // Simplificação: primeira solicitação
  if (mesesTrabalhados >= 6 && mesesTrabalhados < 12) return 4;
  if (mesesTrabalhados >= 12 && mesesTrabalhados < 24) return 4;
  if (mesesTrabalhados >= 24) return 5;
  return 3;
}

export function calcularRescisao(dados: DadosRescisao): ResultadoCalculo {
  const { 
    tipoRescisao, 
    dataAdmissao, 
    dataDemissao, 
    salarioBruto,
    tipoAvisoPrevio,
    feriasVencidas,
    periodosFeriasVencidas,
    dependentes,
    mediaHorasExtras,
    adicionalNoturno,
    comissoes,
    outrosAdicionais
  } = dados;

  // Remuneração total mensal
  const remuneracaoTotal = salarioBruto + mediaHorasExtras + adicionalNoturno + comissoes + outrosAdicionais;
  
  // Tempo de serviço
  const tempoServico = calcularTempoServico(dataAdmissao, dataDemissao);
  const mesesTrabalhados = differenceInMonths(dataDemissao, dataAdmissao);

  // Dias trabalhados no mês da rescisão
  const diasNoMes = getDaysInMonth(dataDemissao);
  const diaTrabalhado = dataDemissao.getDate();
  const saldoSalario = (remuneracaoTotal / 30) * diaTrabalhado;

  // Aviso prévio
  let diasAvisoPrevio = 0;
  let avisoPrevioIndenizado = 0;
  
  if (tipoRescisao === 'sem_justa_causa' || tipoRescisao === 'acordo_mutuo') {
    diasAvisoPrevio = calcularDiasAvisoPrevio(tempoServico.anos);
    
    if (tipoAvisoPrevio === 'indenizado') {
      avisoPrevioIndenizado = tipoRescisao === 'acordo_mutuo' 
        ? (remuneracaoTotal / 30) * diasAvisoPrevio * 0.5 // 50% no acordo
        : (remuneracaoTotal / 30) * diasAvisoPrevio;
    }
  }

  // 13º proporcional
  const mesAdmissao = dataAdmissao.getMonth();
  const mesDemissao = dataDemissao.getMonth();
  let avosDecimoTerceiro = mesDemissao + 1; // Meses de janeiro até o mês da demissão
  
  // Se trabalhou menos de 15 dias no mês, não conta o avo
  if (diaTrabalhado < 15) {
    avosDecimoTerceiro = Math.max(0, avosDecimoTerceiro - 1);
  }
  
  let decimoTerceiroProporcional = 0;
  if (tipoRescisao !== 'justa_causa') {
    decimoTerceiroProporcional = (remuneracaoTotal / 12) * avosDecimoTerceiro;
  }

  // Férias
  let feriasVencidasValor = 0;
  if (feriasVencidas && periodosFeriasVencidas > 0) {
    feriasVencidasValor = remuneracaoTotal * periodosFeriasVencidas;
  }

  // Férias proporcionais
  const mesesDesdeUltimasFerias = mesesTrabalhados % 12;
  let avosFeriasProporcionais = mesesDesdeUltimasFerias;
  if (diaTrabalhado >= 15) {
    avosFeriasProporcionais += 1;
  }
  avosFeriasProporcionais = Math.min(12, avosFeriasProporcionais);

  let feriasProporcionais = 0;
  if (tipoRescisao !== 'justa_causa') {
    feriasProporcionais = (remuneracaoTotal / 12) * avosFeriasProporcionais;
  }

  // 1/3 constitucional
  const tercoConstitucional = tipoRescisao !== 'justa_causa' 
    ? (feriasVencidasValor + feriasProporcionais) / 3 
    : feriasVencidasValor / 3;

  // FGTS
  const fgtsDepositoMes = saldoSalario * 0.08;
  const fgtsAvisoPrevio = tipoAvisoPrevio === 'indenizado' ? avisoPrevioIndenizado * 0.08 : 0;
  
  // Saldo FGTS estimado (8% sobre todos os salários)
  const saldoFgtsEstimado = mesesTrabalhados * remuneracaoTotal * 0.08;

  // Multa FGTS
  let multaFgts = 0;
  if (tipoRescisao === 'sem_justa_causa') {
    multaFgts = (saldoFgtsEstimado + fgtsDepositoMes + fgtsAvisoPrevio) * 0.40;
  } else if (tipoRescisao === 'acordo_mutuo') {
    multaFgts = (saldoFgtsEstimado + fgtsDepositoMes + fgtsAvisoPrevio) * 0.20;
  }

  // Cálculo de deduções
  const baseINSS = saldoSalario + decimoTerceiroProporcional;
  const inss = calcularINSS(saldoSalario) + calcularINSS(decimoTerceiroProporcional);
  const irrf = calcularIRRF(saldoSalario, dependentes, calcularINSS(saldoSalario)) + 
               calcularIRRF(decimoTerceiroProporcional, 0, calcularINSS(decimoTerceiroProporcional));

  // Totais
  const totalVerbas = 
    saldoSalario + 
    avisoPrevioIndenizado + 
    decimoTerceiroProporcional + 
    feriasVencidasValor + 
    feriasProporcionais + 
    tercoConstitucional +
    fgtsDepositoMes +
    fgtsAvisoPrevio +
    multaFgts;

  const totalDeducoes = inss + irrf;
  const valorLiquido = totalVerbas - totalDeducoes;

  // Parcelas de seguro-desemprego
  let parcelasSeguroDesemprego = 0;
  if (tipoRescisao === 'sem_justa_causa') {
    parcelasSeguroDesemprego = calcularParcelasSeguroDesemprego(mesesTrabalhados);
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
    tempoServicoAnos: tempoServico.anos,
    tempoServicoMeses: tempoServico.meses,
    tempoServicoDias: tempoServico.dias,
    parcelasSeguroDesemprego,
  };
}

export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);
}
