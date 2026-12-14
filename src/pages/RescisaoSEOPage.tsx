import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  Calculator, 
  ArrowRight, 
  Scale, 
  FileText, 
  Shield, 
  Banknote,
  Users,
  Clock,
  AlertCircle
} from 'lucide-react';

interface SEOContent {
  slug: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  sections: { title: string; content: string }[];
  direitosResumo: string[];
  faq: { question: string; answer: string }[];
}

const seoPages: Record<string, SEOContent> = {
  'rescisao-sem-justa-causa': {
    slug: 'rescisao-sem-justa-causa',
    title: 'Rescisão sem Justa Causa 2025 - Calculadora e Direitos | CLT',
    metaDescription: 'Calcule sua rescisão sem justa causa online e grátis. Saiba todos os seus direitos: aviso prévio, FGTS 40%, férias, 13º e seguro-desemprego. Atualizado 2025.',
    h1: 'Rescisão sem Justa Causa',
    intro: 'A rescisão sem justa causa ocorre quando o empregador decide encerrar o contrato de trabalho sem que o empregado tenha cometido falta grave. Neste caso, o trabalhador tem direito a todas as verbas rescisórias previstas na CLT.',
    sections: [
      {
        title: 'O que é a Demissão sem Justa Causa?',
        content: 'A demissão sem justa causa é a modalidade de rescisão contratual mais comum no Brasil. Ela ocorre quando o empregador decide encerrar o vínculo empregatício por motivos que não se enquadram nas hipóteses de justa causa previstas no artigo 482 da CLT. Pode ser motivada por reestruturação, redução de custos, ou simplesmente pela vontade do empregador.',
      },
      {
        title: 'Aviso Prévio na Demissão sem Justa Causa',
        content: 'O aviso prévio é um direito do trabalhador demitido sem justa causa. O período mínimo é de 30 dias, com acréscimo de 3 dias por ano trabalhado, podendo chegar até 90 dias (Lei 12.506/2011). O aviso pode ser trabalhado (o empregado continua trabalhando durante o período) ou indenizado (o empregador paga o valor correspondente).',
      },
      {
        title: 'FGTS e Multa de 40%',
        content: 'Na demissão sem justa causa, o empregador deve pagar a multa rescisória de 40% sobre o saldo total do FGTS do trabalhador. Além disso, o empregado pode sacar o saldo integral da sua conta vinculada do FGTS. O empregador também deve depositar o FGTS referente ao mês da rescisão e ao aviso prévio indenizado.',
      },
      {
        title: 'Seguro-Desemprego',
        content: 'O trabalhador demitido sem justa causa tem direito ao seguro-desemprego, desde que cumpra os requisitos legais. O número de parcelas varia de 3 a 5, dependendo do tempo trabalhado e de quantas vezes já recebeu o benefício anteriormente.',
      },
    ],
    direitosResumo: [
      'Saldo de salário dos dias trabalhados',
      'Aviso prévio (trabalhado ou indenizado)',
      '13º salário proporcional',
      'Férias proporcionais + 1/3 constitucional',
      'Férias vencidas + 1/3 (se houver)',
      'FGTS do mês + multa de 40%',
      'Saque do FGTS',
      'Seguro-desemprego (se elegível)',
      'Guias para saque do FGTS e seguro-desemprego',
    ],
    faq: [
      {
        question: 'Qual o prazo para pagamento da rescisão sem justa causa?',
        answer: 'O empregador tem até 10 dias corridos após o término do contrato para efetuar o pagamento. O não cumprimento gera multa equivalente a um salário do empregado (Art. 477, §8º da CLT).',
      },
      {
        question: 'Posso receber seguro-desemprego se fui demitido sem justa causa?',
        answer: 'Sim, desde que tenha trabalhado pelo menos 12 meses nos últimos 18 meses (1ª solicitação), 9 meses nos últimos 12 meses (2ª solicitação), ou 6 meses imediatamente anteriores (3ª solicitação em diante).',
      },
      {
        question: 'Como é calculada a multa de 40% do FGTS?',
        answer: 'A multa de 40% incide sobre o saldo total do FGTS, incluindo os depósitos do mês da rescisão e do aviso prévio indenizado, mais a correção monetária e juros.',
      },
    ],
  },
  'rescisao-justa-causa': {
    slug: 'rescisao-justa-causa',
    title: 'Rescisão por Justa Causa 2025 - Direitos e Calculadora | CLT',
    metaDescription: 'Saiba o que você recebe na demissão por justa causa. Calculadora online e gratuita. Conheça as 13 hipóteses do Art. 482 da CLT. Atualizado 2025.',
    h1: 'Rescisão por Justa Causa',
    intro: 'A demissão por justa causa é a penalidade mais severa aplicada ao trabalhador. Neste tipo de rescisão, o empregado perde a maioria dos direitos rescisórios, mantendo apenas o saldo de salário e férias vencidas.',
    sections: [
      {
        title: 'O que é a Justa Causa?',
        content: 'A justa causa é a rescisão do contrato de trabalho motivada por falta grave do empregado, conforme as hipóteses previstas no artigo 482 da CLT. Para ser válida, a justa causa deve ser atual (próxima ao fato), proporcional à falta, e o empregador não pode ter perdoado anteriormente a mesma conduta.',
      },
      {
        title: 'As 13 Hipóteses de Justa Causa (Art. 482 CLT)',
        content: 'São motivos para justa causa: a) ato de improbidade; b) incontinência de conduta ou mau procedimento; c) negociação habitual; d) condenação criminal; e) desídia; f) embriaguez habitual ou em serviço; g) violação de segredo da empresa; h) ato de indisciplina ou insubordinação; i) abandono de emprego; j) ato lesivo à honra ou boa fama; k) ato contra a pessoa do empregador; l) prática constante de jogos de azar; m) perda de habilitação profissional.',
      },
      {
        title: 'Direitos Perdidos na Justa Causa',
        content: 'Na demissão por justa causa, o trabalhador perde o direito ao aviso prévio, 13º proporcional, férias proporcionais, multa de 40% do FGTS, saque do FGTS e seguro-desemprego. Mantém apenas o saldo de salário e férias vencidas (se houver).',
      },
    ],
    direitosResumo: [
      'Saldo de salário dos dias trabalhados',
      'Férias vencidas + 1/3 (se houver)',
    ],
    faq: [
      {
        question: 'Posso reverter uma demissão por justa causa?',
        answer: 'Sim, se a justa causa foi aplicada de forma injusta, o trabalhador pode recorrer à Justiça do Trabalho para reverter a decisão e receber todas as verbas rescisórias de uma demissão sem justa causa.',
      },
      {
        question: 'A justa causa aparece na carteira de trabalho?',
        answer: 'Não. A anotação na CTPS deve conter apenas a data de saída, sem menção ao motivo da rescisão. Anotar o motivo da demissão é vedado pela legislação.',
      },
    ],
  },
  'pedido-demissao': {
    slug: 'pedido-demissao',
    title: 'Pedido de Demissão 2025 - Calculadora e Direitos | CLT',
    metaDescription: 'Calculadora de pedido de demissão online e grátis. Saiba seus direitos ao pedir demissão: 13º, férias, aviso prévio. Atualizado 2025.',
    h1: 'Pedido de Demissão',
    intro: 'O pedido de demissão ocorre quando o empregado decide voluntariamente encerrar o contrato de trabalho. Nesta situação, o trabalhador mantém direito a algumas verbas rescisórias, mas perde benefícios como a multa do FGTS e o seguro-desemprego.',
    sections: [
      {
        title: 'O que acontece quando peço demissão?',
        content: 'Ao pedir demissão, o empregado manifesta sua vontade de encerrar o vínculo empregatício. Nesta modalidade, o trabalhador deve cumprir o aviso prévio de 30 dias ou ter o valor descontado das verbas rescisórias. O empregador pode dispensar o cumprimento do aviso.',
      },
      {
        title: 'Aviso Prévio no Pedido de Demissão',
        content: 'O trabalhador que pede demissão deve cumprir aviso prévio de 30 dias. Se não cumprir, o empregador pode descontar o valor correspondente das verbas rescisórias. Diferente da demissão sem justa causa, não há acréscimo de 3 dias por ano trabalhado.',
      },
    ],
    direitosResumo: [
      'Saldo de salário dos dias trabalhados',
      '13º salário proporcional',
      'Férias proporcionais + 1/3 constitucional',
      'Férias vencidas + 1/3 (se houver)',
      'FGTS do mês (depositado, mas sem saque)',
    ],
    faq: [
      {
        question: 'Posso sacar o FGTS se pedi demissão?',
        answer: 'Não. O trabalhador que pede demissão não tem direito ao saque do FGTS nem à multa de 40%. O saldo permanece na conta vinculada e pode ser sacado futuramente em situações previstas em lei.',
      },
      {
        question: 'Tenho direito a seguro-desemprego se pedi demissão?',
        answer: 'Não. O seguro-desemprego é destinado exclusivamente ao trabalhador demitido sem justa causa.',
      },
    ],
  },
  'acordo-mutuo': {
    slug: 'acordo-mutuo',
    title: 'Acordo Mútuo de Rescisão 2025 - Calculadora e Direitos | CLT',
    metaDescription: 'Calcule a rescisão por acordo mútuo (Art. 484-A CLT). Entenda como funciona: 50% do aviso, 20% do FGTS, 80% do saque. Atualizado 2025.',
    h1: 'Rescisão por Acordo Mútuo',
    intro: 'O acordo mútuo de rescisão (Art. 484-A da CLT) foi introduzido pela Reforma Trabalhista de 2017. Permite que empregado e empregador encerrem o contrato de comum acordo, com verbas intermediárias entre o pedido de demissão e a demissão sem justa causa.',
    sections: [
      {
        title: 'Como funciona o Acordo Mútuo?',
        content: 'No acordo mútuo, empregado e empregador concordam com o fim do contrato. O trabalhador recebe 50% do aviso prévio indenizado, 20% de multa do FGTS (ao invés de 40%), pode sacar até 80% do saldo do FGTS, mas não tem direito ao seguro-desemprego.',
      },
      {
        title: 'Vantagens do Acordo Mútuo',
        content: 'Para o empregado: recebe parte das verbas rescisórias e pode sacar 80% do FGTS. Para o empregador: reduz os custos da rescisão (multa de 20% ao invés de 40%). É uma alternativa legal ao antigo "acordo por fora", que era ilegal.',
      },
    ],
    direitosResumo: [
      'Saldo de salário dos dias trabalhados',
      '50% do aviso prévio indenizado',
      '13º salário proporcional',
      'Férias proporcionais + 1/3 constitucional',
      'Férias vencidas + 1/3 (se houver)',
      'Multa de 20% do FGTS',
      'Saque de até 80% do FGTS',
    ],
    faq: [
      {
        question: 'O acordo mútuo dá direito a seguro-desemprego?',
        answer: 'Não. Na rescisão por acordo mútuo, o trabalhador não tem direito ao seguro-desemprego, conforme previsto no Art. 484-A da CLT.',
      },
      {
        question: 'O empregador pode me forçar a aceitar o acordo mútuo?',
        answer: 'Não. O acordo deve ser genuinamente consensual. Se houver coerção, o trabalhador pode recorrer à Justiça do Trabalho para anular o acordo e receber as verbas de demissão sem justa causa.',
      },
    ],
  },
};

interface RescisaoSEOPageProps {
  tipo: string;
}

export function RescisaoSEOPage({ tipo }: RescisaoSEOPageProps) {
  const content = seoPages[tipo];

  if (!content) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold">Página não encontrada</h1>
          <Link to="/">
            <Button className="mt-4">Voltar à calculadora</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": content.faq.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer,
      },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://rescisaotrabalhista.lovable.app/" },
      { "@type": "ListItem", "position": 2, "name": content.h1, "item": `https://rescisaotrabalhista.lovable.app/${content.slug}` },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* Schema.org JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary transition-colors">Início</Link>
          <span className="mx-2">›</span>
          <span className="text-foreground">{content.h1}</span>
        </nav>

        {/* Hero */}
        <header className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            {content.h1}
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            {content.intro}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
            <Link to="/#calculator-section">
              <Button size="lg" className="gradient-primary gap-2">
                <Calculator className="w-5 h-5" />
                Calcular Rescisão
              </Button>
            </Link>
          </div>
        </header>

        {/* Direitos Resumo */}
        <section className="max-w-3xl mx-auto mb-12">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-accent">
                <Scale className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-display font-bold">Seus Direitos</h2>
            </div>
            <ul className="grid gap-2">
              {content.direitosResumo.map((direito, index) => (
                <li key={index} className="flex items-start gap-3 text-sm">
                  <Shield className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{direito}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Conteúdo detalhado */}
        <section className="max-w-3xl mx-auto space-y-8 mb-12">
          {content.sections.map((section, index) => (
            <article key={index}>
              <Card className="p-6">
                <h2 className="text-xl font-display font-bold text-primary mb-3">
                  {section.title}
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {section.content}
                </p>
              </Card>
            </article>
          ))}
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl font-display font-bold text-center mb-8">
            Perguntas Frequentes
          </h2>
          <div className="space-y-4">
            {content.faq.map((item, index) => (
              <Card key={index} className="p-6">
                <h3 className="font-semibold text-foreground mb-2 flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  {item.question}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed pl-7">
                  {item.answer}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Final */}
        <section className="max-w-2xl mx-auto text-center py-12">
          <Card className="p-8 gradient-primary text-primary-foreground">
            <h2 className="text-2xl font-display font-bold mb-3">
              Calcule sua Rescisão Agora
            </h2>
            <p className="opacity-90 mb-6">
              Use nossa calculadora gratuita e descubra quanto você deve receber.
            </p>
            <Link to="/#calculator-section">
              <Button size="lg" variant="secondary" className="gap-2">
                <Calculator className="w-5 h-5" />
                Acessar Calculadora
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export const seoPageSlugs = Object.keys(seoPages);
