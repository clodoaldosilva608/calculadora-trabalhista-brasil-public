import { Helmet } from 'react-helmet-async';

interface SchemaOrgProps {
  type: 'howto' | 'faq' | 'website';
  faqItems?: { question: string; answer: string }[];
}

export function SchemaOrg({ type, faqItems }: SchemaOrgProps) {
  if (type === 'howto') {
    const schema = {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "Como Calcular Verbas Rescisórias Trabalhistas",
      "description": "Guia passo a passo para calcular o valor da rescisão de contrato de trabalho conforme a CLT brasileira.",
      "totalTime": "PT5M",
      "step": [
        {
          "@type": "HowToStep",
          "position": 1,
          "name": "Selecione o tipo de rescisão",
          "text": "Escolha entre demissão sem justa causa, justa causa, pedido de demissão, acordo mútuo ou fim de contrato de experiência."
        },
        {
          "@type": "HowToStep",
          "position": 2,
          "name": "Informe os dados do contrato",
          "text": "Preencha a data de admissão, data de demissão e o último salário bruto."
        },
        {
          "@type": "HowToStep",
          "position": 3,
          "name": "Configure o aviso prévio",
          "text": "Selecione se o aviso prévio será trabalhado, indenizado ou se não se aplica."
        },
        {
          "@type": "HowToStep",
          "position": 4,
          "name": "Dados adicionais",
          "text": "Informe férias vencidas, dependentes, horas extras, adicional noturno e outros adicionais."
        },
        {
          "@type": "HowToStep",
          "position": 5,
          "name": "Veja o resultado",
          "text": "Confira o detalhamento de todas as verbas rescisórias, deduções e o valor líquido estimado."
        }
      ]
    };

    return (
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
    );
  }

  if (type === 'faq' && faqItems && faqItems.length > 0) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqItems.map(item => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }))
    };

    return (
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
    );
  }

  if (type === 'website') {
    const schema = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Calculadora de Rescisão Trabalhista Brasil",
      "url": "https://rescisaotrabalhista.lovable.app",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "BRL"
      },
      "description": "Calcule gratuitamente o valor da sua rescisão de contrato de trabalho com base na CLT e legislação brasileira atualizada.",
      "inLanguage": "pt-BR"
    };

    return (
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
    );
  }

  return null;
}
