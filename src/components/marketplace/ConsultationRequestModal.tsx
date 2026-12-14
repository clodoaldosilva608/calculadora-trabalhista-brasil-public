import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Send, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ConsultationRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lawyer: {
    id: string;
    display_name: string;
    fixed_rate: number | null;
    hourly_rate: number | null;
  };
}

export function ConsultationRequestModal({ open, onOpenChange, lawyer }: ConsultationRequestModalProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState('normal');
  const [budget, setBudget] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      toast.info('Faça login para solicitar consulta');
      onOpenChange(false);
      navigate('/auth');
      return;
    }

    if (!description.trim()) {
      toast.error('Descreva brevemente seu caso');
      return;
    }

    setSending(true);
    const { error } = await supabase
      .from('consultation_requests')
      .insert({
        client_id: user.id,
        lawyer_id: lawyer.id,
        description: description.trim(),
        urgency,
        budget: budget ? parseFloat(budget) : null,
      });

    if (error) {
      console.error('Consultation request error:', error);
      toast.error('Erro ao enviar solicitação', { description: error.message });
    } else {
      toast.success('Solicitação enviada!', {
        description: `${lawyer.display_name} receberá sua mensagem em breve.`,
      });
      onOpenChange(false);
      setDescription('');
      setBudget('');
      setUrgency('normal');
    }
    setSending(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Solicitar Consulta
          </DialogTitle>
          <DialogDescription>
            Envie sua solicitação para <strong>{lawyer.display_name}</strong>.
            {lawyer.fixed_rate && (
              <span className="block mt-1">
                Consulta a partir de R$ {Number(lawyer.fixed_rate).toFixed(0)}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Descreva seu caso *</Label>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Fui demitido sem justa causa após 3 anos. Preciso verificar se minha rescisão está correta..."
              rows={4}
            />
          </div>

          <div className="grid gap-4 grid-cols-2">
            <div className="space-y-2">
              <Label>Urgência</Label>
              <Select value={urgency} onValueChange={setUrgency}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                  <SelectItem value="express">Express (24h)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Orçamento (R$)</Label>
              <Input
                type="number"
                value={budget}
                onChange={e => setBudget(e.target.value)}
                placeholder="500"
              />
            </div>
          </div>

          <Button onClick={handleSubmit} disabled={sending} className="w-full gradient-primary">
            {sending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Enviando...</>
            ) : (
              <><Send className="w-4 h-4 mr-2" /> Enviar Solicitação</>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
