import { differenceInDays, differenceInMonths, differenceInYears } from 'date-fns';

// Trabalhador rural tem regras específicas
export const TABELA_INSS_RURAL_2024 = [
  { limite: 1412.00, aliquota: 0.075 },
  { limite: 2666.68, aliquota: 0.09 },
  { limite: 4000.03, aliquota: 0.12 },
  { limite: 7786.02, aliquota: 0.14 },
];

export const FGTS_ALIQUOTA_RURAL = 0.08;
export const MULTA_FGTS_RURAL = 0.40;

// Tipos de contrato rural
export type TipoContratoRural = 'permanente' | 'safra' | 'temporario';

export interface DadosRural {
  dataAdmissao: Date;
  dataDemissao: Date;
  salarioBruto: number;
  tipoContrato: TipoContratoRural;
  tipoRescisao: 'sem_justa_causa' | 'justa_causa' | 'pedido_demissao' | 'acordo_mutuo' | 'fim_safra';
  tipoAvisoPrevio: 'trabalhado' | 'indenizado' | 'nao_aplicavel';
  feriasVencidas: boolean;
  periodosFeriasVencidas: number;
  insalubridade: boolean;
  percentualInsalubridade: number; // 10%, 20% ou 40%
  periculosidade: boolean;
  horasInItinere: number; // Horas de deslocamento (até 2017 era obrigatório)
}

export interface ResultadoRural {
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
  adicionalInsalubridade: number;
  adicionalPericulosidade: number;
  inss: number;
  totalVerbas: number;
  totalDeducoes: number;
  valorLiquido: number;
  tempoServicoAnos: number;
  tempoServicoMeses: number;
  tempoServicoDias: number;
  observacoes: string[];
}

export function calcularINSSRural(salario: number): number {
  let inss = 0;
  let salarioRestante = salario;
  let faixaAnterior = 0;

  for (const faixa of TABELA_INSS_RURAL_2024) {
    if (salarioRestante <= 0) break;
    
    const faixaAtual = faixa.limite - faixaAnterior;
    const baseCalculo = Math.min(salarioRestante, faixaAtual);
    inss += baseCalculo * faixa.aliquota;
    salarioRestante -= faixaAtual;
    faixaAnterior = faixa.limite;
  }

  return Math.min(inss, 908.85); // Teto INSS 2024
}

export function calcularDiasAvisoPrevioRural(anos: number, tipoContrato: TipoContratoRural): number {
  // Contrato de safra não tem aviso prévio (término natural)
  if (tipoContrato === 'safra') return 0;
  
  const diasExtras = Math.min(anos * 3, 60);
  return 30 + diasExtras;
}

export function calcularTempoServicoRural(dataAdmissao: Date, dataDemissao: Date) {
  const anos = differenceInYears(dataDemissao, dataAdmissao);
  const meses = differenceInMonths(dataDemissao, dataAdmissao) % 12;
  const dias = differenceInDays(dataDemissao, dataAdmissao) % 30;
  return { anos, meses, dias };
}

export function calcularRescisaoRural(dados: DadosRural): ResultadoRural {
  const { 
    dataAdmissao, dataDemissao, salarioBruto, tipoContrato, tipoRescisao, tipoAvisoPrevio,
    insalubridade, percentualInsalubridade, periculosidade
  } = dados;
  
  const tempoServico = calcularTempoServicoRural(dataAdmissao, dataDemissao);
  const observacoes: string[] = [];
  
  // Adicionais
  const salarioMinimo = 1412.00;
  let adicionalInsalubridade = 0;
  let adicionalPericulosidade = 0;
  
  if (insalubridade) {
    adicionalInsalubridade = salarioMinimo * (percentualInsalubridade / 100);
    observacoes.push(`Adicional de insalubridade: ${percentualInsalubridade}% do salário mínimo`);
  }
  
  if (periculosidade) {
    adicionalPericulosidade = salarioBruto * 0.30; // 30% do salário base
    observacoes.push('Adicional de periculosidade: 30% do salário base');
  }
  
  const salarioTotal = salarioBruto + adicionalInsalubridade + adicionalPericulosidade;
  const salarioDia = salarioTotal / 30;
  
  // Saldo de salário
  const diasTrabalhados = dataDemissao.getDate();
  const saldoSalario = salarioDia * diasTrabalhados;
  
  // Aviso prévio
  let diasAvisoPrevio = 0;
  let avisoPrevioIndenizado = 0;
  
  // Fim de safra não gera aviso prévio
  if (tipoRescisao !== 'fim_safra' && tipoRescisao !== 'justa_causa') {
    if (tipoRescisao === 'sem_justa_causa' && tipoAvisoPrevio === 'indenizado') {
      diasAvisoPrevio = calcularDiasAvisoPrevioRural(tempoServico.anos, tipoContrato);
      avisoPrevioIndenizado = salarioDia * diasAvisoPrevio;
    } else if (tipoRescisao === 'acordo_mutuo' && tipoAvisoPrevio === 'indenizado') {
      diasAvisoPrevio = Math.floor(calcularDiasAvisoPrevioRural(tempoServico.anos, tipoContrato) / 2);
      avisoPrevioIndenizado = salarioDia * diasAvisoPrevio;
    }
  }
  
  if (tipoContrato === 'safra') {
    observacoes.push('Contrato de safra: término natural não gera aviso prévio');
  }
  
  // 13º proporcional
  const mesFinal = dataDemissao.getMonth() + 1;
  const diasNoMes = dataDemissao.getDate();
  const avosDecimoTerceiro = diasNoMes >= 15 ? mesFinal : mesFinal - 1;
  const decimoTerceiroProporcional = tipoRescisao !== 'justa_causa' 
    ? (salarioTotal / 12) * avosDecimoTerceiro 
    : 0;
  
  // Férias vencidas
  const feriasVencidas = dados.feriasVencidas 
    ? salarioTotal * dados.periodosFeriasVencidas 
    : 0;
  
  // Férias proporcionais
  const mesesParaFerias = differenceInMonths(dataDemissao, dataAdmissao) % 12;
  const avosFeriasProporcionais = diasNoMes >= 15 ? mesesParaFerias + 1 : mesesParaFerias;
  
  // Trabalhador rural com contrato de safra: férias proporcionais sempre devidas
  const feriasProporcionais = tipoRescisao !== 'justa_causa'
    ? (salarioTotal / 12) * avosFeriasProporcionais
    : 0;
  
  // 1/3 constitucional
  const tercoConstitucional = (feriasVencidas + feriasProporcionais) / 3;
  
  // FGTS
  const mesesTrabalhados = differenceInMonths(dataDemissao, dataAdmissao);
  const fgtsDepositoMes = salarioTotal * FGTS_ALIQUOTA_RURAL;
  const fgtsSaldoEstimado = fgtsDepositoMes * mesesTrabalhados;
  
  // Multa FGTS
  let multaFgts = 0;
  
  if (tipoRescisao === 'sem_justa_causa' || tipoRescisao === 'fim_safra') {
    multaFgts = fgtsSaldoEstimado * MULTA_FGTS_RURAL;
    if (tipoRescisao === 'fim_safra') {
      observacoes.push('Fim de safra: trabalhador tem direito à multa de 40% do FGTS');
    }
  } else if (tipoRescisao === 'acordo_mutuo') {
    multaFgts = fgtsSaldoEstimado * 0.20;
  }
  
  // INSS
  const inss = calcularINSSRural(saldoSalario);
  
  // Totais
  const totalVerbas = saldoSalario + avisoPrevioIndenizado + decimoTerceiroProporcional +
    feriasVencidas + feriasProporcionais + tercoConstitucional + multaFgts +
    adicionalInsalubridade + adicionalPericulosidade;
  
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
    adicionalInsalubridade,
    adicionalPericulosidade,
    inss,
    totalVerbas,
    totalDeducoes,
    valorLiquido,
    tempoServicoAnos: tempoServico.anos,
    tempoServicoMeses: tempoServico.meses,
    tempoServicoDias: tempoServico.dias,
    observacoes,
  };
}
