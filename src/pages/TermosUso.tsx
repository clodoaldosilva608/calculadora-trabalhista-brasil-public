import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

const TermosUso = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link to="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </Link>

        <div className="bg-card rounded-2xl shadow-xl p-8 md:p-12">
          <div className="flex items-center gap-3 mb-8">
            <FileText className="w-10 h-10 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Termos de Uso
            </h1>
          </div>

          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <p className="text-sm text-muted-foreground">
              Última atualização: {new Date().toLocaleDateString('pt-BR')}
            </p>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                1. Aceitação dos Termos
              </h2>
              <p>
                Ao acessar e usar a Calculadora de Rescisão Trabalhista Brasil, você concorda 
                em cumprir e estar vinculado a estes Termos de Uso. Se você não concordar com 
                qualquer parte destes termos, não deverá usar nossa aplicação.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                2. Descrição do Serviço
              </h2>
              <p>
                Nossa aplicação oferece ferramentas para:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Calcular estimativas de valores de rescisão trabalhista</li>
                <li>Calcular parcelas do seguro-desemprego</li>
                <li>Fornecer informações sobre direitos trabalhistas via assistente virtual</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                3. Natureza Informativa
              </h2>
              <p className="bg-amber-50 dark:bg-amber-950/30 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                <strong>IMPORTANTE:</strong> Os cálculos e informações fornecidos por esta 
                aplicação têm caráter <strong>exclusivamente informativo e estimativo</strong>. 
                Não substituem a consulta a um advogado trabalhista, contador ou ao sindicato 
                da categoria. Os valores reais podem variar conforme acordos coletivos, 
                convenções e circunstâncias específicas de cada caso.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                4. Limitação de Responsabilidade
              </h2>
              <p>
                Em nenhuma circunstância seremos responsáveis por qualquer dano direto, 
                indireto, incidental, especial ou consequencial resultante de:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Uso ou incapacidade de uso da aplicação</li>
                <li>Erros ou imprecisões nos cálculos</li>
                <li>Decisões tomadas com base nas informações fornecidas</li>
                <li>Alterações na legislação trabalhista não refletidas imediatamente</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                5. Uso Adequado
              </h2>
              <p>Você concorda em usar nossa aplicação apenas para fins legais e de acordo com estes Termos. Você não deve:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Usar a aplicação de forma que viole qualquer lei aplicável</li>
                <li>Tentar interferir no funcionamento adequado da aplicação</li>
                <li>Reproduzir, duplicar ou copiar o conteúdo sem autorização</li>
                <li>Usar bots ou scripts automatizados para acessar o serviço</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                6. Propriedade Intelectual
              </h2>
              <p>
                Todo o conteúdo da aplicação, incluindo textos, gráficos, logos, ícones, 
                imagens, código-fonte e software, é propriedade da Calculadora de Rescisão 
                Trabalhista Brasil ou de seus fornecedores de conteúdo e está protegido 
                pelas leis de direitos autorais brasileiras e internacionais.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                7. Atualizações da Legislação
              </h2>
              <p>
                Nos esforçamos para manter os cálculos atualizados conforme a legislação 
                trabalhista brasileira vigente. No entanto, pode haver um intervalo entre 
                a publicação de novas leis e a atualização de nossa aplicação. Sempre 
                verifique as informações com fontes oficiais.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                8. Modificações dos Termos
              </h2>
              <p>
                Reservamo-nos o direito de modificar estes Termos de Uso a qualquer momento. 
                As alterações entram em vigor imediatamente após a publicação. O uso 
                continuado da aplicação após as alterações constitui aceitação dos novos termos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                9. Legislação Aplicável
              </h2>
              <p>
                Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil. 
                Qualquer disputa será submetida ao foro da comarca de domicílio do usuário.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                10. Contato
              </h2>
              <p>
                Para dúvidas sobre estes Termos de Uso, entre em contato através do 
                e-mail: <a href="mailto:clodoaldosilva608@gmail.com" className="text-primary hover:underline">
                  clodoaldosilva608@gmail.com
                </a>
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermosUso;
