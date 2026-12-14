import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, ArrowRight, Newspaper, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface BlogCTAProps {
  variant?: 'default' | 'compact';
}

export function BlogCTA({ variant = 'default' }: BlogCTAProps) {
  const handleClick = () => {
    window.open('https://rescisaotrabalhistaa.blogspot.com/', '_blank');
  };

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10 border-primary/20 overflow-hidden hover:shadow-card transition-shadow duration-300">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <motion.div
                className="p-2 bg-primary/20 rounded-lg shrink-0"
                whileHover={{ rotate: 10, scale: 1.1 }}
              >
                <Newspaper className="w-5 h-5 text-primary" />
              </motion.div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate">Fique por Dentro!</h3>
                <p className="text-xs text-muted-foreground truncate">Dicas sobre direitos trabalhistas</p>
              </div>
              <Button size="sm" onClick={handleClick} className="shrink-0">
                <span className="hidden sm:inline">Acessar</span>
                <ArrowRight className="w-4 h-4 sm:ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.section
      className="py-12 px-4"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="max-w-4xl mx-auto overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5 border-primary/20 relative hover:shadow-elevated transition-shadow duration-500">
        {/* Decorative elements */}
        <motion.div
          className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/10 rounded-full blur-2xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
        
        <CardContent className="p-8 md:p-12 relative">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Icon Section */}
            <motion.div
              className="relative shrink-0"
              whileHover={{ rotate: 5, scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center shadow-lg">
                <BookOpen className="w-12 h-12 md:w-16 md:h-16 text-primary-foreground" />
              </div>
              <motion.div
                className="absolute -top-2 -right-2 p-2 bg-secondary rounded-full"
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Sparkles className="w-4 h-4 text-secondary-foreground" />
              </motion.div>
            </motion.div>

            {/* Content Section */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-3">
                Fique por Dentro do Seu Direito!
              </h2>
              <p className="text-muted-foreground mb-6 max-w-xl">
                Visite nosso blog e aprenda tudo sobre legislação trabalhista, dicas de carreira e novidades da nossa plataforma. 
                Conteúdo atualizado para você garantir seus direitos!
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button size="lg" onClick={handleClick} className="group">
                    <Newspaper className="w-5 h-5 mr-2" />
                    Acessar o Blog Agora
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </motion.div>
              </div>

              {/* Quick topics */}
              <div className="flex flex-wrap gap-2 mt-6 justify-center md:justify-start">
                {['Rescisão', 'FGTS', 'Férias', '13º Salário', 'Aposentadoria'].map((topic, i) => (
                  <motion.span
                    key={topic}
                    className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full cursor-default"
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.08 }}
                    whileHover={{ scale: 1.1 }}
                  >
                    {topic}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
}
