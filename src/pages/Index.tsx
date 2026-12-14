import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Calculator } from '@/components/calculator/Calculator';
import { SeguroDesempregoCalculator } from '@/components/calculator/SeguroDesempregoCalculator';
import { DomesticoCalculator } from '@/components/calculator/DomesticoCalculator';
import { RuralCalculator } from '@/components/calculator/RuralCalculator';
import { AposentadoriaCalculator } from '@/components/calculator/AposentadoriaCalculator';
import { SmartAssistant } from '@/components/chat/SmartAssistant';
import { AppTour } from '@/components/onboarding/AppTour';
import { BlogCTA } from '@/components/blog/BlogCTA';
import { ShareAndLawyersCTA } from '@/components/landing/ShareAndLawyersCTA';
import { LegislativeAlerts } from '@/components/alerts/LegislativeAlerts';
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { SchemaOrg } from '@/components/seo/SchemaOrg';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Calculator as CalcIcon, FileCheck, Bot, Home, Tractor, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  {
    icon: <CalcIcon className="w-6 h-6" />,
    title: 'Cálculo Preciso',
    description: 'Todos os cálculos seguem rigorosamente a CLT e legislação vigente',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: '100% Gratuito',
    description: 'Sem custos, sem cadastro. Seus dados não são armazenados',
  },
  {
    icon: <Bot className="w-6 h-6" />,
    title: 'Assistente IA',
    description: 'Tire dúvidas sobre CLT e rescisão em tempo real',
  },
  {
    icon: <FileCheck className="w-6 h-6" />,
    title: 'Exportar PDF',
    description: 'Salve ou imprima seu resultado para referência',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
  },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SchemaOrg type="website" />
      <SchemaOrg type="howto" />
      <Header />
      
      {/* Tour Interativo */}
      <AppTour />
      
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {/* Features */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {features.map((feature, index) => (
            <motion.div key={index} variants={itemVariants}>
              <Card className="p-4 text-center hover:shadow-elevated transition-all duration-300 group cursor-default">
                <motion.div 
                  className="inline-flex p-3 rounded-xl bg-accent text-primary mb-3"
                  whileHover={{ scale: 1.15, rotate: 5 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  {feature.icon}
                </motion.div>
                <h3 className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Calculators with Tabs */}
        <motion.div
          id="calculator-section"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Tabs defaultValue="rescisao" className="w-full">
            <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-5 mb-8">
              {[
                { value: 'rescisao', icon: CalcIcon, label: 'Rescisão' },
                { value: 'seguro', icon: Shield, label: 'Seguro' },
                { value: 'domestico', icon: Home, label: 'Doméstico' },
                { value: 'rural', icon: Tractor, label: 'Rural' },
                { value: 'aposentadoria', icon: Clock, label: 'Aposentadoria' },
              ].map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} id={tab.value === 'aposentadoria' ? 'aposentadoria-section' : undefined} className="gap-1 text-xs md:text-sm">
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            
            {[
              { value: 'rescisao', component: <Calculator /> },
              { value: 'seguro', component: <SeguroDesempregoCalculator /> },
              { value: 'domestico', component: <DomesticoCalculator /> },
              { value: 'rural', component: <RuralCalculator /> },
              { value: 'aposentadoria', component: <AposentadoriaCalculator /> },
            ].map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  {tab.component}
                </motion.div>
              </TabsContent>
            ))}
          </Tabs>
        </motion.div>

        {/* Info Section */}
        <motion.section
          className="mt-16 max-w-3xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.h2
            className="text-2xl font-display font-bold text-center mb-8"
            variants={sectionVariants}
          >
            Entenda seus Direitos
          </motion.h2>
          
          <div className="grid gap-6">
            {[
              {
                title: 'O que é a Rescisão de Contrato de Trabalho?',
                content: (
                  <p className="text-muted-foreground">
                    A rescisão de contrato de trabalho é o término do vínculo empregatício entre 
                    empregado e empregador. Dependendo do tipo de rescisão, o trabalhador tem 
                    direito a diferentes verbas rescisórias garantidas pela CLT.
                  </p>
                ),
              },
              {
                title: 'Quais são as Verbas Rescisórias?',
                content: (
                  <ul className="text-muted-foreground space-y-2">
                    <li><strong>Saldo de Salário:</strong> Dias trabalhados no mês da rescisão</li>
                    <li><strong>Aviso Prévio:</strong> 30 dias + 3 dias por ano trabalhado</li>
                    <li><strong>13º Proporcional:</strong> Meses trabalhados no ano da rescisão</li>
                    <li><strong>Férias + 1/3:</strong> Férias vencidas e proporcionais</li>
                    <li><strong>FGTS + Multa:</strong> Saldo do FGTS e multa de 40% (quando aplicável)</li>
                  </ul>
                ),
              },
              {
                title: 'Prazo para Pagamento',
                content: (
                  <p className="text-muted-foreground">
                    O empregador tem até <strong>10 dias corridos</strong> após o término do contrato 
                    para efetuar o pagamento das verbas rescisórias. O não cumprimento pode gerar 
                    multa equivalente a um salário do empregado.
                  </p>
                ),
              },
            ].map((card, i) => (
              <motion.div key={i} variants={itemVariants}>
                <Card className="p-6 hover:shadow-card transition-shadow duration-300 group">
                  <h3 className="font-semibold text-lg mb-2 text-primary group-hover:translate-x-1 transition-transform duration-200">
                    {card.title}
                  </h3>
                  {card.content}
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Share and Lawyers CTA Section */}
        <ShareAndLawyersCTA />

        {/* Legislative Alerts */}
        <motion.section
          className="mt-12 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <LegislativeAlerts />
        </motion.section>

        {/* Blog CTA Section */}
        <BlogCTA />
      </main>

      <Footer />
      
      {/* PWA Install Prompt */}
      <InstallPrompt />
      
      {/* AI Assistant */}
      <SmartAssistant />
    </div>
  );
};

export default Index;
