import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

    if (!lovableApiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get existing blog articles from the database
    const { data: existingArticles } = await supabase
      .from('blog_articles')
      .select('slug')
      .order('published_at', { ascending: false })
      .limit(5);

    const existingSlugs = (existingArticles || []).map((a: any) => a.slug);

    const today = new Date().toISOString().split('T')[0];

    // Generate new blog content using AI
    const prompt = `Você é um especialista em Direito Trabalhista brasileiro. Gere 1 artigo NOVO e ORIGINAL sobre direitos trabalhistas no Brasil.

O artigo deve ser sobre um tema relevante e atual de 2025, como:
- Novas decisões do TST ou TRT
- Mudanças em leis trabalhistas
- Dúvidas comuns dos trabalhadores
- Cálculos trabalhistas e seus detalhes
- Direitos específicos (gestantes, PCD, aprendiz, etc.)

NÃO repita estes temas já publicados: ${existingSlugs.join(', ')}

Responda SOMENTE com um JSON válido neste formato exato (sem markdown, sem backticks):
{
  "slug": "slug-do-artigo-sem-acentos",
  "title": "Título do Artigo Completo",
  "excerpt": "Resumo de 2 linhas do artigo",
  "content": "Conteúdo completo em Markdown com ## para títulos, ### para subtítulos, listas e tabelas quando aplicável. Mínimo 800 palavras.",
  "category": "Uma das: Rescisão, Direitos, Benefícios, Legislação, FGTS, Aviso Prévio",
  "readingTime": 7,
  "tags": ["tag1", "tag2", "tag3"],
  "metaDescription": "Meta description SEO com até 160 caracteres"
}`;

    const aiResponse = await fetch('https://ai.lovable.dev/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${lovableApiKey}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 4000,
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      throw new Error(`AI API error: ${aiResponse.status} - ${errText}`);
    }

    const aiData = await aiResponse.json();
    let articleText = aiData.choices?.[0]?.message?.content || '';
    
    // Clean up any markdown code blocks
    articleText = articleText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    const article = JSON.parse(articleText);

    // Validate required fields
    if (!article.slug || !article.title || !article.content) {
      throw new Error('Generated article missing required fields');
    }

    // Insert into database
    const { error: insertError } = await supabase
      .from('blog_articles')
      .upsert({
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        content: article.content,
        category: article.category || 'Direitos',
        reading_time: article.readingTime || 7,
        tags: article.tags || [],
        meta_description: article.metaDescription || article.excerpt,
        published_at: today,
        is_active: true,
      }, { onConflict: 'slug' });

    if (insertError) {
      throw new Error(`DB insert error: ${insertError.message}`);
    }

    console.log(`[UPDATE-BLOG] Successfully generated article: ${article.title}`);

    return new Response(JSON.stringify({ 
      success: true, 
      article: { slug: article.slug, title: article.title } 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error('[UPDATE-BLOG] Error:', msg);
    return new Response(JSON.stringify({ success: false, error: msg }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
