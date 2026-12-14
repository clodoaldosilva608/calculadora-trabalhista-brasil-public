import { useEffect, useState } from 'react';
import { driver, Driver } from 'driver.js';
import 'driver.js/dist/driver.css';

interface AppTourProps {
  onComplete?: () => void;
}

export function AppTour({ onComplete }: AppTourProps) {
  const [tourDriver, setTourDriver] = useState<Driver | null>(null);

  useEffect(() => {
    // Check if user has already seen the tour
    const hasSeenTour = localStorage.getItem('hasSeenAppTour');
    if (hasSeenTour) return;

    // Wait for DOM to be ready
    const timeout = setTimeout(() => {
      const driverInstance = driver({
        showProgress: true,
        progressText: '{{current}} de {{total}}',
        nextBtnText: 'Próximo',
        prevBtnText: 'Anterior',
        doneBtnText: 'Começar!',
        allowClose: true,
        overlayColor: 'hsl(var(--background) / 0.8)',
        popoverClass: 'app-tour-popover',
        steps: [
          {
            element: '#calculator-section',
            popover: {
              title: '📊 Calculadora de Rescisão',
              description: 'Calcule sua rescisão trabalhista com precisão. Basta preencher os dados do seu contrato e obter o valor estimado de todas as verbas rescisórias.',
              side: 'bottom',
              align: 'center',
            },
          },
          {
            element: '#aposentadoria-section',
            popover: {
              title: '🏦 Simulador de Aposentadoria',
              description: 'Descubra quando você pode se aposentar! Simule todas as regras de transição da Reforma da Previdência e encontre o melhor cenário.',
              side: 'top',
              align: 'center',
            },
          },
          {
            element: '#chat-avatar',
            popover: {
              title: '🤖 Assistente CLT',
              description: 'Tem dúvidas sobre seus direitos trabalhistas? Nosso assistente virtual conhece a CLT e está pronto para ajudar!',
              side: 'left',
              align: 'center',
            },
          },
          {
            element: '#auth-button',
            popover: {
              title: '👤 Crie sua Conta',
              description: 'Faça login para salvar seus cálculos, gerar documentos e acessar recursos exclusivos como análise de TRCT com IA!',
              side: 'bottom',
              align: 'end',
            },
          },
        ],
        onDestroyed: () => {
          localStorage.setItem('hasSeenAppTour', 'true');
          onComplete?.();
        },
      });

      setTourDriver(driverInstance);
      driverInstance.drive();
    }, 1500);

    return () => {
      clearTimeout(timeout);
      tourDriver?.destroy();
    };
  }, []);

  return null;
}
