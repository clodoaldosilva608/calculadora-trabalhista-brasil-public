import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Loader2, Save, UserCircle, X, Wallet } from 'lucide-react';

const specialtyOptions = [
  'Direito Trabalhista',
  'Rescisão Contratual',
  'Horas Extras',
  'Acidentes de Trabalho',
  'Assédio Moral',
  'Perícia Contábil',
  'Direito Previdenciário',
];

const stateOptions = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

interface LawyerProfileFormProps {
  onSaved?: () => void;
}

export function LawyerProfileForm({ onSaved }: LawyerProfileFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [existingId, setExistingId] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [phone, setPhone] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [fixedRate, setFixedRate] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);

  useEffect(() => {
    if (user) loadProfile();
  }, [user]);

  const loadProfile = async () => {
    setLoading(true);
    // Use service-free approach: fetch all available profiles and find ours
    const { data, error } = await supabase
      .from('lawyer_profiles')
      .select('*')
      .eq('user_id', user!.id)
      .maybeSingle();

    if (data) {
      setExistingId(data.id);
      setDisplayName(data.display_name || '');
      setBio(data.bio || '');
      setSpecialties(data.specialties || []);
      setCity(data.city || '');
      setState(data.state || '');
      setPhone(data.phone || '');
      setHourlyRate(data.hourly_rate?.toString() || '');
      setFixedRate(data.fixed_rate?.toString() || '');
      setYearsExperience(data.years_experience?.toString() || '');
      setIsAvailable(data.is_available ?? true);
    }
    setLoading(false);
  };

  const toggleSpecialty = (s: string) => {
    setSpecialties(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error('Informe seu nome profissional');
      return;
    }
    if (!state) {
      toast.error('Selecione seu estado');
      return;
    }

    setSaving(true);
    const profileData = {
      user_id: user!.id,
      display_name: displayName.trim(),
      bio: bio.trim() || null,
      specialties,
      city: city.trim() || null,
      state,
      phone: phone.trim() || null,
      hourly_rate: hourlyRate ? parseFloat(hourlyRate) : null,
      fixed_rate: fixedRate ? parseFloat(fixedRate) : null,
      years_experience: yearsExperience ? parseInt(yearsExperience) : 0,
      is_available: isAvailable,
    };

    let error;
    if (existingId) {
      ({ error } = await supabase
        .from('lawyer_profiles')
        .update(profileData)
        .eq('id', existingId));
    } else {
      ({ error } = await supabase
        .from('lawyer_profiles')
        .insert(profileData));
    }

    if (error) {
      console.error('Save profile error:', error);
      toast.error('Erro ao salvar perfil', { description: error.message });
    } else {
      toast.success(existingId ? 'Perfil atualizado!' : 'Perfil criado com sucesso!');
      onSaved?.();
      if (!existingId) loadProfile();
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <Card className="p-8">
        <div className="flex items-center justify-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-muted-foreground">Carregando perfil...</span>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCircle className="w-5 h-5" />
          {existingId ? 'Editar Perfil no Marketplace' : 'Cadastrar no Marketplace'}
        </CardTitle>
        <CardDescription>
          Seu perfil ficará visível para trabalhadores que buscam orientação jurídica.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Nome e Estado */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nome Profissional *</Label>
            <Input
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Dr. João Silva"
            />
          </div>
          <div className="space-y-2">
            <Label>Estado *</Label>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {stateOptions.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Cidade e Telefone */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Cidade</Label>
            <Input value={city} onChange={e => setCity(e.target.value)} placeholder="São Paulo" />
          </div>
          <div className="space-y-2">
            <Label>Telefone / WhatsApp</Label>
            <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="(11) 99999-9999" />
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-2">
          <Label>Biografia Profissional</Label>
          <Textarea
            value={bio}
            onChange={e => setBio(e.target.value)}
            placeholder="Descreva sua experiência, áreas de atuação e diferenciais..."
            rows={4}
          />
        </div>

        {/* Especialidades */}
        <div className="space-y-2">
          <Label>Especialidades</Label>
          <div className="flex flex-wrap gap-2">
            {specialtyOptions.map(s => (
              <Badge
                key={s}
                variant={specialties.includes(s) ? 'default' : 'outline'}
                className="cursor-pointer transition-colors"
                onClick={() => toggleSpecialty(s)}
              >
                {specialties.includes(s) && <X className="w-3 h-3 mr-1" />}
                {s}
              </Badge>
            ))}
          </div>
        </div>

        {/* Valores e Experiência */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Valor/hora (R$)</Label>
            <Input
              type="number"
              value={hourlyRate}
              onChange={e => setHourlyRate(e.target.value)}
              placeholder="150"
            />
          </div>
          <div className="space-y-2">
            <Label>Consulta fixa (R$)</Label>
            <Input
              type="number"
              value={fixedRate}
              onChange={e => setFixedRate(e.target.value)}
              placeholder="300"
            />
          </div>
          <div className="space-y-2">
            <Label>Anos de experiência</Label>
            <Input
              type="number"
              value={yearsExperience}
              onChange={e => setYearsExperience(e.target.value)}
              placeholder="5"
            />
          </div>
        </div>

        {/* Disponibilidade */}
        <div className="flex items-center justify-between p-4 rounded-lg border">
          <div>
            <p className="font-medium">Disponível para consultas</p>
            <p className="text-sm text-muted-foreground">Seu perfil aparecerá nas buscas</p>
          </div>
          <Switch checked={isAvailable} onCheckedChange={setIsAvailable} />
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full gradient-primary">
          {saving ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Salvando...</>
          ) : (
            <><Save className="w-4 h-4 mr-2" /> {existingId ? 'Atualizar Perfil' : 'Criar Perfil'}</>
          )}
        </Button>

        {/* Stripe Connect */}
        <Button
          variant="outline"
          className="w-full"
          onClick={async () => {
            try {
              const { data, error } = await supabase.functions.invoke('stripe-connect-onboard', {
                body: { action: 'create-account' },
              });
              if (error) throw error;
              if (data?.url) window.open(data.url, '_blank');
            } catch (err: any) {
              toast.error('Erro ao configurar pagamentos', { description: err.message });
            }
          }}
        >
          <Wallet className="w-4 h-4 mr-2" />
          Configurar Recebimento (Stripe Connect)
        </Button>
      </CardContent>
    </Card>
  );
}
