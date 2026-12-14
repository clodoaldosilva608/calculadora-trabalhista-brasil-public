import { differenceInYears, differenceInMonths, addYears, addMonths, isBefore, isAfter } from 'date-fns';

export interface DadosAposentadoria {
  dataNascimento: Date;
  genero: 'masculino' | 'feminino';
  dataPrimeiroEmprego: Date;
  tempoContribuicaoAnos: number;
  tempoContribuicaoMeses: number;
}

export interface RegraAposentadoria {
  nome: string;
  descricao: string;
  dataElegibilidade: Date | null;
  idadeMinima: number | null;
  tempoContribuicaoMinimo: number;
  pontosNecessarios?: number;
  pedagio?: number;
  elegivel: boolean;
  motivoInelegibilidade?: string;
}

export interface ResultadoAposentadoria {
  regras: RegraAposentadoria[];
  melhorOpcao: RegraAposentadoria | null;
  idadeAtual: number;
  tempoContribuicaoTotal: number;
  pontosAtuais: number;
}

// Reforma da Previdência - EC 103/2019
// Data de vigência: 13/11/2019
const DATA_REFORMA = new Date(2019, 10, 13);

function calcularIdade(dataNascimento: Date, dataReferencia: Date = new Date()): number {
  return differenceInYears(dataReferencia, dataNascimento);
}

function calcularPontosTransicao(ano: number, genero: 'masculino' | 'feminino'): number {
  // Pontos iniciais em 2019
  const pontosIniciais = genero === 'masculino' ? 96 : 86;
  // Aumenta 1 ponto por ano até 2028 (homens: 105) ou 2033 (mulheres: 100)
  const pontosMaximos = genero === 'masculino' ? 105 : 100;
  const anosDesde2019 = ano - 2019;
  return Math.min(pontosIniciais + anosDesde2019, pontosMaximos);
}

function calcularIdadeMinimaTransicao(ano: number, genero: 'masculino' | 'feminino'): number {
  // Idade inicial em 2019
  const idadeInicial = genero === 'masculino' ? 61 : 56;
  // Aumenta 6 meses por ano
  const mesesAdicionais = (ano - 2019) * 6;
  const idadeFinal = genero === 'masculino' ? 65 : 62;
  return Math.min(idadeInicial + mesesAdicionais / 12, idadeFinal);
}

export function calcularAposentadoria(dados: DadosAposentadoria): ResultadoAposentadoria {
  const hoje = new Date();
  const { dataNascimento, genero, tempoContribuicaoAnos, tempoContribuicaoMeses } = dados;
  
  const idadeAtual = calcularIdade(dataNascimento);
  const tempoContribuicaoTotal = tempoContribuicaoAnos + tempoContribuicaoMeses / 12;
  const pontosAtuais = idadeAtual + tempoContribuicaoTotal;

  const regras: RegraAposentadoria[] = [];

  // 1. REGRA PERMANENTE (Nova regra)
  const idadeMinimaPermamente = genero === 'masculino' ? 65 : 62;
  const tempoMinimoContribuicao = genero === 'masculino' ? 20 : 15;
  
  let dataElegibilidadePermamente: Date | null = null;
  let elegivelPermanente = false;
  let motivoInelegibilidadePermanente: string | undefined;

  if (idadeAtual >= idadeMinimaPermamente && tempoContribuicaoTotal >= tempoMinimoContribuicao) {
    dataElegibilidadePermamente = hoje;
    elegivelPermanente = true;
  } else {
    // Calcular quando será elegível
    const anosParaIdade = Math.max(0, idadeMinimaPermamente - idadeAtual);
    const anosParaTempo = Math.max(0, tempoMinimoContribuicao - tempoContribuicaoTotal);
    const anosNecessarios = Math.max(anosParaIdade, anosParaTempo);
    dataElegibilidadePermamente = addYears(hoje, Math.ceil(anosNecessarios));
    
    if (idadeAtual < idadeMinimaPermamente) {
      motivoInelegibilidadePermanente = `Faltam ${idadeMinimaPermamente - idadeAtual} anos para idade mínima`;
    } else {
      motivoInelegibilidadePermanente = `Faltam ${(tempoMinimoContribuicao - tempoContribuicaoTotal).toFixed(1)} anos de contribuição`;
    }
  }

  regras.push({
    nome: 'Regra Permanente',
    descricao: `Idade mínima de ${idadeMinimaPermamente} anos e ${tempoMinimoContribuicao} anos de contribuição`,
    dataElegibilidade: dataElegibilidadePermamente,
    idadeMinima: idadeMinimaPermamente,
    tempoContribuicaoMinimo: tempoMinimoContribuicao,
    elegivel: elegivelPermanente,
    motivoInelegibilidade: motivoInelegibilidadePermanente,
  });

  // 2. REGRA DE TRANSIÇÃO: Sistema de Pontos
  const anoAtual = hoje.getFullYear();
  const pontosNecessarios = calcularPontosTransicao(anoAtual, genero);
  const tempoMinimoContribuicaoPontos = genero === 'masculino' ? 35 : 30;
  
  let elegivelPontos = false;
  let dataElegibilidadePontos: Date | null = null;
  let motivoInelegibilidadePontos: string | undefined;

  if (pontosAtuais >= pontosNecessarios && tempoContribuicaoTotal >= tempoMinimoContribuicaoPontos) {
    dataElegibilidadePontos = hoje;
    elegivelPontos = true;
  } else {
    // Calcular quando atingirá os pontos necessários
    // Cada ano que passa: +1 idade +1 contribuição +1 pontos exigidos = ganho líquido de 1 ponto
    const pontosMaxFinal = genero === 'masculino' ? 105 : 100;
    let anosParaPontos = 0;
    let pontosFuturos = pontosAtuais;
    let tempoFuturo = tempoContribuicaoTotal;
    
    while (pontosFuturos < pontosMaxFinal && anosParaPontos < 50) {
      anosParaPontos++;
      pontosFuturos += 2; // +1 idade +1 contribuição
      tempoFuturo += 1;
      const pontosExigidos = calcularPontosTransicao(anoAtual + anosParaPontos, genero);
      if (pontosFuturos >= pontosExigidos && tempoFuturo >= tempoMinimoContribuicaoPontos) {
        break;
      }
    }
    
    if (anosParaPontos < 50) {
      dataElegibilidadePontos = addYears(hoje, anosParaPontos);
    }
    
    motivoInelegibilidadePontos = `Pontos atuais: ${pontosAtuais.toFixed(0)} / Necessários: ${pontosNecessarios}`;
  }

  regras.push({
    nome: 'Sistema de Pontos',
    descricao: `${pontosNecessarios} pontos (idade + tempo de contribuição) com ${tempoMinimoContribuicaoPontos} anos de contribuição mínima`,
    dataElegibilidade: dataElegibilidadePontos,
    idadeMinima: null,
    tempoContribuicaoMinimo: tempoMinimoContribuicaoPontos,
    pontosNecessarios,
    elegivel: elegivelPontos,
    motivoInelegibilidade: motivoInelegibilidadePontos,
  });

  // 3. REGRA DE TRANSIÇÃO: Idade Mínima Progressiva
  const idadeMinimaProgressiva = calcularIdadeMinimaTransicao(anoAtual, genero);
  const tempoMinimoProgressiva = genero === 'masculino' ? 35 : 30;
  
  let elegivelProgressiva = false;
  let dataElegibilidadeProgressiva: Date | null = null;
  let motivoInelegibilidadeProgressiva: string | undefined;

  if (idadeAtual >= idadeMinimaProgressiva && tempoContribuicaoTotal >= tempoMinimoProgressiva) {
    dataElegibilidadeProgressiva = hoje;
    elegivelProgressiva = true;
  } else {
    let anosNecessarios = 0;
    while (anosNecessarios < 50) {
      anosNecessarios++;
      const idadeFutura = idadeAtual + anosNecessarios;
      const tempoFuturo = tempoContribuicaoTotal + anosNecessarios;
      const idadeExigida = calcularIdadeMinimaTransicao(anoAtual + anosNecessarios, genero);
      
      if (idadeFutura >= idadeExigida && tempoFuturo >= tempoMinimoProgressiva) {
        break;
      }
    }
    
    if (anosNecessarios < 50) {
      dataElegibilidadeProgressiva = addYears(hoje, anosNecessarios);
    }
    
    motivoInelegibilidadeProgressiva = `Idade atual: ${idadeAtual} / Mínima exigida: ${idadeMinimaProgressiva.toFixed(0)}`;
  }

  regras.push({
    nome: 'Idade Mínima Progressiva',
    descricao: `Idade mínima de ${idadeMinimaProgressiva.toFixed(0)} anos (em ${anoAtual}) com ${tempoMinimoProgressiva} anos de contribuição`,
    dataElegibilidade: dataElegibilidadeProgressiva,
    idadeMinima: idadeMinimaProgressiva,
    tempoContribuicaoMinimo: tempoMinimoProgressiva,
    elegivel: elegivelProgressiva,
    motivoInelegibilidade: motivoInelegibilidadeProgressiva,
  });

  // 4. REGRA DE TRANSIÇÃO: Pedágio 50%
  // Só vale para quem estava a 2 anos ou menos de se aposentar na data da reforma
  const tempoNaReforma = differenceInYears(DATA_REFORMA, dados.dataPrimeiroEmprego);
  const tempoMinimoAntigo = genero === 'masculino' ? 35 : 30;
  const tempoFaltanteNaReforma = tempoMinimoAntigo - tempoNaReforma;
  
  let elegivelPedagio50 = false;
  let dataElegibilidadePedagio50: Date | null = null;
  let motivoInelegibilidadePedagio50: string | undefined;

  if (tempoFaltanteNaReforma > 0 && tempoFaltanteNaReforma <= 2) {
    const pedagio = tempoFaltanteNaReforma * 0.5;
    const tempoNecessarioTotal = tempoMinimoAntigo + pedagio;
    
    if (tempoContribuicaoTotal >= tempoNecessarioTotal) {
      dataElegibilidadePedagio50 = hoje;
      elegivelPedagio50 = true;
    } else {
      const anosFaltantes = tempoNecessarioTotal - tempoContribuicaoTotal;
      dataElegibilidadePedagio50 = addYears(hoje, Math.ceil(anosFaltantes));
      motivoInelegibilidadePedagio50 = `Faltam ${anosFaltantes.toFixed(1)} anos (inclui pedágio de ${(pedagio * 12).toFixed(0)} meses)`;
    }

    regras.push({
      nome: 'Pedágio 50%',
      descricao: `${tempoMinimoAntigo} anos de contribuição + 50% do tempo que faltava na reforma`,
      dataElegibilidade: dataElegibilidadePedagio50,
      idadeMinima: null,
      tempoContribuicaoMinimo: tempoMinimoAntigo,
      pedagio: 50,
      elegivel: elegivelPedagio50,
      motivoInelegibilidade: motivoInelegibilidadePedagio50,
    });
  }

  // 5. REGRA DE TRANSIÇÃO: Pedágio 100%
  const idadeMinimaP100 = genero === 'masculino' ? 60 : 57;
  const pedagio100 = Math.max(0, tempoMinimoAntigo - tempoContribuicaoTotal);
  
  let elegivelPedagio100 = false;
  let dataElegibilidadePedagio100: Date | null = null;
  let motivoInelegibilidadePedagio100: string | undefined;

  const tempoNecessarioP100 = tempoMinimoAntigo + pedagio100;
  
  if (idadeAtual >= idadeMinimaP100 && tempoContribuicaoTotal >= tempoNecessarioP100) {
    dataElegibilidadePedagio100 = hoje;
    elegivelPedagio100 = true;
  } else {
    const anosParaIdadeP100 = Math.max(0, idadeMinimaP100 - idadeAtual);
    const anosParaTempoP100 = Math.max(0, tempoNecessarioP100 - tempoContribuicaoTotal);
    const anosNecessariosP100 = Math.max(anosParaIdadeP100, anosParaTempoP100);
    dataElegibilidadePedagio100 = addYears(hoje, Math.ceil(anosNecessariosP100));
    
    if (idadeAtual < idadeMinimaP100) {
      motivoInelegibilidadePedagio100 = `Faltam ${idadeMinimaP100 - idadeAtual} anos para idade mínima de ${idadeMinimaP100}`;
    } else {
      motivoInelegibilidadePedagio100 = `Faltam ${anosParaTempoP100.toFixed(1)} anos de contribuição (inclui pedágio)`;
    }
  }

  regras.push({
    nome: 'Pedágio 100%',
    descricao: `Idade mínima de ${idadeMinimaP100} anos, ${tempoMinimoAntigo} anos de contribuição + 100% do tempo que faltava`,
    dataElegibilidade: dataElegibilidadePedagio100,
    idadeMinima: idadeMinimaP100,
    tempoContribuicaoMinimo: tempoMinimoAntigo,
    pedagio: 100,
    elegivel: elegivelPedagio100,
    motivoInelegibilidade: motivoInelegibilidadePedagio100,
  });

  // Encontrar a melhor opção (mais rápida)
  const regrasComData = regras.filter(r => r.dataElegibilidade !== null);
  const melhorOpcao = regrasComData.length > 0
    ? regrasComData.reduce((melhor, atual) => {
        if (!atual.dataElegibilidade) return melhor;
        if (!melhor.dataElegibilidade) return atual;
        return isBefore(atual.dataElegibilidade, melhor.dataElegibilidade) ? atual : melhor;
      })
    : null;

  return {
    regras,
    melhorOpcao,
    idadeAtual,
    tempoContribuicaoTotal,
    pontosAtuais,
  };
}
