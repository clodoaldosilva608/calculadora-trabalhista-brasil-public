import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Cookie, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setVisible(false);
  };

  const handleReject = () => {
    localStorage.setItem('cookie-consent', 'rejected');
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4"
        >
          <div className="max-w-4xl mx-auto bg-card border border-border rounded-2xl shadow-elevated p-4 md:p-6">
            <div className="flex items-start gap-4">
              <div className="hidden sm:flex p-2 rounded-xl bg-accent text-accent-foreground">
                <Cookie className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">Política de Cookies</h3>
                <p className="text-sm text-muted-foreground">
                  Utilizamos cookies para melhorar sua experiência, salvar suas preferências e analisar o uso do site.
                  Ao continuar, você concorda com nossa{' '}
                  <a href="/politica-privacidade" className="text-primary underline hover:no-underline">
                    Política de Privacidade
                  </a>{' '}
                  e{' '}
                  <a href="/termos-uso" className="text-primary underline hover:no-underline">
                    Termos de Uso
                  </a>.
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Button size="sm" onClick={handleAccept} className="gradient-primary">
                    Aceitar Cookies
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleReject}>
                    Rejeitar Opcionais
                  </Button>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={handleReject} className="shrink-0">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
