import { Link } from "react-router-dom";
import { ArrowLeft, User, Mail, Heart, Target, Shield, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const SobreNos = () => {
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
            <User className="w-10 h-10 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Sobre Nós
            </h1>
          </div>

          {/* Mission Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-6 flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" />
              Nossa Missão
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              A <strong className="text-foreground">Calculadora de Rescisão Trabalhista Brasil</strong> nasceu 
              com o objetivo de democratizar o acesso à informação sobre direitos trabalhistas. 
              Acreditamos que todo trabalhador brasileiro tem o direito de entender quanto deve 
              receber ao final de um contrato de trabalho, de forma clara, transparente e gratuita.
            </p>
          </div>

          {/* Values */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6 text-center">
                <Calculator className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Precisão</h3>
                <p className="text-sm text-muted-foreground">
                  Cálculos baseados na CLT e legislação trabalhista atualizada
                </p>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6 text-center">
                <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Transparência</h3>
                <p className="text-sm text-muted-foreground">
                  Informações claras sobre cada componente da rescisão
                </p>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6 text-center">
                <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Acessibilidade</h3>
                <p className="text-sm text-muted-foreground">
                  Ferramenta 100% gratuita para todos os trabalhadores
                </p>
              </CardContent>
            </Card>
          </div>

          {/* What we offer */}
          <div className="mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-6">
              O Que Oferecemos
            </h2>
            <ul className="space-y-4 text-muted-foreground">
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong className="text-foreground">Calculadora de Rescisão Completa:</strong> Cálculo 
                  de todas as verbas rescisórias (saldo de salário, 13º, férias, FGTS, multa, etc.)
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong className="text-foreground">Calculadora de Seguro-Desemprego:</strong> Estimativa 
                  do valor e número de parcelas que você pode receber
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong className="text-foreground">Assistente Virtual com IA:</strong> Tire suas 
                  dúvidas sobre direitos trabalhistas em tempo real
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong className="text-foreground">Informações Atualizadas:</strong> Tabelas de 
                  INSS e IRRF sempre atualizadas conforme a legislação vigente
                </span>
              </li>
            </ul>
          </div>

          {/* Creator Section */}
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-8 mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-6">
              Desenvolvedor
            </h2>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="w-12 h-12 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Clodoaldo Silva
                </h3>
                <p className="text-muted-foreground mb-4">
                  Desenvolvedor e idealizador da Calculadora de Rescisão Trabalhista Brasil. 
                  Comprometido em criar ferramentas que ajudem os trabalhadores brasileiros 
                  a conhecerem seus direitos.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="border-t border-border pt-8">
            <h2 className="text-2xl font-semibold text-foreground mb-6 flex items-center gap-2">
              <Mail className="w-6 h-6 text-primary" />
              Entre em Contato
            </h2>
            <p className="text-muted-foreground mb-4">
              Tem alguma dúvida, sugestão ou encontrou algum problema? Estamos aqui para ajudar!
            </p>
            <Card className="border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Mail className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">E-mail para contato:</p>
                    <a 
                      href="mailto:clodoaldosilva608@gmail.com" 
                      className="text-lg font-medium text-primary hover:underline"
                    >
                      clodoaldosilva608@gmail.com
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 p-4 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
            <p className="text-sm text-amber-800 dark:text-amber-200">
              <strong>Aviso:</strong> Esta ferramenta fornece estimativas baseadas na legislação 
              trabalhista brasileira. Para casos específicos, recomendamos consultar um advogado 
              trabalhista ou o sindicato da sua categoria.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SobreNos;
