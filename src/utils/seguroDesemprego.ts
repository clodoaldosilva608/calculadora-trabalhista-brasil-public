// Tabela do Seguro-Desemprego 2024
export const TABELA_SEGURO_DESEMPREGO_2024 = {
  faixa1: { limite: 2041.39, multiplicador: 0.8 },
  faixa2: { limite: 3402.65, multiplicador: 0.5, adicional: 1633.11 },
  faixa3: { valorFixo: 2313.74 },
  tetoMinimo: 1412.00, // Salário mínimo 2024
};

export interface DadosSeguroDesemprego {
  salarioMedio: number;
  mesesTrabalhados: number;
  solicitacoesAnteriores: number; // 0 = primeira vez, 1 = segunda, 2+ = terceira em diante
}

export interface ResultadoSeguroDesemprego {
  temDireito: boolean;
  mensagemErro?: string;
  valorParcela: number;
  numeroParcelas: number;
  valorTotal: number;
  detalhamento: {
    faixaUsada: string;
    calculoDetalhado: string;
  };
}

export function calcularParcela(salarioMedio: number): number {
  const tabela = TABELA_SEGURO_DESEMPREGO_2024;
  
  if (salarioMedio <= tabela.faixa1.limite) {
    // Faixa 1: multiplica por 0.8
    return Math.max(
      salarioMedio * tabela.faixa1.multiplicador,
      tabela.tetoMinimo
    );
  } else if (salarioMedio <= tabela.faixa2.limite) {
    // Faixa 2: o que exceder a faixa 1, multiplica por 0.5 e soma ao valor base
    const excedente = salarioMedio - tabela.faixa1.limite;
    return tabela.faixa2.adicional + (excedente * tabela.faixa2.multiplicador);
  } else {
    // Faixa 3: valor fixo (teto)
    return tabela.faixa3.valorFixo;
  }
}

export function calcularNumeroParcelas(
  mesesTrabalhados: number, 
  solicitacoesAnteriores: number
): { parcelas: number; minimoMeses: number } {
  // Primeira solicitação
  if (solicitacoesAnteriores === 0) {
    if (mesesTrabalhados < 12) {
      return { parcelas: 0, minimoMeses: 12 };
    } else if (mesesTrabalhados < 24) {
      return { parcelas: 4, minimoMeses: 12 };
    } else {
      return { parcelas: 5, minimoMeses: 12 };
    }
  }
  
  // Segunda solicitação
  if (solicitacoesAnteriores === 1) {
    if (mesesTrabalhados < 9) {
      return { parcelas: 0, minimoMeses: 9 };
    } else if (mesesTrabalhados < 12) {
      return { parcelas: 3, minimoMeses: 9 };
    } else if (mesesTrabalhados < 24) {
      return { parcelas: 4, minimoMeses: 9 };
    } else {
      return { parcelas: 5, minimoMeses: 9 };
    }
  }
  
  // Terceira solicitação em diante
  if (mesesTrabalhados < 6) {
    return { parcelas: 0, minimoMeses: 6 };
  } else if (mesesTrabalhados < 12) {
    return { parcelas: 3, minimoMeses: 6 };
  } else if (mesesTrabalhados < 24) {
    return { parcelas: 4, minimoMeses: 6 };
  } else {
    return { parcelas: 5, minimoMeses: 6 };
  }
}

export function calcularSeguroDesemprego(dados: DadosSeguroDesemprego): ResultadoSeguroDesemprego {
  const { salarioMedio, mesesTrabalhados, solicitacoesAnteriores } = dados;
  
  const { parcelas, minimoMeses } = calcularNumeroParcelas(mesesTrabalhados, solicitacoesAnteriores);
  
  if (parcelas === 0) {
    const solicitacao = solicitacoesAnteriores === 0 
      ? 'primeira' 
      : solicitacoesAnteriores === 1 
        ? 'segunda' 
        : 'terceira ou posterior';
    
    return {
      temDireito: false,
      mensagemErro: `Para a ${solicitacao} solicitação, é necessário ter trabalhado pelo menos ${minimoMeses} meses nos últimos 18 meses anteriores à dispensa.`,
      valorParcela: 0,
      numeroParcelas: 0,
      valorTotal: 0,
      detalhamento: {
        faixaUsada: 'N/A',
        calculoDetalhado: 'Tempo de trabalho insuficiente para o benefício.',
      },
    };
  }
  
  const valorParcela = calcularParcela(salarioMedio);
  const valorTotal = valorParcela * parcelas;
  
  // Determinar a faixa usada
  const tabela = TABELA_SEGURO_DESEMPREGO_2024;
  let faixaUsada: string;
  let calculoDetalhado: string;
  
  if (salarioMedio <= tabela.faixa1.limite) {
    faixaUsada = 'Faixa 1';
    calculoDetalhado = `R$ ${salarioMedio.toFixed(2)} × 0,80 = R$ ${valorParcela.toFixed(2)}`;
  } else if (salarioMedio <= tabela.faixa2.limite) {
    const excedente = salarioMedio - tabela.faixa1.limite;
    faixaUsada = 'Faixa 2';
    calculoDetalhado = `R$ ${tabela.faixa2.adicional.toFixed(2)} + (R$ ${excedente.toFixed(2)} × 0,50) = R$ ${valorParcela.toFixed(2)}`;
  } else {
    faixaUsada = 'Faixa 3 (Teto)';
    calculoDetalhado = `Valor fixo do teto: R$ ${tabela.faixa3.valorFixo.toFixed(2)}`;
  }
  
  return {
    temDireito: true,
    valorParcela,
    numeroParcelas: parcelas,
    valorTotal,
    detalhamento: {
      faixaUsada,
      calculoDetalhado,
    },
  };
}
