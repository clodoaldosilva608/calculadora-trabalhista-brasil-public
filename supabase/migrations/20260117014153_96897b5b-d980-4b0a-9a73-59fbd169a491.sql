-- ============================================
-- 1. TABELAS BASE
-- ============================================

-- Tabela de perfis de usuário
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de cálculos de rescisão salvos
CREATE TABLE public.severance_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Cálculo sem título',
    calculation_type TEXT NOT NULL DEFAULT 'clt', -- 'clt', 'domestico', 'rural', 'seguro'
    input_data JSONB NOT NULL,
    result_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de documentos gerados
CREATE TABLE public.generated_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    calculation_id UUID REFERENCES public.severance_calculations(id) ON DELETE CASCADE,
    document_type TEXT NOT NULL, -- 'rescisao_pdf', 'carta_demissao', 'acordo_extrajudicial'
    document_name TEXT NOT NULL,
    document_content TEXT, -- Para documentos de texto
    file_path TEXT, -- Para arquivos armazenados
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para análises de TRCT
CREATE TABLE public.trct_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    extracted_data JSONB,
    comparison_result JSONB,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'error'
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ============================================
-- 2. ÍNDICES
-- ============================================
CREATE INDEX idx_severance_calculations_user_id ON public.severance_calculations(user_id);
CREATE INDEX idx_severance_calculations_created_at ON public.severance_calculations(created_at DESC);
CREATE INDEX idx_generated_documents_user_id ON public.generated_documents(user_id);
CREATE INDEX idx_trct_analyses_user_id ON public.trct_analyses(user_id);

-- ============================================
-- 3. TRIGGER PARA ATUALIZAR updated_at
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_severance_calculations_updated_at
    BEFORE UPDATE ON public.severance_calculations
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_trct_analyses_updated_at
    BEFORE UPDATE ON public.trct_analyses
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 4. FUNÇÃO PARA CRIAR PERFIL AUTOMATICAMENTE
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, email, full_name)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data ->> 'full_name');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 5. HABILITAR RLS EM TODAS AS TABELAS
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.severance_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trct_analyses ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 6. POLÍTICAS RLS - profiles
-- ============================================
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = user_id);

-- ============================================
-- 7. POLÍTICAS RLS - severance_calculations
-- ============================================
CREATE POLICY "Users can view own calculations"
    ON public.severance_calculations FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own calculations"
    ON public.severance_calculations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own calculations"
    ON public.severance_calculations FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own calculations"
    ON public.severance_calculations FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- 8. POLÍTICAS RLS - generated_documents
-- ============================================
CREATE POLICY "Users can view own documents"
    ON public.generated_documents FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own documents"
    ON public.generated_documents FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
    ON public.generated_documents FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- 9. POLÍTICAS RLS - trct_analyses
-- ============================================
CREATE POLICY "Users can view own analyses"
    ON public.trct_analyses FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own analyses"
    ON public.trct_analyses FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own analyses"
    ON public.trct_analyses FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own analyses"
    ON public.trct_analyses FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- 10. STORAGE BUCKET PARA DOCUMENTOS TRCT
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('trct-documents', 'trct-documents', false);

-- Políticas de storage
CREATE POLICY "Users can upload own TRCT documents"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'trct-documents' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can view own TRCT documents"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'trct-documents' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete own TRCT documents"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'trct-documents' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );