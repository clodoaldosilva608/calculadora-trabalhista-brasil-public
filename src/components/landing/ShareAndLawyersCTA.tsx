import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Share2, Users, Scale, Briefcase, CheckCircle, ArrowRight, Copy, Gavel, Clock, FileText, Calculator, Star, Sparkles, Brain, FileStack } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.97 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring' as const, stiffness: 80, damping: 16 },
  },
};

export function ShareAndLawyersCTA() {
  const navigate = useNavigate();

  const handleShare = async () => {
    const shareData = {
      title: 'Calculadora Trabalhista Brasil',
      text: 'Descubra quanto você tem direito na sua rescisão! Calculadora gratuita e precisa.',
      url: window.location.origin
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast.success('Obrigado por compartilhar!');
      } else {
        await navigator.clipboard.writeText(window.location.origin);
        toast.success('Link copiado! Compartilhe com seus amigos.');
      }
    } catch (error) {
      console.log('Share cancelled');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      toast.success('Link copiado para a área de transferência!');
    } catch (error) {
      toast.error('Erro ao copiar link');
    }
  };

  const lawyerFeatures = [
    { icon: FileStack, text: 'Gerador de Petições com Editor Rico', highlight: true },
    { icon: Brain, text: 'Assistente IA com CLT Completa', highlight: true },
    { icon: Clock, text: 'Calculadora de Prazos Processuais', highlight: true },
    { icon: Calculator, text: 'Tabelas INSS/IRRF 2025', highlight: false },
    { icon: CheckCircle, text: 'Checklist para Audiências', highlight: false },
    { icon: Briefcase, text: 'Exportação PDF e DOCX', highlight: false },
  ];

  const assistantFeatures = [
    'CLT Completa (todos os artigos)',
    'Súmulas e OJs do TST',
    'Legislação Previdenciária',
    'Cálculos explicados passo a passo'
  ];

  return (
    <motion.section
      className="py-16 bg-muted/30"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      <div className="container max-w-6xl mx-auto px-4">
        {/* New Feature Highlight - Smart Assistant */}
        <motion.div className="mb-12" variants={cardVariants}>
          <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-secondary/5 overflow-hidden">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <motion.div
                  className="p-4 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shrink-0"
                  whileHover={{ rotate: 15, scale: 1.1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <Sparkles className="h-10 w-10" />
                </motion.div>
                <div className="flex-1 text-center md:text-left">
                  <Badge className="mb-2 bg-primary/20 text-primary border-primary/30">Novo v4.0</Badge>
                  <h3 className="text-2xl font-bold mb-2">Assistente CLT Superinteligente</h3>
                  <p className="text-muted-foreground mb-4">
                    Nosso assistente agora possui conhecimento completo da CLT, Súmulas do TST, 
                    Orientações Jurisprudenciais e legislação previdenciária. Pergunte qualquer coisa!
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    {assistantFeatures.map((feature, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                      >
                        <Badge variant="outline" className="bg-background/50">{feature}</Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Share Card */}
          <motion.div variants={cardVariants}>
            <Card className="border-2 border-primary/20 hover:border-primary/40 transition-all duration-300 overflow-hidden relative h-full hover:shadow-elevated">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <CardHeader className="pb-2 relative">
                <div className="flex items-center gap-3 mb-2">
                  <motion.div
                    className="p-3 rounded-xl bg-primary/10"
                    whileHover={{ scale: 1.1, rotate: -5 }}
                  >
                    <Share2 className="h-6 w-6 text-primary" />
                  </motion.div>
                  <CardTitle className="text-xl">Compartilhe com Amigos</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Conhece alguém que está passando por uma rescisão? Ajude-os a descobrir seus direitos! 
                  Compartilhe nossa calculadora gratuita e ajude mais trabalhadores brasileiros.
                </p>
                
                <div className="flex flex-wrap gap-3">
                  <Button onClick={handleShare} className="gap-2 flex-1 sm:flex-none">
                    <Share2 className="h-4 w-4" />
                    Compartilhar
                  </Button>
                  <Button variant="outline" onClick={handleCopyLink} className="gap-2 flex-1 sm:flex-none">
                    <Copy className="h-4 w-4" />
                    Copiar Link
                  </Button>
                </div>

                <motion.div
                  className="flex items-center gap-3 p-3 bg-primary/5 rounded-lg"
                  whileHover={{ x: 3 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <Users className="h-5 w-5 text-primary shrink-0" />
                  <p className="text-sm">
                    <strong>+10.000</strong> trabalhadores já descobriram seus direitos conosco!
                  </p>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Lawyers Card */}
          <motion.div variants={cardVariants}>
            <Card className="border-2 border-secondary/50 hover:border-secondary transition-all duration-300 overflow-hidden relative group h-full hover:shadow-elevated">
              <div className="absolute top-0 right-0 w-40 h-40 bg-secondary/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/5 rounded-full translate-y-1/2 -translate-x-1/2" />
              
              <CardHeader className="pb-2 relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="p-3 rounded-xl bg-secondary/20"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <Scale className="h-6 w-6 text-secondary-foreground" />
                    </motion.div>
                    <div>
                      <CardTitle className="text-xl">Área do Advogado</CardTitle>
                      <p className="text-sm text-muted-foreground">Ferramentas Exclusivas</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    <Gavel className="h-3 w-3" />
                    PRO
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4 relative">
                <p className="text-muted-foreground">
                  Advogados trabalhistas têm acesso a <strong>ferramentas exclusivas</strong> para agilizar 
                  o atendimento aos clientes e otimizar a prática jurídica.
                </p>

                <div className="grid gap-2">
                  {lawyerFeatures.map((feature, index) => (
                    <motion.div
                      key={index}
                      className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${feature.highlight ? 'bg-secondary/10' : ''}`}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.4 + index * 0.06 }}
                      whileHover={{ x: 4 }}
                    >
                      <feature.icon className={`h-4 w-4 shrink-0 ${feature.highlight ? 'text-secondary-foreground' : 'text-muted-foreground'}`} />
                      <span className={`text-sm ${feature.highlight ? 'font-medium' : 'text-muted-foreground'}`}>{feature.text}</span>
                      {feature.highlight && (
                        <Badge variant="outline" className="ml-auto text-xs py-0 h-5 border-secondary/50">Novo</Badge>
                      )}
                    </motion.div>
                  ))}
                </div>

                <div className="flex items-center gap-3 p-3 bg-secondary/10 rounded-lg border border-secondary/20">
                  <Briefcase className="h-5 w-5 text-secondary-foreground shrink-0" />
                  <p className="text-sm">
                    Cadastre-se gratuitamente e informe sua <strong>OAB</strong> para desbloquear
                  </p>
                </div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button 
                    className="w-full gap-2 bg-gradient-to-r from-secondary to-secondary/80 hover:from-secondary/90 hover:to-secondary/70 text-secondary-foreground"
                    onClick={() => navigate('/auth')}
                  >
                    <Gavel className="h-4 w-4" />
                    Cadastrar como Advogado
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
