import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUserRole } from '@/hooks/useUserRole';
import { supabase } from '@/integrations/supabase/client';
import { usePremium } from '@/hooks/usePremium';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Calculator, 
  Scale, 
  Loader2, 
  LogOut, 
  History, 
  FileText, 
  Upload,
  Trash2,
  Eye,
  DollarSign,
  ArrowLeft,
  User,
  Home,
  Tractor,
  Shield,
  Gavel,
  FileStack,
  Crown,
  Briefcase,
  Brain
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { BlogCTA } from '@/components/blog/BlogCTA';
import { LawyerTools } from '@/components/dashboard/LawyerTools';
import { LawyerSignupCard } from '@/components/dashboard/LawyerSignupCard';
import { PetitionsModule } from '@/components/petitions/PetitionsModule';
import { CaseManagement } from '@/components/cases/CaseManagement';
import { PredictiveAnalysis } from '@/components/ai/PredictiveAnalysis';
import { LawyerProfileForm } from '@/components/marketplace/LawyerProfileForm';
import { LegislativeAlerts } from '@/components/alerts/LegislativeAlerts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { SalarioLiquidoCalculator } from '@/components/calculator/SalarioLiquidoCalculator';
import { TRCTAnalyzer } from '@/components/calculator/TRCTAnalyzer';
import { DocumentGenerator } from '@/components/calculator/DocumentGenerator';
import { SavedCalculation } from '@/types/rescisao';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const typeLabels: Record<string, string> = {
  clt: 'CLT',
  domestico: 'Doméstico',
  rural: 'Rural',
  seguro: 'Seguro-Desemprego',
};

const typeIcons: Record<string, React.ReactNode> = {
  clt: <Calculator className="w-4 h-4" />,
  domestico: <Home className="w-4 h-4" />,
  rural: <Tractor className="w-4 h-4" />,
  seguro: <Shield className="w-4 h-4" />,
};

export default function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const { userRole, isLawyer, updateToLawyer } = useUserRole();
  const { plan, isPro, setShowUpgradeModal, subscriptionEnd } = usePremium();
  const navigate = useNavigate();
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [calculations, setCalculations] = useState<SavedCalculation[]>([]);
  const [loadingCalculations, setLoadingCalculations] = useState(true);
  const [selectedCalculation, setSelectedCalculation] = useState<SavedCalculation | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchCalculations();
    }
  }, [user]);

  const fetchCalculations = async () => {
    setLoadingCalculations(true);
    const { data, error } = await supabase
      .from('severance_calculations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar histórico');
      console.error(error);
    } else {
      // Cast the data to SavedCalculation[] since we know the structure
      const typedData = (data || []).map(item => ({
        ...item,
        input_data: item.input_data as Record<string, unknown>,
        result_data: item.result_data as Record<string, unknown>,
      }));
      setCalculations(typedData);
    }
    setLoadingCalculations(false);
  };

  const handleDeleteCalculation = async (id: string) => {
    const { error } = await supabase
      .from('severance_calculations')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Erro ao excluir cálculo');
    } else {
      toast.success('Cálculo excluído com sucesso');
      fetchCalculations();
      if (selectedCalculation?.id === id) {
        setSelectedCalculation(null);
      }
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleManageSubscription = async () => {
    setLoadingPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (err: any) {
      console.error('Portal error:', err);
      toast.error('Erro ao abrir portal', { description: err.message });
    } finally {
      setLoadingPortal(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="gradient-hero text-primary-foreground py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Calculadoras
            </Button>
            
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                variant="ghost"
                className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary-foreground/10 rounded-xl backdrop-blur-sm">
              {isLawyer ? <Gavel className="w-6 h-6" /> : <User className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-display font-bold">Minha Área</h1>
                {isLawyer && (
                  <Badge variant="secondary" className="bg-secondary/20 text-primary-foreground border-secondary/50">
                    Advogado(a)
                  </Badge>
                )}
                {isPro && (
                  <Badge className="gradient-golden text-secondary-foreground border-0">
                    <Crown className="w-3 h-3 mr-1" />
                    {plan === 'enterprise' ? 'Escritório' : 'PRO'}
                  </Badge>
                )}
                {!isPro && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary-foreground/80 hover:text-primary-foreground text-xs h-6"
                    onClick={() => setShowUpgradeModal(true)}
                  >
                    <Crown className="w-3 h-3 mr-1" /> Upgrade PRO
                  </Button>
                )}
              </div>
              <p className="text-primary-foreground/80 text-sm">{user?.email}</p>
              {isPro && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary-foreground/70 hover:text-primary-foreground text-xs h-6 mt-1 p-0"
                  onClick={handleManageSubscription}
                  disabled={loadingPortal}
                >
                  {loadingPortal ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : null}
                  Gerenciar assinatura →
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Alertas Legislativos + Blog CTA */}
      <div className="container mx-auto px-4 py-4 space-y-4">
        <LegislativeAlerts />
        <BlogCTA variant="compact" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="historico" className="w-full">
          <TabsList className={`grid w-full mb-8 ${isLawyer ? 'grid-cols-8' : 'grid-cols-5'}`}>
            <TabsTrigger value="historico" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Histórico</span>
            </TabsTrigger>
            <TabsTrigger value="peticoes" className="flex items-center gap-2">
              <FileStack className="w-4 h-4" />
              <span className="hidden sm:inline">Petições</span>
            </TabsTrigger>
            <TabsTrigger value="salario" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span className="hidden sm:inline">Salário</span>
            </TabsTrigger>
            <TabsTrigger value="trct" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">TRCT</span>
            </TabsTrigger>
            <TabsTrigger value="documentos" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Docs</span>
            </TabsTrigger>
            {isLawyer && (
              <>
                <TabsTrigger value="casos" className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  <span className="hidden sm:inline">Casos</span>
                </TabsTrigger>
                <TabsTrigger value="ia-preditiva" className="flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  <span className="hidden sm:inline">IA</span>
                </TabsTrigger>
                <TabsTrigger value="advogado" className="flex items-center gap-2 text-secondary-foreground">
                  <Gavel className="w-4 h-4" />
                  <span className="hidden sm:inline">Ferramentas</span>
                </TabsTrigger>
              </>
            )}
          </TabsList>

          {/* Petições Tab */}
          <TabsContent value="peticoes">
            <PetitionsModule />
          </TabsContent>

          {/* Histórico Tab */}
          <TabsContent value="historico">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Lista de cálculos */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-5 h-5" />
                    Cálculos Salvos
                  </CardTitle>
                  <CardDescription>
                    Seus cálculos de rescisão anteriores
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingCalculations ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : calculations.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Nenhum cálculo salvo ainda.</p>
                      <Button 
                        variant="link" 
                        className="mt-2"
                        onClick={() => navigate('/')}
                      >
                        Fazer um cálculo
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[500px] overflow-y-auto">
                      {calculations.map((calc) => (
                        <div
                          key={calc.id}
                          className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                            selectedCalculation?.id === calc.id
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => setSelectedCalculation(calc)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {typeIcons[calc.calculation_type]}
                                <span className="font-medium">{calc.title}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Badge variant="secondary" className="text-xs">
                                  {typeLabels[calc.calculation_type] || calc.calculation_type}
                                </Badge>
                                <span>
                                  {format(new Date(calc.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                aria-label="Visualizar cálculo"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCalculation(calc);
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:text-destructive"
                                    aria-label="Excluir cálculo"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Excluir cálculo?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Esta ação não pode ser desfeita. O cálculo será permanentemente excluído.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDeleteCalculation(calc.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Excluir
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Detalhes do cálculo selecionado */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="w-5 h-5" />
                    Detalhes do Cálculo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedCalculation ? (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-lg mb-2">{selectedCalculation.title}</h3>
                        <Badge>{typeLabels[selectedCalculation.calculation_type]}</Badge>
                      </div>
                      
                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-3">Resultado:</h4>
                        <div className="space-y-2">
                          {Object.entries(selectedCalculation.result_data).map(([key, value]) => {
                            if (typeof value === 'number') {
                              return (
                                <div key={key} className="flex justify-between text-sm">
                                  <span className="text-muted-foreground capitalize">
                                    {key.replace(/_/g, ' ')}:
                                  </span>
                                  <span className="font-medium">{formatCurrency(value)}</span>
                                </div>
                              );
                            }
                            return null;
                          })}
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-3">Dados de Entrada:</h4>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          {Object.entries(selectedCalculation.input_data).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="capitalize">{key.replace(/_/g, ' ')}:</span>
                              <span>{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Selecione um cálculo para ver os detalhes</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Salário Líquido Tab */}
          <TabsContent value="salario">
            <SalarioLiquidoCalculator />
          </TabsContent>

          {/* TRCT Analyzer Tab */}
          <TabsContent value="trct">
            <TRCTAnalyzer />
          </TabsContent>

          {/* Documentos Tab */}
          <TabsContent value="documentos">
            <DocumentGenerator calculations={calculations} />
          </TabsContent>

          {isLawyer && (
            <TabsContent value="casos">
              <CaseManagement />
            </TabsContent>
          )}

          {isLawyer && (
            <TabsContent value="ia-preditiva">
              <PredictiveAnalysis />
            </TabsContent>
          )}

          {/* Advogado Tab - Only for lawyers */}
          {isLawyer && (
            <TabsContent value="advogado">
              <div className="space-y-6">
                <LawyerProfileForm />
                <LawyerTools 
                  oabNumber={userRole?.oab_number || ''} 
                  oabState={userRole?.oab_state || ''} 
                />
              </div>
            </TabsContent>
          )}

          {/* Lawyer Signup Card - For non-lawyers */}
          {!isLawyer && (
            <div className="mt-8">
              <LawyerSignupCard onUpgrade={updateToLawyer} />
            </div>
          )}
        </Tabs>
      </div>
    </div>
  );
}
