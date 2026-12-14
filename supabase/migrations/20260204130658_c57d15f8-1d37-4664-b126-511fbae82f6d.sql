-- Create petitions table for the petition generator module
CREATE TABLE public.petitions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT DEFAULT '',
  template_id TEXT,
  petition_type TEXT DEFAULT 'custom',
  variables JSONB DEFAULT '{}',
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create petition versions table for version history
CREATE TABLE public.petition_versions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  petition_id UUID NOT NULL REFERENCES public.petitions(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create petition templates table
CREATE TABLE public.petition_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  variables JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.petitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.petition_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.petition_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for petitions
CREATE POLICY "Users can view their own petitions" 
ON public.petitions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own petitions" 
ON public.petitions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own petitions" 
ON public.petitions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own petitions" 
ON public.petitions 
FOR DELETE 
USING (auth.uid() = user_id);

-- RLS Policies for petition versions
CREATE POLICY "Users can view versions of their petitions" 
ON public.petition_versions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.petitions 
  WHERE petitions.id = petition_versions.petition_id 
  AND petitions.user_id = auth.uid()
));

CREATE POLICY "Users can create versions of their petitions" 
ON public.petition_versions 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.petitions 
  WHERE petitions.id = petition_versions.petition_id 
  AND petitions.user_id = auth.uid()
));

-- RLS Policies for templates (public read)
CREATE POLICY "Anyone can view active templates" 
ON public.petition_templates 
FOR SELECT 
USING (is_active = true);

-- Trigger for auto-updating updated_at on petitions
CREATE TRIGGER update_petitions_updated_at
BEFORE UPDATE ON public.petitions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default petition templates
INSERT INTO public.petition_templates (name, description, content, category, variables) VALUES
('Reclamação Trabalhista - Vínculo Empregatício', 'Modelo para reclamação trabalhista visando reconhecimento de vínculo empregatício', E'EXCELENTÍSSIMO(A) SENHOR(A) DOUTOR(A) JUIZ(A) DA [VARA_TRABALHO]ª VARA DO TRABALHO DE [CIDADE]\n\n[NOME_RECLAMANTE], [NACIONALIDADE], [ESTADO_CIVIL], [PROFISSAO], portador(a) do RG nº [RG] e inscrito(a) no CPF sob o nº [CPF], residente e domiciliado(a) na [ENDERECO_COMPLETO], vem, respeitosamente, à presença de Vossa Excelência, propor a presente\n\nRECLAMAÇÃO TRABALHISTA\n\nem face de [NOME_RECLAMADA], pessoa jurídica de direito privado, inscrita no CNPJ sob o nº [CNPJ], com sede na [ENDERECO_EMPRESA], pelos fatos e fundamentos a seguir expostos:\n\nI - DOS FATOS\n\n[DESCRICAO_FATOS]\n\nII - DO DIREITO\n\n[FUNDAMENTACAO_JURIDICA]\n\nIII - DOS PEDIDOS\n\nAnte o exposto, requer:\n\na) A procedência total dos pedidos;\nb) [PEDIDOS_ESPECIFICOS];\nc) A condenação da Reclamada ao pagamento das custas processuais e honorários advocatícios.\n\nDá-se à causa o valor de R$ [VALOR_CAUSA].\n\nTermos em que,\nPede deferimento.\n\n[CIDADE], [DATA]\n\n_____________________________\n[NOME_ADVOGADO]\nOAB/[UF] nº [OAB]', 'trabalhista', '["VARA_TRABALHO", "CIDADE", "NOME_RECLAMANTE", "NACIONALIDADE", "ESTADO_CIVIL", "PROFISSAO", "RG", "CPF", "ENDERECO_COMPLETO", "NOME_RECLAMADA", "CNPJ", "ENDERECO_EMPRESA", "DESCRICAO_FATOS", "FUNDAMENTACAO_JURIDICA", "PEDIDOS_ESPECIFICOS", "VALOR_CAUSA", "DATA", "NOME_ADVOGADO", "UF", "OAB"]'),

('Recurso Ordinário Trabalhista', 'Modelo de recurso ordinário para segunda instância trabalhista', E'EXCELENTÍSSIMO(A) SENHOR(A) DOUTOR(A) JUIZ(A) DA [VARA_TRABALHO]ª VARA DO TRABALHO DE [CIDADE]\n\nProcesso nº: [NUMERO_PROCESSO]\n\n[NOME_RECORRENTE], já qualificado(a) nos autos da Reclamação Trabalhista que move em face de [NOME_RECORRIDA], igualmente qualificada, não se conformando com a r. sentença de fls., vem, respeitosamente, interpor o presente\n\nRECURSO ORDINÁRIO\n\npara o Egrégio Tribunal Regional do Trabalho da [NUMERO_REGIAO]ª Região, com fundamento no artigo 895 da CLT, requerendo seja o presente recurso recebido e processado, remetendo-se os autos ao Tribunal ad quem.\n\nI - DA TEMPESTIVIDADE\n\nO presente recurso é tempestivo, posto que interposto dentro do prazo legal de 8 (oito) dias, conforme artigo 895 da CLT.\n\nII - DAS RAZÕES DO RECURSO\n\n[RAZOES_RECURSO]\n\nIII - DO PEDIDO\n\nAnte o exposto, requer seja dado provimento ao presente recurso, reformando-se a r. sentença recorrida.\n\n[CIDADE], [DATA]\n\n_____________________________\n[NOME_ADVOGADO]\nOAB/[UF] nº [OAB]', 'recursal', '["VARA_TRABALHO", "CIDADE", "NUMERO_PROCESSO", "NOME_RECORRENTE", "NOME_RECORRIDA", "NUMERO_REGIAO", "RAZOES_RECURSO", "DATA", "NOME_ADVOGADO", "UF", "OAB"]'),

('Contestação Trabalhista', 'Modelo de contestação para reclamada em processo trabalhista', E'EXCELENTÍSSIMO(A) SENHOR(A) DOUTOR(A) JUIZ(A) DA [VARA_TRABALHO]ª VARA DO TRABALHO DE [CIDADE]\n\nProcesso nº: [NUMERO_PROCESSO]\n\n[NOME_RECLAMADA], pessoa jurídica de direito privado, inscrita no CNPJ sob o nº [CNPJ], com sede na [ENDERECO_EMPRESA], por seu advogado que esta subscreve, vem, respeitosamente, à presença de Vossa Excelência, apresentar\n\nCONTESTAÇÃO\n\nà Reclamação Trabalhista movida por [NOME_RECLAMANTE], pelos fatos e fundamentos a seguir expostos:\n\nI - DOS FATOS\n\n[DESCRICAO_FATOS]\n\nII - DO DIREITO\n\n[FUNDAMENTACAO_JURIDICA]\n\nIII - DOS PEDIDOS\n\nAnte o exposto, requer:\n\na) A improcedência total dos pedidos da inicial;\nb) A condenação do Reclamante em custas e honorários advocatícios.\n\nProtesta provar o alegado por todos os meios de prova em direito admitidos.\n\n[CIDADE], [DATA]\n\n_____________________________\n[NOME_ADVOGADO]\nOAB/[UF] nº [OAB]', 'trabalhista', '["VARA_TRABALHO", "CIDADE", "NUMERO_PROCESSO", "NOME_RECLAMADA", "CNPJ", "ENDERECO_EMPRESA", "NOME_RECLAMANTE", "DESCRICAO_FATOS", "FUNDAMENTACAO_JURIDICA", "DATA", "NOME_ADVOGADO", "UF", "OAB"]'),

('Notificação Extrajudicial Trabalhista', 'Modelo de notificação extrajudicial para questões trabalhistas', E'NOTIFICAÇÃO EXTRAJUDICIAL\n\nÀ\n[NOME_NOTIFICADO]\n[ENDERECO_NOTIFICADO]\n\nRef.: NOTIFICAÇÃO PARA [ASSUNTO]\n\n[NOME_NOTIFICANTE], [NACIONALIDADE], [ESTADO_CIVIL], [PROFISSAO], portador(a) do RG nº [RG] e inscrito(a) no CPF sob o nº [CPF], residente e domiciliado(a) na [ENDERECO_NOTIFICANTE], vem, por meio desta, NOTIFICAR Vossa Senhoria acerca dos seguintes fatos:\n\nI - DOS FATOS\n\n[DESCRICAO_FATOS]\n\nII - DA FUNDAMENTAÇÃO LEGAL\n\n[FUNDAMENTACAO_LEGAL]\n\nIII - DO REQUERIMENTO\n\nDiante do exposto, NOTIFICA-SE Vossa Senhoria para que, no prazo de [PRAZO] dias úteis:\n\n[REQUERIMENTOS]\n\nCaso não sejam atendidas as solicitações acima, serão tomadas as medidas judiciais cabíveis para resguardar os direitos do(a) Notificante.\n\nFica Vossa Senhoria devidamente NOTIFICADO(A).\n\n[CIDADE], [DATA]\n\n_____________________________\n[NOME_NOTIFICANTE]', 'extrajudicial', '["NOME_NOTIFICADO", "ENDERECO_NOTIFICADO", "ASSUNTO", "NOME_NOTIFICANTE", "NACIONALIDADE", "ESTADO_CIVIL", "PROFISSAO", "RG", "CPF", "ENDERECO_NOTIFICANTE", "DESCRICAO_FATOS", "FUNDAMENTACAO_LEGAL", "PRAZO", "REQUERIMENTOS", "CIDADE", "DATA"]'),

('Acordo Extrajudicial Trabalhista', 'Modelo de acordo extrajudicial para homologação na Justiça do Trabalho', E'EXCELENTÍSSIMO(A) SENHOR(A) DOUTOR(A) JUIZ(A) DA [VARA_TRABALHO]ª VARA DO TRABALHO DE [CIDADE]\n\n[NOME_EMPREGADO], [NACIONALIDADE], [ESTADO_CIVIL], [PROFISSAO], portador(a) do RG nº [RG] e inscrito(a) no CPF sob o nº [CPF], residente e domiciliado(a) na [ENDERECO_EMPREGADO], e\n\n[NOME_EMPREGADOR], pessoa jurídica de direito privado, inscrita no CNPJ sob o nº [CNPJ], com sede na [ENDERECO_EMPRESA], representada por seu(sua) representante legal,\n\nvêm, respeitosamente, à presença de Vossa Excelência, requerer a HOMOLOGAÇÃO DE ACORDO EXTRAJUDICIAL, nos termos dos artigos 855-B a 855-E da CLT, mediante as seguintes cláusulas:\n\nCLÁUSULA PRIMEIRA - DO OBJETO\n\nO presente acordo tem por objeto a quitação das verbas trabalhistas decorrentes do contrato de trabalho havido entre as partes.\n\nCLÁUSULA SEGUNDA - DO VALOR\n\nO EMPREGADOR pagará ao EMPREGADO a importância de R$ [VALOR_ACORDO] ([VALOR_EXTENSO]), a título de [DESCRICAO_VERBAS].\n\nCLÁUSULA TERCEIRA - DA FORMA DE PAGAMENTO\n\n[FORMA_PAGAMENTO]\n\nCLÁUSULA QUARTA - DA QUITAÇÃO\n\nCom o cumprimento integral do presente acordo, as partes darão mútua e recíproca quitação, nada mais tendo a reclamar uma da outra.\n\n[CIDADE], [DATA]\n\n_____________________________\n[NOME_EMPREGADO]\n\n_____________________________\n[NOME_EMPREGADOR]\n\n_____________________________\n[NOME_ADVOGADO_EMPREGADO]\nOAB/[UF] nº [OAB_EMPREGADO]\n\n_____________________________\n[NOME_ADVOGADO_EMPREGADOR]\nOAB/[UF] nº [OAB_EMPREGADOR]', 'acordo', '["VARA_TRABALHO", "CIDADE", "NOME_EMPREGADO", "NACIONALIDADE", "ESTADO_CIVIL", "PROFISSAO", "RG", "CPF", "ENDERECO_EMPREGADO", "NOME_EMPREGADOR", "CNPJ", "ENDERECO_EMPRESA", "VALOR_ACORDO", "VALOR_EXTENSO", "DESCRICAO_VERBAS", "FORMA_PAGAMENTO", "DATA", "NOME_ADVOGADO_EMPREGADO", "OAB_EMPREGADO", "NOME_ADVOGADO_EMPREGADOR", "OAB_EMPREGADOR", "UF"]');