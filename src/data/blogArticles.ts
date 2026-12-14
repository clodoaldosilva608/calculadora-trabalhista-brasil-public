export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  readingTime: number;
  publishedAt: string;
  tags: string[];
  metaDescription: string;
}

export const blogArticles: BlogArticle[] = [
  {
    slug: 'rescisao-sem-justa-causa-direitos',
    title: 'Rescisão Sem Justa Causa: Todos os Seus Direitos em 2025',
    excerpt: 'Saiba exatamente quais são os seus direitos ao ser demitido sem justa causa, incluindo valores de FGTS, multa rescisória, aviso prévio e seguro-desemprego.',
    category: 'Rescisão',
    readingTime: 8,
    publishedAt: '2025-12-15',
    tags: ['rescisão', 'sem justa causa', 'FGTS', 'direitos'],
    metaDescription: 'Guia completo sobre rescisão sem justa causa em 2025. Saiba seus direitos: FGTS, multa 40%, aviso prévio, seguro-desemprego e mais.',
    content: `## O Que é a Rescisão Sem Justa Causa?

A rescisão sem justa causa ocorre quando o empregador decide encerrar o contrato de trabalho sem que o empregado tenha cometido qualquer falta grave prevista no artigo 482 da CLT.

Neste tipo de demissão, o trabalhador tem direito ao maior número de verbas rescisórias, pois a decisão partiu exclusivamente do empregador.

## Verbas Rescisórias Garantidas

### 1. Saldo de Salário
Corresponde aos dias trabalhados no mês da rescisão. Se você foi demitido no dia 15, receberá 15 dias de salário.

**Cálculo:** Salário ÷ 30 × dias trabalhados

### 2. Aviso Prévio
De acordo com o Art. 487 da CLT, o aviso prévio é de **30 dias**, acrescido de **3 dias por ano completo** de serviço, até o máximo de **90 dias**.

- **Trabalhado:** O empregado continua trabalhando durante o período
- **Indenizado:** O empregado é dispensado imediatamente e recebe o valor correspondente

### 3. 13º Salário Proporcional
Calculado com base nos meses trabalhados no ano da rescisão. Cada mês com mais de 14 dias trabalhados conta como mês completo.

### 4. Férias Proporcionais + 1/3
O trabalhador recebe férias proporcionais ao período aquisitivo incompleto, acrescidas do terço constitucional (Art. 7º, XVII, CF).

### 5. Férias Vencidas + 1/3
Se houver períodos de férias não gozadas, estas devem ser pagas em dobro (Art. 137, CLT).

### 6. FGTS + Multa de 40%
O empregador deve depositar o FGTS do mês da rescisão e pagar multa de **40% sobre o saldo total** do FGTS, incluindo todos os depósitos realizados durante o contrato.

### 7. Seguro-Desemprego
O trabalhador demitido sem justa causa tem direito ao seguro-desemprego, desde que atenda aos requisitos de tempo de trabalho.

## Prazo para Pagamento

O Art. 477 da CLT estabelece que o pagamento deve ser feito em até **10 dias corridos** após o término do contrato. O descumprimento gera multa equivalente a um salário do empregado.

## Como Usar Nossa Calculadora

Nossa calculadora considera todas essas verbas automaticamente, com base nas tabelas atualizadas de INSS e IRRF de 2025. Basta informar:

1. Data de admissão e demissão
2. Último salário bruto
3. Tipo de aviso prévio
4. Dados adicionais (dependentes, horas extras, etc.)

O resultado é validado no servidor com a engine v2025.1 para máxima precisão.`
  },
  {
    slug: 'aviso-previo-proporcional-como-calcular',
    title: 'Aviso Prévio Proporcional: Como Calcular e Seus Direitos',
    excerpt: 'Entenda como funciona o aviso prévio proporcional ao tempo de serviço, introduzido pela Lei 12.506/2011, e calcule o valor exato que você tem direito.',
    category: 'Aviso Prévio',
    readingTime: 6,
    publishedAt: '2025-11-20',
    tags: ['aviso prévio', 'proporcional', 'CLT', 'lei 12506'],
    metaDescription: 'Entenda o aviso prévio proporcional (Lei 12.506/2011): como calcular, tabela por tempo de serviço e direitos do trabalhador.',
    content: `## O Que é o Aviso Prévio Proporcional?

O aviso prévio proporcional foi instituído pela **Lei 12.506/2011** e determina que, além dos 30 dias mínimos, são acrescidos **3 dias por ano completo de serviço** na mesma empresa, até o limite de 90 dias.

## Tabela de Aviso Prévio Proporcional

| Tempo de Serviço | Dias de Aviso |
|-------------------|---------------|
| Até 1 ano | 30 dias |
| 2 anos | 33 dias |
| 3 anos | 36 dias |
| 5 anos | 42 dias |
| 10 anos | 57 dias |
| 15 anos | 72 dias |
| 20 anos | 87 dias |
| 20+ anos | 90 dias (máximo) |

## Como Funciona na Prática

### Aviso Prévio Trabalhado
Quando o empregador exige que o empregado trabalhe durante o aviso:
- O empregado pode optar por reduzir **2 horas diárias** ou faltar **7 dias corridos** no final
- Esse direito é exclusivo do empregado demitido sem justa causa

### Aviso Prévio Indenizado
Quando o empregador dispensa o trabalho:
- O valor é pago integralmente na rescisão
- **Projeta** a data de desligamento para fins de cálculo das demais verbas

## Integração no Cálculo

O aviso prévio indenizado projeta a data de saída, o que pode impactar:
- 13º salário proporcional (pode mudar o número de meses)
- Férias proporcionais (pode completar mais um mês)
- Tempo de serviço para FGTS

## Súmula 276 do TST

A Súmula 276 do TST estabelece que o direito ao aviso prévio é **irrenunciável** pelo empregado. O pedido de dispensa de cumprimento não exime o empregador de pagar o período.`
  },
  {
    slug: 'fgts-multa-40-como-funciona',
    title: 'FGTS e Multa de 40%: Guia Completo do Trabalhador',
    excerpt: 'Tudo sobre o FGTS: como funciona, quando sacar, cálculo da multa rescisória de 40% e as hipóteses legais de saque.',
    category: 'FGTS',
    readingTime: 10,
    publishedAt: '2025-10-10',
    tags: ['FGTS', 'multa 40%', 'saque', 'rescisão'],
    metaDescription: 'Guia completo do FGTS 2025: depósito mensal de 8%, multa rescisória de 40%, hipóteses de saque e como calcular seu saldo.',
    content: `## O Que é o FGTS?

O Fundo de Garantia do Tempo de Serviço (FGTS) foi criado pela **Lei 8.036/90** e é um direito de todo trabalhador com carteira assinada.

O empregador deposita mensalmente **8% do salário bruto** do empregado em uma conta vinculada na Caixa Econômica Federal.

## Multa Rescisória de 40%

Na demissão **sem justa causa**, o empregador deve pagar multa de **40% sobre o saldo total** do FGTS, incluindo:
- Todos os depósitos realizados durante o contrato
- A correção monetária e juros acumulados
- O depósito do mês da rescisão

### No Acordo Mútuo (Art. 484-A da CLT)
A multa é reduzida para **20%** e o trabalhador pode sacar **80% do saldo**.

## Hipóteses de Saque do FGTS

1. **Demissão sem justa causa** - saque integral + multa 40%
2. **Acordo mútuo** - 80% do saldo + multa 20%
3. **Aposentadoria** - saque integral
4. **Compra de imóvel** - saque integral (com regras específicas)
5. **Doenças graves** - HIV, câncer, doenças terminais
6. **Conta inativa** por 3 anos (saída da empresa)
7. **Saque-aniversário** - parcela anual no mês de nascimento
8. **Desastres naturais** - quando declarada emergência

## Como Calcular o Saldo do FGTS

**Exemplo:**
- Salário: R$ 3.000,00
- Tempo de serviço: 5 anos (60 meses)
- Depósito mensal: R$ 240,00 (8% de R$ 3.000)
- Saldo estimado: R$ 14.400,00 (sem juros/correção)
- Multa 40%: R$ 5.760,00

> **Nota:** Na prática, o saldo real terá juros de 3% ao ano + TR, podendo ser maior.

## FGTS Digital

Desde 2024, o governo implementou o **FGTS Digital**, modernizando a gestão dos depósitos e permitindo consultas mais rápidas e transparentes.`
  },
  {
    slug: 'seguro-desemprego-requisitos-valores',
    title: 'Seguro-Desemprego 2025: Requisitos, Valores e Como Solicitar',
    excerpt: 'Guia atualizado sobre seguro-desemprego: quem tem direito, quantas parcelas recebe, tabela de valores e passo a passo para solicitar.',
    category: 'Benefícios',
    readingTime: 7,
    publishedAt: '2025-09-05',
    tags: ['seguro-desemprego', 'benefícios', 'parcelas', 'valores'],
    metaDescription: 'Seguro-desemprego 2025: requisitos, tabela de valores atualizada, número de parcelas e como solicitar online ou presencialmente.',
    content: `## Quem Tem Direito?

O seguro-desemprego é um benefício temporário concedido ao trabalhador demitido **sem justa causa**. Os requisitos variam conforme a solicitação:

### 1ª Solicitação
- Ter trabalhado pelo menos **12 meses** nos últimos 18 meses antes da demissão

### 2ª Solicitação
- Ter trabalhado pelo menos **9 meses** nos últimos 12 meses antes da demissão

### 3ª Solicitação em diante
- Ter trabalhado pelo menos **6 meses** antes da demissão

## Número de Parcelas

| Meses Trabalhados | Parcelas |
|--------------------|----------|
| 6 a 11 meses | 3 parcelas |
| 12 a 23 meses | 4 parcelas |
| 24 meses ou mais | 5 parcelas |

## Tabela de Valores 2025

O valor do seguro-desemprego é calculado com base na **média dos 3 últimos salários**:

| Faixa Salarial | Cálculo |
|----------------|---------|
| Até R$ 2.041,39 | Multiplica-se o salário por 0,8 (80%) |
| De R$ 2.041,40 a R$ 3.402,65 | O excedente multiplica-se por 0,5 (50%) e soma-se R$ 1.633,10 |
| Acima de R$ 3.402,65 | Parcela fixa de R$ 2.313,74 |

**Valor mínimo:** R$ 1.412,00 (salário mínimo)
**Valor máximo:** R$ 2.313,74

## Como Solicitar

### Online
1. Acesse o portal gov.br
2. Vá em "Solicitar Seguro-Desemprego"
3. Preencha os dados do requerimento
4. Anexe a documentação necessária

### Presencialmente
1. Vá a uma unidade do SINE ou Superintendência Regional do Trabalho
2. Leve: RG, CPF, CTPS, requerimento do SD, termo de rescisão

### Prazo
A solicitação deve ser feita entre o **7º e o 120º dia** após a demissão.

## Use Nossa Calculadora

Nossa calculadora de seguro-desemprego calcula automaticamente o valor e número de parcelas com base nas regras atualizadas de 2025.`
  },
  {
    slug: 'acordo-mutuo-rescisao-consensual',
    title: 'Acordo Mútuo (Rescisão Consensual): Como Funciona na Prática',
    excerpt: 'Entenda a rescisão por acordo mútuo introduzida pela Reforma Trabalhista (Art. 484-A da CLT), seus direitos e diferenças em relação à demissão.',
    category: 'Rescisão',
    readingTime: 6,
    publishedAt: '2025-08-22',
    tags: ['acordo mútuo', 'rescisão consensual', 'reforma trabalhista', 'CLT'],
    metaDescription: 'Acordo mútuo (Art. 484-A CLT): como funciona a rescisão consensual, direitos do trabalhador, FGTS, aviso prévio e seguro-desemprego.',
    content: `## O Que é o Acordo Mútuo?

O acordo mútuo, também chamado de **rescisão consensual**, foi introduzido pela **Reforma Trabalhista de 2017** através do Art. 484-A da CLT. Permite que empregado e empregador encerrem o contrato de trabalho de comum acordo.

## Direitos na Rescisão por Acordo

| Verba | Valor |
|-------|-------|
| Aviso prévio indenizado | **50%** do valor |
| Multa FGTS | **20%** (metade dos 40%) |
| Saque FGTS | **80%** do saldo |
| 13º proporcional | **Integral** |
| Férias proporcionais + 1/3 | **Integral** |
| Saldo de salário | **Integral** |
| Seguro-desemprego | **NÃO tem direito** |

## Vantagens para o Trabalhador

1. **Saque de 80% do FGTS** - no pedido de demissão, não há saque
2. **Multa de 20%** - no pedido de demissão, não há multa
3. **50% do aviso prévio** - valor adicional na rescisão
4. **Formalização** - evita a prática ilegal do "acordo por fora"

## Vantagens para o Empregador

1. **Economia** - multa de 20% ao invés de 40%
2. **Redução de riscos** - acordo formal e documentado
3. **Flexibilidade** - encerramento amigável do contrato

## Cuidados Importantes

- O acordo deve ser **livre e espontâneo** de ambas as partes
- **Não pode haver coação** do empregador
- A homologação no sindicato não é obrigatória, mas é recomendada
- O empregado **não tem direito** ao seguro-desemprego

## Quando Vale a Pena?

O acordo mútuo é vantajoso quando o empregado:
- Já tem outra oportunidade de emprego
- Deseja sair mas não quer perder todos os direitos
- Tem bom relacionamento com o empregador
- Precisa acessar parte do FGTS

Use nossa **análise comparativa** para ver lado a lado os valores das diferentes modalidades de rescisão.`
  },
  {
    slug: 'ferias-trabalhistas-direitos-calculos',
    title: 'Férias Trabalhistas: Direitos, Cálculos e Regras Atualizadas',
    excerpt: 'Guia completo sobre férias: período aquisitivo e concessivo, cálculo do terço constitucional, venda de férias e férias vencidas.',
    category: 'Direitos',
    readingTime: 9,
    publishedAt: '2025-07-15',
    tags: ['férias', 'terço constitucional', 'CLT', 'direitos'],
    metaDescription: 'Férias trabalhistas 2025: como calcular, terço constitucional, período aquisitivo/concessivo, venda de férias e pagamento em dobro.',
    content: `## Direito às Férias

Todo trabalhador com carteira assinada tem direito a **30 dias de férias** após completar 12 meses de trabalho (período aquisitivo), conforme o Art. 129 da CLT.

## Período Aquisitivo e Concessivo

- **Período Aquisitivo:** 12 meses de trabalho que dão direito às férias
- **Período Concessivo:** 12 meses seguintes ao período aquisitivo, dentro dos quais o empregador deve conceder as férias

## Terço Constitucional

O Art. 7º, XVII da Constituição Federal garante o adicional de **1/3 sobre o valor das férias**. Este é um direito irrenunciável.

**Exemplo:**
- Salário: R$ 3.000,00
- Férias: R$ 3.000,00
- Terço: R$ 1.000,00
- **Total: R$ 4.000,00**

## Fracionamento de Férias

A Reforma Trabalhista permite o fracionamento em **até 3 períodos**, sendo que:
- Um deles não pode ser inferior a **14 dias corridos**
- Os demais não podem ser inferiores a **5 dias corridos** cada

## Abono Pecuniário (Venda de Férias)

O trabalhador pode converter até **1/3 das férias** (10 dias) em dinheiro, conforme Art. 143 da CLT. O pedido deve ser feito até 15 dias antes do término do período aquisitivo.

## Férias Vencidas

Se o empregador não conceder as férias dentro do período concessivo, deverá pagá-las **em dobro** (Art. 137, CLT). Na rescisão, férias vencidas são sempre pagas em dobro.

## Faltas e Redução de Férias

| Faltas Injustificadas | Dias de Férias |
|-----------------------|----------------|
| Até 5 faltas | 30 dias |
| 6 a 14 faltas | 24 dias |
| 15 a 23 faltas | 18 dias |
| 24 a 32 faltas | 12 dias |
| Mais de 32 faltas | Perde o direito |

## Férias na Rescisão

Na rescisão, o trabalhador recebe:
- **Férias vencidas** (em dobro se fora do prazo) + 1/3
- **Férias proporcionais** ao período aquisitivo incompleto + 1/3

Ambos os valores são calculados automaticamente pela nossa calculadora.`
  },
  {
    slug: 'decimo-terceiro-salario-como-calcular',
    title: '13º Salário: Como Calcular, Prazos e Direitos do Trabalhador',
    excerpt: 'Aprenda a calcular o 13º salário, conheça os prazos de pagamento das parcelas e entenda seus direitos na rescisão.',
    category: 'Direitos',
    readingTime: 5,
    publishedAt: '2025-06-10',
    tags: ['13º salário', 'gratificação natalina', 'CLT', 'cálculo'],
    metaDescription: '13º salário 2025: como calcular, prazos de pagamento (1ª e 2ª parcela), descontos de INSS/IRRF e 13º proporcional na rescisão.',
    content: `## O Que é o 13º Salário?

O 13º salário, também chamado de **Gratificação Natalina**, foi instituído pela **Lei 4.090/62** e é um direito de todo trabalhador com carteira assinada, inclusive domésticos e rurais.

## Como Calcular

O 13º salário corresponde a **1/12 da remuneração** por mês trabalhado no ano. Meses com mais de 14 dias trabalhados contam como mês completo.

**Fórmula:** Salário Bruto ÷ 12 × meses trabalhados

**Exemplo:**
- Salário: R$ 4.000,00
- Meses trabalhados: 8
- 13º proporcional: R$ 4.000 ÷ 12 × 8 = **R$ 2.666,67**

## Prazos de Pagamento

| Parcela | Prazo | Descontos |
|---------|-------|-----------|
| 1ª parcela | Até **30 de novembro** | Sem descontos |
| 2ª parcela | Até **20 de dezembro** | INSS e IRRF |

A 1ª parcela pode ser paga junto com as férias, se o empregado solicitar por escrito até janeiro.

## Descontos

Na 2ª parcela são descontados:
- **INSS** - sobre o valor integral do 13º
- **IRRF** - calculado exclusivamente sobre o 13º (tabela progressiva separada)

## 13º na Rescisão

Em qualquer tipo de rescisão, o trabalhador tem direito ao 13º proporcional:
- **Sem justa causa:** 13º proporcional integral
- **Pedido de demissão:** 13º proporcional integral
- **Acordo mútuo:** 13º proporcional integral
- **Justa causa:** **NÃO tem direito** ao 13º proporcional

## Horas Extras e Comissões

Para trabalhadores que recebem comissões ou horas extras habituais, o 13º é calculado com base na **média** dessas remunerações variáveis.`
  },
  {
    slug: 'reforma-trabalhista-principais-mudancas',
    title: 'Reforma Trabalhista: As Principais Mudanças que Afetam Você',
    excerpt: 'Conheça as mudanças mais importantes trazidas pela Reforma Trabalhista de 2017 e como elas impactam seus direitos e deveres.',
    category: 'Legislação',
    readingTime: 12,
    publishedAt: '2025-05-18',
    tags: ['reforma trabalhista', 'lei 13467', 'CLT', 'mudanças'],
    metaDescription: 'Reforma Trabalhista 2017 (Lei 13.467): principais mudanças na CLT que impactam trabalhadores e empregadores em 2025.',
    content: `## A Reforma Trabalhista

A **Lei 13.467/2017**, conhecida como Reforma Trabalhista, trouxe mais de 100 alterações na CLT. Veja as mais impactantes para o dia a dia do trabalhador.

## Principais Mudanças

### 1. Acordo Mútuo (Art. 484-A)
Nova modalidade de rescisão por comum acordo entre empregado e empregador, com multa FGTS de 20% e saque de 80% do fundo.

### 2. Trabalho Intermitente (Art. 443)
Permite a contratação por períodos alternados (horas, dias ou meses), com remuneração proporcional.

### 3. Home Office (Arts. 75-A a 75-E)
Regulamentação do teletrabalho, com regras para controle de jornada e responsabilidade por equipamentos.

### 4. Fracionamento de Férias (Art. 134)
Férias podem ser divididas em até 3 períodos, com requisitos mínimos de duração.

### 5. Contribuição Sindical Facultativa (Art. 579)
A contribuição sindical, antes obrigatória, passou a ser facultativa.

### 6. Banco de Horas Individual (Art. 59)
Permite acordo individual para compensação de horas extras em até 6 meses.

### 7. Negociado sobre Legislado (Art. 611-A)
Convenções e acordos coletivos podem prevalecer sobre a lei em determinadas matérias, como jornada e banco de horas.

### 8. Dano Extrapatrimonial (Arts. 223-A a 223-G)
Estabelece parâmetros para indenização por danos morais nas relações de trabalho.

## O Que NÃO Mudou

A Reforma **não alterou** direitos constitucionais como:
- FGTS e multa rescisória
- 13º salário
- Férias com terço constitucional
- Seguro-desemprego
- Salário mínimo
- Aviso prévio proporcional

## Impacto nos Cálculos

Nossa calculadora já está **100% atualizada** com todas as mudanças da Reforma Trabalhista, incluindo o cálculo do acordo mútuo e as novas regras de aviso prévio.`
  }
];

export const blogCategories = ['Todos', 'Rescisão', 'Aviso Prévio', 'FGTS', 'Benefícios', 'Direitos', 'Legislação'];
