import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Send, Sparkles, User, Loader2, Scale, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function SmartAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Olá! 👋 Sou o **Assistente CLT**, seu especialista jurídico virtual em direito trabalhista brasileiro.\n\nPosso te ajudar com:\n- 📜 **CLT completa** - todos os artigos e interpretações\n- ⚖️ **Súmulas e OJs do TST** - jurisprudência atualizada\n- 💰 **Cálculos de rescisão** - simulações detalhadas\n- 🛡️ **Previdência Social** - aposentadoria e benefícios\n- 📋 **Direitos trabalhistas** - férias, 13º, FGTS, etc.\n\nPergunte qualquer coisa sobre seus direitos!'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleOpen = () => {
    setIsOpen(true);
    setHasInteracted(true);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('chat-clt', {
        body: { 
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        }
      });

      if (error) throw error;

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data.reply 
      }]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Desculpe, ocorreu um erro. Tente novamente em alguns instantes.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestedQuestions = isMobile 
    ? [
        'Aviso prévio proporcional',
        '13 hipóteses de justa causa',
        'Rescisão por acordo'
      ]
    : [
        'O que é aviso prévio proporcional?',
        'Quais são as 13 hipóteses de justa causa?',
        'Como calcular rescisão por acordo?',
        'Qual o prazo para receber a rescisão?',
        'Tenho direito a seguro-desemprego?',
        'O que diz a Súmula 330 do TST?'
      ];

  // Get responsive dimensions
  const getChatDimensions = () => {
    if (isMobile) {
      return isExpanded 
        ? 'inset-0 w-full h-full rounded-none' 
        : 'bottom-4 right-4 left-4 w-auto h-[70vh] max-h-[500px]';
    }
    return isExpanded
      ? 'bottom-4 right-4 w-[600px] h-[80vh] max-h-[800px]'
      : 'bottom-4 right-4 w-[380px] sm:w-[400px] h-[500px] sm:h-[600px]';
  };

  return (
    <>
      {/* Circular Minimalist Avatar with Pulsation */}
      {!isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
          <button
            onClick={handleOpen}
            className={cn(
              "relative rounded-full transition-all duration-300 group",
              "w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16",
              "bg-gradient-to-br from-primary via-primary/90 to-secondary",
              "shadow-lg hover:shadow-xl hover:scale-110",
              "flex items-center justify-center"
            )}
            aria-label="Abrir assistente jurídico"
            id="chat-avatar"
          >
            {/* Pulsation rings */}
            <span className={cn(
              "absolute inset-0 rounded-full",
              "bg-gradient-to-br from-primary/60 to-secondary/60",
              "animate-ping opacity-60"
            )} />
            <span className={cn(
              "absolute -inset-1 rounded-full",
              "bg-gradient-to-br from-primary/30 to-secondary/30",
              "animate-pulse"
            )} />
            
            {/* Intensified hover pulsation */}
            <span className={cn(
              "absolute -inset-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
              "bg-gradient-to-br from-primary/40 to-secondary/40",
              "animate-pulse"
            )} />

            {/* Icon */}
            <Scale className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-primary-foreground relative z-10" />

            {/* Online indicator */}
            <span className="absolute top-0 right-0 w-3 h-3 sm:w-4 sm:h-4 bg-secondary rounded-full border-2 border-background animate-pulse" />
          </button>

          {/* Speech bubble on inactivity - hidden on very small screens */}
          {!hasInteracted && (
            <div className="hidden sm:block absolute bottom-16 sm:bottom-20 right-0 animate-fade-in animation-delay-[15s] opacity-0 animate-[fade-in_0.3s_ease-out_15s_forwards]">
              <div className="bg-card text-card-foreground px-3 py-2 sm:px-4 sm:py-3 rounded-xl shadow-lg max-w-[160px] sm:max-w-[200px] relative border border-border">
                <p className="text-xs sm:text-sm font-medium">Dúvidas sobre CLT? ⚖️</p>
                <div className="absolute -bottom-2 right-4 w-3 h-3 sm:w-4 sm:h-4 bg-card border-r border-b border-border transform rotate-45" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className={cn(
          "fixed z-50 shadow-2xl flex flex-col animate-in slide-in-from-bottom-4 duration-300 border-primary/20",
          getChatDimensions(),
          isMobile && isExpanded && "rounded-none"
        )}>
          {/* Header */}
          <div className={cn(
            "flex items-center justify-between p-3 sm:p-4 border-b bg-gradient-to-r from-primary to-primary/80 text-primary-foreground",
            !isMobile || !isExpanded ? "rounded-t-lg" : ""
          )}>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <Scale className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h3 className="font-semibold flex items-center gap-1 sm:gap-2 text-sm sm:text-base">
                  Assistente CLT
                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-secondary" />
                </h3>
                <p className="text-[10px] sm:text-xs opacity-80">Especialista em direito trabalhista</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-primary-foreground hover:bg-primary-foreground/20 h-8 w-8 sm:h-9 sm:w-9"
                aria-label={isExpanded ? "Reduzir chat" : "Expandir chat"}
              >
                {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => { setIsOpen(false); setIsExpanded(false); }}
                className="text-primary-foreground hover:bg-primary-foreground/20 h-8 w-8 sm:h-9 sm:w-9"
                aria-label="Fechar chat"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-3 sm:p-4" ref={scrollRef}>
            <div className="space-y-3 sm:space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex gap-2 sm:gap-3",
                    message.role === 'user' ? "flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "h-6 w-6 sm:h-8 sm:w-8 rounded-full flex items-center justify-center shrink-0",
                    message.role === 'user' 
                      ? "bg-secondary text-secondary-foreground" 
                      : "bg-primary/10 text-primary"
                  )}>
                    {message.role === 'user' ? <User className="h-3 w-3 sm:h-4 sm:w-4" /> : <Scale className="h-3 w-3 sm:h-4 sm:w-4" />}
                  </div>
                  <div className={cn(
                    "rounded-2xl px-3 py-2 sm:px-4 max-w-[85%] text-xs sm:text-sm",
                    message.role === 'user'
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-muted rounded-tl-sm"
                  )}>
                    <div className="prose prose-sm dark:prose-invert max-w-none [&>*]:text-xs [&>*]:sm:text-sm">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-2 sm:gap-3">
                  <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Scale className="h-3 w-3 sm:h-4 sm:w-4" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-tl-sm px-3 sm:px-4 py-2 sm:py-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Analisando...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Suggested Questions */}
            {messages.length === 1 && (
              <div className="mt-3 sm:mt-4 space-y-2">
                <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">Perguntas sugeridas:</p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {suggestedQuestions.map((question, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="text-[10px] sm:text-xs h-auto py-1 px-2 sm:py-1.5 sm:px-3 hover:bg-primary/10"
                      onClick={() => setInput(question)}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>

          {/* Input */}
          <div className="p-3 sm:p-4 border-t bg-muted/30">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={isMobile ? "Pergunte sobre seus direitos..." : "Pergunte sobre CLT, rescisão, direitos..."}
                disabled={isLoading}
                className="flex-1 text-sm h-9 sm:h-10"
              />
              <Button 
                onClick={sendMessage} 
                disabled={!input.trim() || isLoading}
                size="icon"
                className="bg-primary hover:bg-primary/90 h-9 w-9 sm:h-10 sm:w-10"
                aria-label="Enviar mensagem"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-1.5 sm:mt-2 text-center">
              💡 CLT • Súmulas TST • OJs • Previdência
            </p>
          </div>
        </Card>
      )}
    </>
  );
}
