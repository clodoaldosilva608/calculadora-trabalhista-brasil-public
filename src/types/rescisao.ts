export type TipoRescisao = 
  | 'sem_justa_causa'
  | 'justa_causa'
  | 'pedido_demissao'
  | 'acordo_mutuo'
  | 'fim_contrato_experiencia';

export type TipoAvisoPrevio = 'trabalhado' | 'indenizado' | 'nao_aplicavel';

export interface DadosRescisao {
  tipoRescisao: TipoRescisao;
  dataAdmissao: Date;
  dataDemissao: Date;
  salarioBruto: number;
  tipoAvisoPrevio: TipoAvisoPrevio;
  feriasVencidas: boolean;
  periodosFeriasVencidas: number;
  dependentes: number;
  mediaHorasExtras: number;
  adicionalNoturno: number;
  comissoes: number;
  outrosAdicionais: number;
}

export interface ResultadoCalculo {
  // Verbas rescisórias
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
  fgtsAvisoPrevio: number;
  multaFgts: number;
  saldoFgtsEstimado: number;

  // Deduções
  inss: number;
  irrf: number;

  // Totais
  totalVerbas: number;
  totalDeducoes: number;
  valorLiquido: number;

  // Informações adicionais
  tempoServicoAnos: number;
  tempoServicoMeses: number;
  tempoServicoDias: number;
  parcelasSeguroDesemprego: number;
}

// Tabelas INSS 2024
export const TABELA_INSS_2024 = [
  { limite: 1412.00, aliquota: 0.075 },
  { limite: 2666.68, aliquota: 0.09 },
  { limite: 4000.03, aliquota: 0.12 },
  { limite: 7786.02, aliquota: 0.14 },
];

// Tabela IRRF 2024
export const TABELA_IRRF_2024 = [
  { limite: 2259.20, aliquota: 0, deducao: 0 },
  { limite: 2826.65, aliquota: 0.075, deducao: 169.44 },
  { limite: 3751.05, aliquota: 0.15, deducao: 381.44 },
  { limite: 4664.68, aliquota: 0.225, deducao: 662.77 },
  { limite: Infinity, aliquota: 0.275, deducao: 896.00 },
];

export const DEDUCAO_DEPENDENTE_IRRF = 189.59;
export const TETO_INSS_2024 = 7786.02;

// Interface for saved calculations from database
export interface SavedCalculation {
  id: string;
  title: string;
  calculation_type: string;
  input_data: Record<string, unknown>;
  result_data: Record<string, unknown>;
  created_at: string;
  updated_at?: string;
  user_id?: string;
}

export const SALARIO_FAMILIA_2024 = [
  { limite: 1819.26, valor: 62.04 },
];
