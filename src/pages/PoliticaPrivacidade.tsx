import { Link } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const PoliticaPrivacidade = () => {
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
            <Shield className="w-10 h-10 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Política de Privacidade
            </h1>
          </div>

          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <p className="text-sm text-muted-foreground">
              Última atualização: {new Date().toLocaleDateString('pt-BR')}
            </p>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                1. Informações que Coletamos
              </h2>
              <p>
                A Calculadora de Rescisão Trabalhista Brasil coleta apenas as informações 
                necessárias para realizar os cálculos solicitados. Os dados inseridos no 
                formulário de cálculo (datas, salários, tipo de rescisão) são processados 
                localmente no seu navegador e <strong>não são armazenados em nossos servidores</strong>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                2. Uso das Informações
              </h2>
              <p>As informações fornecidas são utilizadas exclusivamente para:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Calcular os valores de rescisão trabalhista</li>
                <li>Calcular o seguro-desemprego</li>
                <li>Responder dúvidas através do assistente virtual</li>
                <li>Melhorar a experiência do usuário</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                3. Cookies e Tecnologias de Rastreamento
              </h2>
              <p>
                Podemos utilizar cookies e tecnologias similares para melhorar a experiência 
                de navegação e coletar dados analíticos anônimos sobre o uso da aplicação. 
                Esses dados são utilizados apenas para fins estatísticos e de melhoria do serviço.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                4. Compartilhamento de Dados
              </h2>
              <p>
                Não vendemos, trocamos ou transferimos suas informações pessoais para terceiros. 
                Isso não inclui parceiros de confiança que nos auxiliam na operação do site, 
                desde que essas partes concordem em manter essas informações confidenciais.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                5. Segurança dos Dados
              </h2>
              <p>
                Implementamos diversas medidas de segurança para manter a segurança de suas 
                informações pessoais. Utilizamos criptografia SSL para proteger dados sensíveis 
                transmitidos online.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                6. Seus Direitos (LGPD)
              </h2>
              <p>
                De acordo com a Lei Geral de Proteção de Dados (LGPD), você tem direito a:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Confirmar a existência de tratamento de dados</li>
                <li>Acessar seus dados</li>
                <li>Corrigir dados incompletos ou desatualizados</li>
                <li>Solicitar a anonimização ou eliminação de dados</li>
                <li>Revogar o consentimento a qualquer momento</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                7. Alterações nesta Política
              </h2>
              <p>
                Reservamo-nos o direito de modificar esta política de privacidade a qualquer 
                momento. As alterações entrarão em vigor imediatamente após sua publicação 
                nesta página.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
                8. Contato
              </h2>
              <p>
                Para dúvidas sobre esta Política de Privacidade, entre em contato através do 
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

export default PoliticaPrivacidade;
