import { useParams, Link, Navigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { blogArticles } from '@/data/blogArticles';
import { ArrowLeft, Clock, Calendar, Share2, BookOpen } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';

export default function BlogArticle() {
  const { slug } = useParams<{ slug: string }>();
  const article = blogArticles.find((a) => a.slug === slug);

  if (!article) {
    return <Navigate to="/blog" replace />;
  }

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, text: article.excerpt, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copiado!');
      }
    } catch {
      // cancelled
    }
  };

  // Related articles (same category, excluding current)
  const related = blogArticles
    .filter((a) => a.category === article.category && a.slug !== article.slug)
    .slice(0, 3);

  // JSON-LD for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.metaDescription,
    datePublished: article.publishedAt,
    author: { '@type': 'Organization', name: 'Calculadora Trabalhista Brasil' },
    publisher: { '@type': 'Organization', name: 'Calculadora Trabalhista Brasil' },
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>{article.title} | Calculadora Trabalhista Brasil</title>
        <meta name="description" content={article.metaDescription} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-3xl mx-auto">
          {/* Back */}
          <Link to="/blog">
            <Button variant="ghost" size="sm" className="mb-6 gap-2">
              <ArrowLeft className="h-4 w-4" /> Voltar ao Blog
            </Button>
          </Link>

          {/* Article Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge variant="secondary">{article.category}</Badge>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> {article.readingTime} min de leitura
              </span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                {format(parseISO(article.publishedAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-4 leading-tight">{article.title}</h1>
            <p className="text-lg text-muted-foreground">{article.excerpt}</p>
          </header>

          {/* Content */}
          <Card>
            <CardContent className="p-6 md:p-10">
              <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-bold prose-h2:text-2xl prose-h3:text-xl prose-a:text-primary prose-strong:text-foreground">
                <ReactMarkdown>{article.content}</ReactMarkdown>
              </div>
            </CardContent>
          </Card>

          {/* Tags & Share */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
              <Share2 className="h-4 w-4" /> Compartilhar
            </Button>
          </div>

          {/* CTA */}
          <Card className="mt-10 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-display font-bold mb-2">Calcule Sua Rescisão Agora</h3>
              <p className="text-muted-foreground mb-4">
                Use nossa calculadora gratuita e descubra exatamente quanto você tem direito a receber.
              </p>
              <Link to="/">
                <Button size="lg" className="gap-2">
                  <BookOpen className="h-4 w-4" /> Ir para a Calculadora
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Related Articles */}
          {related.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-display font-bold mb-6">Artigos Relacionados</h2>
              <div className="grid gap-4 md:grid-cols-3">
                {related.map((r) => (
                  <Link key={r.slug} to={`/blog/${r.slug}`}>
                    <Card className="h-full hover:shadow-card transition-shadow group">
                      <CardContent className="p-4">
                        <Badge variant="secondary" className="text-xs mb-2">
                          {r.category}
                        </Badge>
                        <h3 className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">
                          {r.title}
                        </h3>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
