import { Scale, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const linkSections = [
  {
    title: 'Calculadoras de Rescisão',
    links: [
      { to: '/rescisao-sem-justa-causa', label: 'Sem Justa Causa' },
      { to: '/rescisao-justa-causa', label: 'Justa Causa' },
      { to: '/pedido-demissao', label: 'Pedido de Demissão' },
      { to: '/acordo-mutuo', label: 'Acordo Mútuo' },
    ],
  },
  {
    title: 'Blog Trabalhista',
    links: [
      { to: '/blog', label: 'Todos os Artigos' },
      { to: '/blog/rescisao-sem-justa-causa-direitos', label: 'Rescisão Sem Justa Causa' },
      { to: '/blog/fgts-multa-40-como-funciona', label: 'FGTS e Multa 40%' },
      { to: '/blog/seguro-desemprego-requisitos-valores', label: 'Seguro-Desemprego' },
    ],
  },
  {
    title: 'Serviços Jurídicos',
    links: [
      { to: '/marketplace', label: 'Encontrar Advogado' },
      { to: '/auth', label: 'Cadastrar como Advogado' },
    ],
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

export function Footer() {
  return (
    <motion.footer
      className="w-full bg-muted py-8 mt-auto"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={containerVariants}
    >
      <div className="container mx-auto px-4">
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Scale className="w-5 h-5" />
            <span className="text-sm">Baseado na CLT e legislação trabalhista brasileira</span>
          </div>
          
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>Feito com</span>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Heart className="w-4 h-4 text-destructive fill-destructive" />
            </motion.div>
            <span>para trabalhadores brasileiros</span>
          </div>
        </motion.div>

        {linkSections.map((section, sIdx) => (
          <motion.div key={sIdx} variants={itemVariants} className="mt-6 pt-6 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground mb-3 text-center">{section.title}</h3>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              {section.links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-muted-foreground hover:text-primary transition-colors duration-200 hover:translate-y-[-1px] inline-block"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        ))}

        {/* Legal Links */}
        <motion.div variants={itemVariants} className="mt-6 pt-6 border-t border-border">
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            {[
              { to: '/politica-privacidade', label: 'Política de Privacidade' },
              { to: '/termos-uso', label: 'Termos de Uso' },
              { to: '/sobre', label: 'Sobre Nós / Contato' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-muted-foreground hover:text-primary transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </motion.div>
        
        <motion.div variants={itemVariants} className="mt-6 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          <p>
            Esta calculadora fornece apenas uma estimativa. Para uma análise completa, 
            consulte um advogado trabalhista ou contador.
          </p>
          <p className="mt-2">
            © {new Date().getFullYear()} Calculadora de Rescisão Trabalhista Brasil | Criado por Clodoaldo Silva
          </p>
        </motion.div>
      </div>
    </motion.footer>
  );
}
