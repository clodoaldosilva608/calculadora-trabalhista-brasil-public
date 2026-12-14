import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConsultationRequestModal } from '@/components/marketplace/ConsultationRequestModal';
import { 
  Search, Star, MapPin, Briefcase, Clock, MessageSquare, 
  Filter, Users, Shield, ArrowLeft 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface LawyerProfile {
  id: string;
  user_id: string;
  display_name: string;
  bio: string | null;
  specialties: string[];
  city: string | null;
  state: string | null;
  hourly_rate: number | null;
  fixed_rate: number | null;
  years_experience: number;
  rating: number;
  total_reviews: number;
  is_available: boolean;
}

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

export default function Marketplace() {
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [consultLawyer, setConsultLawyer] = useState<LawyerProfile | null>(null);

  useEffect(() => {
    fetchLawyers();
  }, [selectedState, selectedSpecialty]);

  const fetchLawyers = async () => {
    setLoading(true);
    let query = supabase
      .from('lawyer_profiles')
      .select('*')
      .eq('is_available', true)
      .order('rating', { ascending: false });

    if (selectedState) {
      query = query.eq('state', selectedState);
    }
    if (selectedSpecialty) {
      query = query.contains('specialties', [selectedSpecialty]);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching lawyers:', error);
    } else {
      setLawyers((data as LawyerProfile[]) || []);
    }
    setLoading(false);
  };

  const filteredLawyers = lawyers.filter(l =>
    !search || l.display_name.toLowerCase().includes(search.toLowerCase()) ||
    l.bio?.toLowerCase().includes(search.toLowerCase())
  );

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'text-secondary fill-secondary' : 'text-muted-foreground/30'}`} />
    ));
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Marketplace de Advogados Trabalhistas | Calculadora Trabalhista Brasil</title>
        <meta name="description" content="Encontre advogados trabalhistas verificados. Conecte-se com profissionais especializados em rescisão, horas extras e direitos trabalhistas." />
      </Helmet>

      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link to="/">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
            </Button>
          </Link>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <Badge className="mb-3 gradient-primary text-primary-foreground">Marketplace</Badge>
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">
              Encontre seu Advogado Trabalhista
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Conecte-se com advogados verificados e especializados em direito do trabalho. 
              Análise do seu caso em até 24 horas.
            </p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-8">
            {[
              { icon: Users, label: 'Advogados', value: `${lawyers.length}+` },
              { icon: Shield, label: 'OAB Verificada', value: '100%' },
              { icon: Clock, label: 'Resposta', value: '< 24h' },
            ].map((stat, i) => (
              <Card key={i} className="p-3 text-center">
                <stat.icon className="w-5 h-5 mx-auto mb-1 text-primary" />
                <p className="text-lg font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou especialidade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedState} onValueChange={(v) => setSelectedState(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {stateOptions.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedSpecialty} onValueChange={(v) => setSelectedSpecialty(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Especialidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {specialtyOptions.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Lawyers Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-3" />
                <div className="h-3 bg-muted rounded w-1/2 mb-4" />
                <div className="h-20 bg-muted rounded mb-3" />
                <div className="h-8 bg-muted rounded" />
              </Card>
            ))}
          </div>
        ) : filteredLawyers.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="font-semibold text-lg mb-2">Nenhum advogado encontrado</h3>
            <p className="text-muted-foreground text-sm">
              {search || selectedState || selectedSpecialty
                ? 'Tente ajustar os filtros de busca.'
                : 'Em breve teremos advogados cadastrados. Volte mais tarde!'}
            </p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLawyers.map((lawyer, idx) => (
              <motion.div
                key={lawyer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="p-5 hover:shadow-card transition-all h-full flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-display font-bold text-lg">{lawyer.display_name}</h3>
                      {lawyer.city && lawyer.state && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="w-3.5 h-3.5" />
                          {lawyer.city}, {lawyer.state}
                        </div>
                      )}
                    </div>
                    <Badge variant={lawyer.is_available ? 'default' : 'secondary'} className="text-xs">
                      {lawyer.is_available ? 'Disponível' : 'Indisponível'}
                    </Badge>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex">{renderStars(lawyer.rating)}</div>
                    <span className="text-sm font-medium">{Number(lawyer.rating).toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">({lawyer.total_reviews} avaliações)</span>
                  </div>

                  {/* Bio */}
                  {lawyer.bio && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{lawyer.bio}</p>
                  )}

                  {/* Specialties */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {lawyer.specialties?.slice(0, 3).map(s => (
                      <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                    ))}
                    {(lawyer.specialties?.length || 0) > 3 && (
                      <Badge variant="outline" className="text-xs">+{lawyer.specialties.length - 3}</Badge>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4 mt-auto">
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      {lawyer.years_experience} anos exp.
                    </div>
                    {lawyer.hourly_rate && (
                      <div>
                        R$ {Number(lawyer.hourly_rate).toFixed(0)}/hora
                      </div>
                    )}
                  </div>

                  <Button 
                    className="w-full gradient-primary" 
                    size="sm"
                    onClick={() => setConsultLawyer(lawyer)}
                  >
                    <MessageSquare className="w-4 h-4 mr-1.5" />
                    Consultar
                  </Button>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <Footer />

      {/* Consultation Request Modal */}
      {consultLawyer && (
        <ConsultationRequestModal
          open={!!consultLawyer}
          onOpenChange={(open) => !open && setConsultLawyer(null)}
          lawyer={consultLawyer}
        />
      )}
    </div>
  );
}
