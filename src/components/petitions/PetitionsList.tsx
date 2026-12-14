import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, Search, FileText, Trash2, Edit, Eye, 
  Filter, ChevronLeft, ChevronRight, Loader2, 
  FileStack, Clock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Petition {
  id: string;
  title: string;
  petition_type: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  category: string;
  variables: string[];
}

interface PetitionsListProps {
  onEdit: (petitionId: string) => void;
  onNewFromTemplate: (template: Template) => void;
  onNewBlank: () => void;
}

export function PetitionsList({ onEdit, onNewFromTemplate, onNewBlank }: PetitionsListProps) {
  const { user } = useAuth();
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showTemplates, setShowTemplates] = useState(false);
  const itemsPerPage = 10;

  useEffect(() => {
    if (user) {
      loadPetitions();
      loadTemplates();
    }
  }, [user]);

  const loadPetitions = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('petitions')
      .select('*')
      .eq('user_id', user?.id)
      .order('updated_at', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar petições');
    } else {
      setPetitions(data || []);
    }
    setIsLoading(false);
  };

  const loadTemplates = async () => {
    const { data, error } = await supabase
      .from('petition_templates')
      .select('*')
      .eq('is_active', true);

    if (!error && data) {
      setTemplates(data.map(t => ({
        ...t,
        variables: Array.isArray(t.variables) ? t.variables : JSON.parse(t.variables as string || '[]')
      })));
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('petitions')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Erro ao excluir petição');
    } else {
      toast.success('Petição excluída com sucesso');
      loadPetitions();
    }
  };

  const filteredPetitions = petitions.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || p.petition_type === filterType;
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalPages = Math.ceil(filteredPetitions.length / itemsPerPage);
  const paginatedPetitions = filteredPetitions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">Rascunho</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-success/10 text-success border-success/30">Finalizado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      trabalhista: 'bg-primary/10 text-primary border-primary/30',
      recursal: 'bg-secondary/10 text-secondary border-secondary/30',
      extrajudicial: 'bg-warning/10 text-warning border-warning/30',
      acordo: 'bg-success/10 text-success border-success/30',
    };
    return (
      <Badge variant="outline" className={colors[category] || ''}>
        {category.charAt(0).toUpperCase() + category.slice(1)}
      </Badge>
    );
  };

  if (showTemplates) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Escolher Modelo</h2>
            <p className="text-muted-foreground">Selecione um modelo para iniciar sua petição</p>
          </div>
          <Button variant="outline" onClick={() => setShowTemplates(false)}>
            Voltar
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map(template => (
            <Card 
              key={template.id} 
              className="hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => onNewFromTemplate(template)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <FileStack className="h-8 w-8 text-primary" />
                  {getCategoryBadge(template.category)}
                </div>
                <CardTitle className="text-lg mt-2">{template.name}</CardTitle>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  {template.variables.length} campos dinâmicos
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Minhas Petições</h2>
          <p className="text-muted-foreground">Gerencie e crie seus documentos jurídicos</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowTemplates(true)} className="gap-2">
            <FileStack className="h-4 w-4" />
            Usar Modelo
          </Button>
          <Button variant="outline" onClick={onNewBlank} className="gap-2">
            <Plus className="h-4 w-4" />
            Documento em Branco
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar petições..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="trabalhista">Trabalhista</SelectItem>
                <SelectItem value="recursal">Recursal</SelectItem>
                <SelectItem value="extrajudicial">Extrajudicial</SelectItem>
                <SelectItem value="acordo">Acordo</SelectItem>
                <SelectItem value="custom">Personalizado</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="draft">Rascunho</SelectItem>
                <SelectItem value="completed">Finalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : paginatedPetitions.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">Nenhuma petição encontrada</h3>
              <p className="text-muted-foreground mb-4">
                Comece criando sua primeira petição
              </p>
              <Button onClick={() => setShowTemplates(true)}>
                Criar Petição
              </Button>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Última Atualização</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedPetitions.map(petition => (
                    <TableRow key={petition.id}>
                      <TableCell className="font-medium">{petition.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {petition.petition_type === 'custom' ? 'Personalizado' : petition.petition_type}
                        </Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(petition.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span className="text-sm">
                            {new Date(petition.updated_at).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(petition.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Excluir Petição</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir "{petition.title}"? 
                                  Esta ação não pode ser desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(petition.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t">
                  <p className="text-sm text-muted-foreground">
                    Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredPetitions.length)} de {filteredPetitions.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm">
                      Página {currentPage} de {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
