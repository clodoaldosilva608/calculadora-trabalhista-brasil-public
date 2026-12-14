import { differenceInDays, differenceInMonths, differenceInYears } from 'date-fns';

// Tabelas específicas para empregado doméstico 2024
export const TABELA_INSS_DOMESTICO_2024 = [
  { limite: 1412.00, aliquota: 0.075 },
  { limite: 2666.68, aliquota: 0.09 },
  { limite: 4000.03, aliquota: 0.12 },
  { limite: 7786.02, aliquota: 0.14 },
];

export const FGTS_ALIQUOTA_DOMESTICO = 0.08;
export const MULTA_FGTS_DOMESTICO = 0.40;
export const INDENIZACAO_COMPENSATORIA = 0.034; // 3,4% do saldo FGTS mensal (antecipada)

export interface DadosDomestico {
  dataAdmissao: Date;
  dataDemissao: Date;
  salarioBruto: number;
  tipoRescisao: 'sem_justa_causa' | 'justa_causa' | 'pedido_demissao' | 'acordo_mutuo';
  tipoAvisoPrevio: 'trabalhado' | 'indenizado' | 'nao_aplicavel';
  feriasVencidas: boolean;
  periodosFeriasVencidas: number;
  valeTransporte: number;
  valeAlimentacao: number;
}

export interface ResultadoDomestico {
  saldoSalario: number;
  avisoPrevioIndenizado: number;
  diasAvisoPrevio: number;
  decimoTerceiroProporcional: number;
  avosDecimoTerceiro: number;
  feriasVencidas: number;
  feriasProporcionais: number;
  avosFeriasProporcionais: number;
  tercoConstitucional: number;
  fgtsDepositoMes: number;
  fgtsSaldoEstimado: number;
  multaFgts: number;
  indenizacaoCompensatoria: number;
  inss: number;
  totalVerbas: number;
  totalDeducoes: number;
  valorLiquido: number;
  tempoServicoAnos: number;
  tempoServicoMeses: number;
  tempoServicoDias: number;
}

export function calcularINSSDomestico(salario: number): number {
  let inss = 0;
  let salarioRestante = salario;
  let faixaAnterior = 0;

  for (const faixa of TABELA_INSS_DOMESTICO_2024) {
    if (salarioRestante <= 0) break;
    
    const faixaAtual = faixa.limite - faixaAnterior;
    const baseCalculo = Math.min(salarioRestante, faixaAtual);
    inss += baseCalculo * faixa.aliquota;
    salarioRestante -= faixaAtual;
    faixaAnterior = faixa.limite;
  }

  return Math.min(inss, 908.85); // Teto INSS 2024
}

export function calcularDiasAvisoPrevioDomestico(anos: number): number {
  const diasExtras = Math.min(anos * 3, 60);
  return 30 + diasExtras;
}

export function calcularTempoServicoDomestico(dataAdmissao: Date, dataDemissao: Date) {
  const anos = differenceInYears(dataDemissao, dataAdmissao);
  const meses = differenceInMonths(dataDemissao, dataAdmissao) % 12;
  const dias = differenceInDays(dataDemissao, dataAdmissao) % 30;
  return { anos, meses, dias };
}

export function calcularRescisaoDomestico(dados: DadosDomestico): ResultadoDomestico {
  const { dataAdmissao, dataDemissao, salarioBruto, tipoRescisao, tipoAvisoPrevio } = dados;
  
  const tempoServico = calcularTempoServicoDomestico(dataAdmissao, dataDemissao);
  const salarioDia = salarioBruto / 30;
  
  // Saldo de salário (dias trabalhados no mês)
  const diasTrabalhados = dataDemissao.getDate();
  const saldoSalario = salarioDia * diasTrabalhados;
  
  // Aviso prévio
  let diasAvisoPrevio = 0;
  let avisoPrevioIndenizado = 0;
  
  if (tipoRescisao === 'sem_justa_causa' && tipoAvisoPrevio === 'indenizado') {
    diasAvisoPrevio = calcularDiasAvisoPrevioDomestico(tempoServico.anos);
    avisoPrevioIndenizado = salarioDia * diasAvisoPrevio;
  } else if (tipoRescisao === 'acordo_mutuo' && tipoAvisoPrevio === 'indenizado') {
    diasAvisoPrevio = Math.floor(calcularDiasAvisoPrevioDomestico(tempoServico.anos) / 2);
    avisoPrevioIndenizado = salarioDia * diasAvisoPrevio;
  }
  
  // 13º proporcional
  const mesFinal = dataDemissao.getMonth() + 1;
  const diasNoMes = dataDemissao.getDate();
  const avosDecimoTerceiro = diasNoMes >= 15 ? mesFinal : mesFinal - 1;
  const decimoTerceiroProporcional = tipoRescisao !== 'justa_causa' 
    ? (salarioBruto / 12) * avosDecimoTerceiro 
    : 0;
  
  // Férias vencidas
  const feriasVencidas = dados.feriasVencidas 
    ? salarioBruto * dados.periodosFeriasVencidas 
    : 0;
  
  // Férias proporcionais
  const mesesParaFerias = differenceInMonths(dataDemissao, dataAdmissao) % 12;
  const avosFeriasProporcionais = diasNoMes >= 15 ? mesesParaFerias + 1 : mesesParaFerias;
  const feriasProporcionais = tipoRescisao !== 'justa_causa'
    ? (salarioBruto / 12) * avosFeriasProporcionais
    : 0;
  
  // 1/3 constitucional
  const tercoConstitucional = (feriasVencidas + feriasProporcionais) / 3;
  
  // FGTS
  const mesesTrabalhados = differenceInMonths(dataDemissao, dataAdmissao);
  const fgtsDepositoMes = salarioBruto * FGTS_ALIQUOTA_DOMESTICO;
  const fgtsSaldoEstimado = fgtsDepositoMes * mesesTrabalhados;
  
  // Multa FGTS e indenização compensatória
  let multaFgts = 0;
  let indenizacaoCompensatoria = 0;
  
  if (tipoRescisao === 'sem_justa_causa') {
    multaFgts = fgtsSaldoEstimado * MULTA_FGTS_DOMESTICO;
    // Indenização compensatória já depositada pelo empregador (3,4% mensal)
    indenizacaoCompensatoria = (salarioBruto * INDENIZACAO_COMPENSATORIA) * mesesTrabalhados;
  } else if (tipoRescisao === 'acordo_mutuo') {
    multaFgts = fgtsSaldoEstimado * 0.20; // 20% no acordo
  }
  
  // INSS
  const inss = calcularINSSDomestico(saldoSalario);
  
  // Totais
  const totalVerbas = saldoSalario + avisoPrevioIndenizado + decimoTerceiroProporcional +
    feriasVencidas + feriasProporcionais + tercoConstitucional + multaFgts + indenizacaoCompensatoria;
  
  const totalDeducoes = inss;
  const valorLiquido = totalVerbas - totalDeducoes;
  
  return {
    saldoSalario,
    avisoPrevioIndenizado,
    diasAvisoPrevio,
    decimoTerceiroProporcional,
    avosDecimoTerceiro,
    feriasVencidas,
    feriasProporcionais,
    avosFeriasProporcionais,
    tercoConstitucional,
    fgtsDepositoMes,
    fgtsSaldoEstimado,
    multaFgts,
    indenizacaoCompensatoria,
    inss,
    totalVerbas,
    totalDeducoes,
    valorLiquido,
    tempoServicoAnos: tempoServico.anos,
    tempoServicoMeses: tempoServico.meses,
    tempoServicoDias: tempoServico.dias,
  };
}
