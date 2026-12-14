import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { blogArticles as staticArticles, blogCategories, BlogArticle } from '@/data/blogArticles';
import { supabase } from '@/integrations/supabase/client';
import { Search, Clock, Calendar, ArrowRight, BookOpen } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Blog() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [dynamicArticles, setDynamicArticles] = useState<BlogArticle[]>([]);

  // Fetch dynamic articles from database
  useEffect(() => {
    const fetchDynamic = async () => {
      const { data } = await supabase
        .from('blog_articles')
        .select('*')
        .eq('is_active', true)
        .order('published_at', { ascending: false });

      if (data) {
        const mapped: BlogArticle[] = data.map((a: any) => ({
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt || '',
          content: a.content,
          category: a.category || 'Direitos',
          readingTime: a.reading_time || 7,
          publishedAt: a.published_at,
          tags: a.tags || [],
          metaDescription: a.meta_description || a.excerpt || '',
        }));
        setDynamicArticles(mapped);
      }
    };
    fetchDynamic();
  }, []);

  // Merge static + dynamic, deduplicate by slug, sort by date
  const allArticles = [...dynamicArticles, ...staticArticles]
    .filter((a, i, arr) => arr.findIndex(x => x.slug === a.slug) === i)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const filtered = allArticles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(search.toLowerCase()) ||
      article.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = activeCategory === 'Todos' || article.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {/* Hero */}
        <section className="text-center mb-12">
          <div className="inline-flex p-3 rounded-xl bg-primary/10 text-primary mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">
            Blog Trabalhista
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Artigos completos sobre direitos trabalhistas, legislação e cálculos.
            Conteúdo atualizado diariamente com IA para você garantir seus direitos.
          </p>
        </section>

        {/* Search + Filters */}
        <div className="max-w-3xl mx-auto mb-10 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar artigos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11"
            />
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {blogCategories.map((cat) => (
              <Button
                key={cat}
                variant={activeCategory === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveCategory(cat)}
                className="text-xs"
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {filtered.map((article) => (
            <Link key={article.slug} to={`/blog/${article.slug}`}>
              <Card className="h-full hover:shadow-elevated transition-all duration-300 hover:-translate-y-1 group">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {article.category}
                    </Badge>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {article.readingTime} min
                    </span>
                  </div>
                  <h2 className="text-lg font-display font-bold leading-tight group-hover:text-primary transition-colors">
                    {article.title}
                  </h2>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{article.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {format(parseISO(article.publishedAt), "dd 'de' MMM, yyyy", { locale: ptBR })}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-primary group-hover:gap-2 transition-all">
                      Ler mais <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum artigo encontrado para "{search}"</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}