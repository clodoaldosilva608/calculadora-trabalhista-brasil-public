// Tabelas INSS 2024
const tabelaINSS = [
  { limite: 1412.00, aliquota: 0.075 },
  { limite: 2666.68, aliquota: 0.09 },
  { limite: 4000.03, aliquota: 0.12 },
  { limite: 7786.02, aliquota: 0.14 },
];

// Tabela IRRF 2024
const tabelaIRRF = [
  { limite: 2259.20, aliquota: 0, deducao: 0 },
  { limite: 2826.65, aliquota: 0.075, deducao: 169.44 },
  { limite: 3751.05, aliquota: 0.15, deducao: 381.44 },
  { limite: 4664.68, aliquota: 0.225, deducao: 662.77 },
  { limite: Infinity, aliquota: 0.275, deducao: 896.00 },
];

const DEDUCAO_POR_DEPENDENTE = 189.59;

export interface DadosSalario {
  salarioBruto: number;
  numeroDependentes: number;
  outrasDeducoes: number;
  valeTransporte: boolean;
  valeRefeicao: number;
  planoSaude: number;
  outrosBeneficios: number;
}

export interface ResultadoSalarioLiquido {
  salarioBruto: number;
  inss: number;
  baseIRRF: number;
  irrf: number;
  descontoVT: number;
  totalDescontos: number;
  salarioLiquido: number;
  totalBeneficios: number;
  rendaTotal: number;
  faixaINSS: string;
  faixaIRRF: string;
  aliquotaEfetivaIRRF: number;
}

export function calcularINSS(salarioBruto: number): { valor: number; faixa: string } {
  let inss = 0;
  let salarioRestante = salarioBruto;
  let faixaAnterior = 0;
  let faixa = '';

  for (const { limite, aliquota } of tabelaINSS) {
    if (salarioRestante <= 0) break;

    const baseCalculo = Math.min(salarioRestante, limite - faixaAnterior);
    inss += baseCalculo * aliquota;
    
    if (salarioBruto <= limite) {
      faixa = `${(aliquota * 100).toFixed(1)}%`;
      break;
    }
    
    faixaAnterior = limite;
    salarioRestante -= baseCalculo;
  }

  // Teto do INSS
  const tetoINSS = 908.85; // 2024
  if (inss > tetoINSS) {
    inss = tetoINSS;
    faixa = '14% (teto)';
  }

  return { valor: Number(inss.toFixed(2)), faixa };
}

export function calcularIRRF(
  baseCalculo: number,
  numeroDependentes: number
): { valor: number; faixa: string; aliquotaEfetiva: number } {
  const deducaoDependentes = numeroDependentes * DEDUCAO_POR_DEPENDENTE;
  const baseTributavel = Math.max(0, baseCalculo - deducaoDependentes);

  for (const { limite, aliquota, deducao } of tabelaIRRF) {
    if (baseTributavel <= limite) {
      const irrf = Math.max(0, baseTributavel * aliquota - deducao);
      const aliquotaEfetiva = baseTributavel > 0 ? (irrf / baseTributavel) * 100 : 0;
      
      return {
        valor: Number(irrf.toFixed(2)),
        faixa: aliquota === 0 ? 'Isento' : `${(aliquota * 100).toFixed(1)}%`,
        aliquotaEfetiva: Number(aliquotaEfetiva.toFixed(2)),
      };
    }
  }

  return { valor: 0, faixa: 'Isento', aliquotaEfetiva: 0 };
}

export function calcularSalarioLiquido(dados: DadosSalario): ResultadoSalarioLiquido {
  const { 
    salarioBruto, 
    numeroDependentes, 
    outrasDeducoes,
    valeTransporte,
    valeRefeicao,
    planoSaude,
    outrosBeneficios
  } = dados;

  // Calcular INSS
  const { valor: inss, faixa: faixaINSS } = calcularINSS(salarioBruto);

  // Base de cálculo do IRRF
  const baseIRRF = salarioBruto - inss - outrasDeducoes;

  // Calcular IRRF
  const { valor: irrf, faixa: faixaIRRF, aliquotaEfetiva } = calcularIRRF(baseIRRF, numeroDependentes);

  // Desconto VT (6% do salário bruto, limitado ao valor do benefício)
  const descontoVT = valeTransporte ? Math.min(salarioBruto * 0.06, 300) : 0;

  // Total de descontos
  const totalDescontos = inss + irrf + descontoVT;

  // Salário líquido
  const salarioLiquido = salarioBruto - totalDescontos;

  // Total de benefícios
  const totalBeneficios = valeRefeicao + planoSaude + outrosBeneficios;

  // Renda total (salário + benefícios)
  const rendaTotal = salarioLiquido + totalBeneficios;

  return {
    salarioBruto,
    inss,
    baseIRRF: Number(baseIRRF.toFixed(2)),
    irrf,
    descontoVT: Number(descontoVT.toFixed(2)),
    totalDescontos: Number(totalDescontos.toFixed(2)),
    salarioLiquido: Number(salarioLiquido.toFixed(2)),
    totalBeneficios,
    rendaTotal: Number(rendaTotal.toFixed(2)),
    faixaINSS,
    faixaIRRF,
    aliquotaEfetivaIRRF: aliquotaEfetiva,
  };
}
