import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import {
  Briefcase, Plus, Search, Edit, Trash2, Calendar, DollarSign,
  Loader2, Filter, Clock, AlertTriangle, CheckCircle, XCircle, Gavel
} from 'lucide-react';

interface LawyerCase {
  id: string;
  client_name: string;
  case_number: string | null;
  case_type: string;
  court: string | null;
  status: string;
  priority: string;
  description: string | null;
  notes: string | null;
  value_estimated: number | null;
  value_awarded: number | null;
  filing_date: string | null;
  next_hearing_date: string | null;
  created_at: string;
  updated_at: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  em_andamento: { label: 'Em Andamento', color: 'bg-blue-500/10 text-blue-700 border-blue-200', icon: <Clock className="w-3 h-3" /> },
  audiencia_marcada: { label: 'Audiência Marcada', color: 'bg-amber-500/10 text-amber-700 border-amber-200', icon: <Calendar className="w-3 h-3" /> },
  aguardando_sentenca: { label: 'Aguardando Sentença', color: 'bg-purple-500/10 text-purple-700 border-purple-200', icon: <Gavel className="w-3 h-3" /> },
  ganho: { label: 'Ganho', color: 'bg-emerald-500/10 text-emerald-700 border-emerald-200', icon: <CheckCircle className="w-3 h-3" /> },
  perdido: { label: 'Perdido', color: 'bg-red-500/10 text-red-700 border-red-200', icon: <XCircle className="w-3 h-3" /> },
  acordo: { label: 'Acordo', color: 'bg-teal-500/10 text-teal-700 border-teal-200', icon: <CheckCircle className="w-3 h-3" /> },
  arquivado: { label: 'Arquivado', color: 'bg-gray-500/10 text-gray-700 border-gray-200', icon: <XCircle className="w-3 h-3" /> },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  baixa: { label: 'Baixa', color: 'bg-muted text-muted-foreground' },
  normal: { label: 'Normal', color: 'bg-blue-500/10 text-blue-700' },
  alta: { label: 'Alta', color: 'bg-amber-500/10 text-amber-700' },
  urgente: { label: 'Urgente', color: 'bg-red-500/10 text-red-700' },
};

const emptyForm = {
  client_name: '',
  case_number: '',
  case_type: 'trabalhista',
  court: '',
  status: 'em_andamento',
  priority: 'normal',
  description: '',
  notes: '',
  value_estimated: '',
  filing_date: '',
  next_hearing_date: '',
};

export function CaseManagement() {
  const { user } = useAuth();
  const [cases, setCases] = useState<LawyerCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<LawyerCase | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) fetchCases();
  }, [user]);

  const fetchCases = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('lawyer_cases')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar casos');
      console.error(error);
    } else {
      setCases((data as LawyerCase[]) || []);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!form.client_name.trim()) {
      toast.error('Nome do cliente é obrigatório');
      return;
    }
    setSaving(true);

    const payload = {
      user_id: user!.id,
      client_name: form.client_name,
      case_number: form.case_number || null,
      case_type: form.case_type,
      court: form.court || null,
      status: form.status,
      priority: form.priority,
      description: form.description || null,
      notes: form.notes || null,
      value_estimated: form.value_estimated ? parseFloat(form.value_estimated) : null,
      filing_date: form.filing_date || null,
      next_hearing_date: form.next_hearing_date || null,
    };

    if (editingCase) {
      const { error } = await supabase
        .from('lawyer_cases')
        .update(payload)
        .eq('id', editingCase.id);
      if (error) toast.error('Erro ao atualizar caso');
      else toast.success('Caso atualizado!');
    } else {
      const { error } = await supabase
        .from('lawyer_cases')
        .insert(payload);
      if (error) toast.error('Erro ao criar caso');
      else toast.success('Caso criado!');
    }

    setSaving(false);
    setDialogOpen(false);
    setEditingCase(null);
    setForm(emptyForm);
    fetchCases();
  };

  const handleEdit = (c: LawyerCase) => {
    setEditingCase(c);
    setForm({
      client_name: c.client_name,
      case_number: c.case_number || '',
      case_type: c.case_type,
      court: c.court || '',
      status: c.status,
      priority: c.priority,
      description: c.description || '',
      notes: c.notes || '',
      value_estimated: c.value_estimated?.toString() || '',
      filing_date: c.filing_date || '',
      next_hearing_date: c.next_hearing_date ? c.next_hearing_date.slice(0, 16) : '',
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('lawyer_cases').delete().eq('id', id);
    if (error) toast.error('Erro ao excluir caso');
    else {
      toast.success('Caso excluído');
      fetchCases();
    }
  };

  const openNew = () => {
    setEditingCase(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const filtered = cases.filter(c => {
    const matchSearch = !searchTerm || 
      c.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.case_number?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const formatCurrency = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

  const stats = {
    total: cases.length,
    emAndamento: cases.filter(c => c.status === 'em_andamento' || c.status === 'audiencia_marcada').length,
    ganhos: cases.filter(c => c.status === 'ganho' || c.status === 'acordo').length,
    valorTotal: cases.reduce((acc, c) => acc + (c.value_estimated || 0), 0),
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total de Casos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.emAndamento}</p>
            <p className="text-xs text-muted-foreground">Em Andamento</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600">{stats.ganhos}</p>
            <p className="text-xs text-muted-foreground">Ganhos/Acordos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{formatCurrency(stats.valorTotal)}</p>
            <p className="text-xs text-muted-foreground">Valor Estimado</p>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por cliente ou nº processo..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filtrar status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {Object.entries(statusConfig).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew} className="gap-2">
              <Plus className="w-4 h-4" /> Novo Caso
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCase ? 'Editar Caso' : 'Novo Caso'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Nome do Cliente *</Label>
                  <Input value={form.client_name} onChange={e => setForm({ ...form, client_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Nº do Processo</Label>
                  <Input value={form.case_number} onChange={e => setForm({ ...form, case_number: e.target.value })} placeholder="0000000-00.0000.0.00.0000" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={form.case_type} onValueChange={v => setForm({ ...form, case_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="trabalhista">Trabalhista</SelectItem>
                      <SelectItem value="previdenciario">Previdenciário</SelectItem>
                      <SelectItem value="civel">Cível</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Vara/Tribunal</Label>
                  <Input value={form.court} onChange={e => setForm({ ...form, court: e.target.value })} placeholder="Ex: 1ª Vara do Trabalho de SP" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Prioridade</Label>
                  <Select value={form.priority} onValueChange={v => setForm({ ...form, priority: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(priorityConfig).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Valor Estimado (R$)</Label>
                  <Input type="number" value={form.value_estimated} onChange={e => setForm({ ...form, value_estimated: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Data de Distribuição</Label>
                  <Input type="date" value={form.filing_date} onChange={e => setForm({ ...form, filing_date: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Próxima Audiência</Label>
                <Input type="datetime-local" value={form.next_hearing_date} onChange={e => setForm({ ...form, next_hearing_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Notas Internas</Label>
                <Textarea rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notas privadas sobre o caso..." />
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {editingCase ? 'Salvar Alterações' : 'Criar Caso'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cases List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>{cases.length === 0 ? 'Nenhum caso cadastrado. Crie seu primeiro caso!' : 'Nenhum caso encontrado para os filtros aplicados.'}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => {
            const st = statusConfig[c.status] || statusConfig.em_andamento;
            const pr = priorityConfig[c.priority] || priorityConfig.normal;
            return (
              <Card key={c.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold truncate">{c.client_name}</h3>
                        <Badge className={`text-xs ${st.color} gap-1`}>
                          {st.icon} {st.label}
                        </Badge>
                        <Badge variant="outline" className={`text-xs ${pr.color}`}>{pr.label}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                        {c.case_number && <span className="font-mono text-xs">{c.case_number}</span>}
                        {c.court && <span>{c.court}</span>}
                        {c.value_estimated && <span className="font-medium">{formatCurrency(c.value_estimated)}</span>}
                      </div>
                      {c.next_hearing_date && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-amber-600">
                          <Calendar className="w-3 h-3" />
                          Próxima audiência: {new Date(c.next_hearing_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                      {c.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(c)} aria-label="Editar caso">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" aria-label="Excluir caso">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir caso?</AlertDialogTitle>
                            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(c.id)} className="bg-destructive text-destructive-foreground">Excluir</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
