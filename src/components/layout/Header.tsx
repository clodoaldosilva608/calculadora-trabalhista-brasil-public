import { Calculator, Scale, LogIn, LayoutDashboard, BookOpen, Crown, Menu } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/button';
import { ParticleBackground } from './ParticleBackground';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function NavItems({ onClick }: { onClick?: () => void }) {
  const { user, loading } = useAuth();

  const items = [
    { to: '/pricing', icon: Crown, label: 'Planos', ariaLabel: 'Ver planos e preços' },
    { to: '/marketplace', icon: Scale, label: 'Advogados', ariaLabel: 'Encontrar advogado' },
    { to: '/blog', icon: BookOpen, label: 'Blog', ariaLabel: 'Acessar blog trabalhista' },
  ];

  return (
    <>
      {items.map((item, i) => (
        <motion.div
          key={item.to}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3 }}
        >
          <Link to={item.to} onClick={onClick}>
            <Button variant="secondary" size="sm" className="gap-1.5 text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3 w-full justify-start md:w-auto md:justify-center" aria-label={item.ariaLabel}>
              <item.icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </Button>
          </Link>
        </motion.div>
      ))}
      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          {user ? (
            <Link to="/dashboard" onClick={onClick}>
              <Button variant="secondary" size="sm" className="gap-1.5 text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3 w-full justify-start md:w-auto md:justify-center" aria-label="Acessar painel do usuário">
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Button>
            </Link>
          ) : (
            <Link to="/auth" onClick={onClick}>
              <Button id="auth-button" variant="secondary" size="sm" className="gap-1.5 text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3 w-full justify-start md:w-auto md:justify-center" aria-label="Entrar ou cadastrar">
                <LogIn className="w-3.5 h-3.5" />
                <span>Entrar</span>
              </Button>
            </Link>
          )}
        </motion.div>
      )}
    </>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="w-full gradient-hero text-primary-foreground relative overflow-hidden">
      <ParticleBackground />

      {/* Top Navigation Bar */}
      <nav className="relative z-10 w-full">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <motion.img
              src="/icon-192.png"
              alt="Logo"
              className="w-9 h-9 rounded-lg"
              whileHover={{ rotate: 10, scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            />
            <span className="font-display font-bold text-sm sm:text-base text-primary-foreground hidden sm:block">
              Calc Trabalhista
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-2">
            <NavItems />
            <ThemeToggle />
          </div>

          {/* Mobile: theme toggle + hamburger */}
          <div className="flex md:hidden items-center gap-1.5">
            <ThemeToggle />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="secondary" size="icon" className="h-8 w-8" aria-label="Abrir menu de navegação">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={open ? 'close' : 'open'}
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="w-4 h-4" />
                    </motion.div>
                  </AnimatePresence>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 pt-12">
                <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
                <motion.nav
                  className="flex flex-col gap-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, staggerChildren: 0.05 }}
                >
                  <NavItems onClick={() => setOpen(false)} />
                </motion.nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="container mx-auto px-4 relative z-10 py-10 md:py-14">
        <motion.div
          className="flex items-center justify-center gap-3 mb-4"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 18, delay: 0.1 }}
        >
          <motion.div
            className="p-3 bg-primary-foreground/10 rounded-xl backdrop-blur-sm"
            whileHover={{ rotate: 12, scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Calculator className="w-8 h-8" />
          </motion.div>
          <motion.div
            className="p-3 bg-primary-foreground/10 rounded-xl backdrop-blur-sm"
            whileHover={{ rotate: -12, scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Scale className="w-8 h-8" />
          </motion.div>
        </motion.div>
        
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4">
            Calculadora de Rescisão
            <motion.span
              className="block text-gradient mt-1"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              Trabalhista Brasil
            </motion.span>
          </h1>
          <motion.p
            className="text-primary-foreground/80 max-w-2xl mx-auto text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            Calcule gratuitamente o valor da sua rescisão de contrato de trabalho 
            com base na CLT e legislação brasileira atualizada.
          </motion.p>
        </motion.div>
      </div>

      {/* Decorative wave */}
      <div className="relative h-12 mt-8">
        <svg
          className="absolute bottom-0 w-full h-12"
          viewBox="0 0 1440 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path
            d="M0 48h1440V16c-120 16-240 24-360 24S840 24 720 8 480-8 360 8 120 32 0 16v32z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </header>
  );
}
