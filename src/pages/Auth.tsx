import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Calculator, Scale, Loader2, ArrowLeft } from 'lucide-react';
import { z } from 'zod';
import { motion } from 'framer-motion';

const emailSchema = z.string().email('Email inválido');
const passwordSchema = z.string().min(6, 'Senha deve ter no mínimo 6 caracteres');

const formFieldVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: i * 0.08, duration: 0.35, ease: 'easeOut' as const },
  }),
};

export default function Auth() {
  const { user, signIn, signUp, loading } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');

  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      emailSchema.parse(loginEmail);
      passwordSchema.parse(loginPassword);
    } catch (err) {
      if (err instanceof z.ZodError) { toast.error(err.errors[0].message); return; }
    }
    setIsSubmitting(true);
    const { error } = await signIn(loginEmail, loginPassword);
    setIsSubmitting(false);
    if (error) {
      toast.error(error.message.includes('Invalid login credentials') ? 'Email ou senha incorretos' : 'Erro ao fazer login: ' + error.message);
    } else {
      toast.success('Login realizado com sucesso!');
      navigate('/dashboard');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim()) { toast.error('Por favor, informe seu nome'); return; }
    try {
      emailSchema.parse(signupEmail);
      passwordSchema.parse(signupPassword);
    } catch (err) {
      if (err instanceof z.ZodError) { toast.error(err.errors[0].message); return; }
    }
    if (signupPassword !== signupConfirmPassword) { toast.error('As senhas não coincidem'); return; }
    setIsSubmitting(true);
    const { error } = await signUp(signupEmail, signupPassword, signupName);
    setIsSubmitting(false);
    if (error) {
      toast.error(error.message.includes('User already registered') ? 'Este email já está cadastrado' : 'Erro ao criar conta: ' + error.message);
    } else {
      toast.success('Conta criada com sucesso!');
      navigate('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="gradient-hero text-primary-foreground py-12 relative overflow-hidden">
        {/* Animated background circles */}
        <motion.div
          className="absolute top-10 left-10 w-40 h-40 rounded-full bg-primary-foreground/5"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-5 right-10 w-28 h-28 rounded-full bg-primary-foreground/5"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
        
        <div className="container mx-auto px-4 relative z-10">
          <Button
            variant="ghost"
            className="mb-4 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          
          <motion.div
            className="flex items-center justify-center gap-3 mb-4"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            <motion.div
              className="p-3 bg-primary-foreground/10 rounded-xl backdrop-blur-sm"
              whileHover={{ rotate: 10, scale: 1.1 }}
            >
              <Calculator className="w-8 h-8" />
            </motion.div>
            <motion.div
              className="p-3 bg-primary-foreground/10 rounded-xl backdrop-blur-sm"
              whileHover={{ rotate: -10, scale: 1.1 }}
            >
              <Scale className="w-8 h-8" />
            </motion.div>
          </motion.div>
          
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">Área do Usuário</h1>
            <p className="text-primary-foreground/80">Acesse sua conta para salvar cálculos e histórico</p>
          </motion.div>
        </div>
      </div>

      {/* Auth Card */}
      <div className="container mx-auto px-4 -mt-8">
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 100, damping: 18 }}
        >
          <Card className="max-w-md mx-auto shadow-elevated">
            <Tabs defaultValue="login" className="w-full">
              <CardHeader>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Entrar</TabsTrigger>
                  <TabsTrigger value="signup">Criar Conta</TabsTrigger>
                </TabsList>
              </CardHeader>
              
              <CardContent>
                <TabsContent value="login" className="mt-0">
                  <CardTitle className="text-xl mb-2">Bem-vindo de volta!</CardTitle>
                  <CardDescription className="mb-6">Entre com seu email e senha para acessar sua conta.</CardDescription>
                  
                  <form onSubmit={handleLogin} className="space-y-4">
                    {[
                      { id: 'login-email', label: 'Email', type: 'email', placeholder: 'seu@email.com', value: loginEmail, onChange: setLoginEmail },
                      { id: 'login-password', label: 'Senha', type: 'password', placeholder: '••••••••', value: loginPassword, onChange: setLoginPassword },
                    ].map((field, i) => (
                      <motion.div key={field.id} className="space-y-2" custom={i} variants={formFieldVariants} initial="hidden" animate="visible">
                        <Label htmlFor={field.id}>{field.label}</Label>
                        <Input id={field.id} type={field.type} placeholder={field.placeholder} value={field.value} onChange={(e) => field.onChange(e.target.value)} required />
                      </motion.div>
                    ))}
                    
                    <motion.div custom={2} variants={formFieldVariants} initial="hidden" animate="visible">
                      <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Entrando...</>) : 'Entrar'}
                      </Button>
                    </motion.div>
                  </form>
                </TabsContent>
                
                <TabsContent value="signup" className="mt-0">
                  <CardTitle className="text-xl mb-2">Crie sua conta</CardTitle>
                  <CardDescription className="mb-6">Cadastre-se gratuitamente para salvar seus cálculos.</CardDescription>
                  
                  <form onSubmit={handleSignup} className="space-y-4">
                    {[
                      { id: 'signup-name', label: 'Nome completo', type: 'text', placeholder: 'Seu nome', value: signupName, onChange: setSignupName },
                      { id: 'signup-email', label: 'Email', type: 'email', placeholder: 'seu@email.com', value: signupEmail, onChange: setSignupEmail },
                      { id: 'signup-password', label: 'Senha', type: 'password', placeholder: 'Mínimo 6 caracteres', value: signupPassword, onChange: setSignupPassword },
                      { id: 'signup-confirm', label: 'Confirmar senha', type: 'password', placeholder: 'Repita a senha', value: signupConfirmPassword, onChange: setSignupConfirmPassword },
                    ].map((field, i) => (
                      <motion.div key={field.id} className="space-y-2" custom={i} variants={formFieldVariants} initial="hidden" animate="visible">
                        <Label htmlFor={field.id}>{field.label}</Label>
                        <Input id={field.id} type={field.type} placeholder={field.placeholder} value={field.value} onChange={(e) => field.onChange(e.target.value)} required />
                      </motion.div>
                    ))}
                    
                    <motion.div custom={4} variants={formFieldVariants} initial="hidden" animate="visible">
                      <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Criando conta...</>) : 'Criar conta'}
                      </Button>
                    </motion.div>
                  </form>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
