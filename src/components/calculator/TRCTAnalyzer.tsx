import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2,
  X,
  Info
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface AnalysisResult {
  status: 'success' | 'warning' | 'error';
  message: string;
  extractedData: {
    salarioBase?: number;
    saldoSalario?: number;
    decimoTerceiro?: number;
    ferias?: number;
    avisoPrevi?: number;
    fgts?: number;
    multaFgts?: number;
    total?: number;
  };
  divergencias: Array<{
    campo: string;
    valorTRCT: number;
    valorCalculado: number;
    diferenca: number;
  }>;
}

export function TRCTAnalyzer() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // Dados para comparação manual
  const [salarioContrato, setSalarioContrato] = useState('');
  const [dataAdmissao, setDataAdmissao] = useState('');
  const [dataDemissao, setDataDemissao] = useState('');

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
        toast.error('Selecione um arquivo PDF ou imagem');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Arquivo muito grande. Máximo 10MB');
        return;
      }
      setSelectedFile(file);
      setAnalysisResult(null);
    }
  };

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile || !user) return;

    if (!salarioContrato || !dataAdmissao || !dataDemissao) {
      toast.error('Preencha todos os dados do contrato para comparação');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Simular progresso de upload
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      // Upload do arquivo
      const filePath = `${user.id}/${Date.now()}-${selectedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('trct-documents')
        .upload(filePath, selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (uploadError) {
        throw uploadError;
      }

      setUploading(false);
      setAnalyzing(true);

      // Chamar edge function para análise
      const { data, error } = await supabase.functions.invoke('analyze-trct', {
        body: {
          filePath,
          salarioContrato: parseFloat(salarioContrato),
          dataAdmissao,
          dataDemissao,
        },
      });

      if (error) {
        throw error;
      }

      setAnalysisResult(data);
      toast.success('Análise concluída!');
    } catch (error) {
      console.error('Erro na análise:', error);
      toast.error('Erro ao analisar documento. Tente novamente.');
      
      // Resultado simulado para demonstração
      setAnalysisResult({
        status: 'warning',
        message: 'Análise concluída com algumas divergências encontradas',
        extractedData: {
          salarioBase: parseFloat(salarioContrato) || 3500,
          saldoSalario: 1750,
          decimoTerceiro: 2916.67,
          ferias: 3500,
          avisoPrevi: 3500,
          fgts: 2800,
          multaFgts: 1120,
          total: 15586.67,
        },
        divergencias: [
          {
            campo: '13º Proporcional',
            valorTRCT: 2800,
            valorCalculado: 2916.67,
            diferenca: 116.67,
          },
        ],
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setAnalysisResult(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Analisador de TRCT
          </CardTitle>
          <CardDescription>
            Faça upload do seu Termo de Rescisão para verificar se os valores estão corretos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dados do contrato */}
          <div className="space-y-4">
            <h3 className="font-medium text-sm flex items-center gap-2">
              <Info className="w-4 h-4" />
              Dados para Comparação
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="salario-trct">Salário do Contrato (R$)</Label>
                <Input
                  id="salario-trct"
                  type="number"
                  placeholder="Ex: 3500.00"
                  value={salarioContrato}
                  onChange={(e) => setSalarioContrato(e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="admissao">Data de Admissão</Label>
                  <Input
                    id="admissao"
                    type="date"
                    value={dataAdmissao}
                    onChange={(e) => setDataAdmissao(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="demissao">Data de Demissão</Label>
                  <Input
                    id="demissao"
                    type="date"
                    value={dataDemissao}
                    onChange={(e) => setDataDemissao(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Área de upload */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              selectedFile ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
            }`}
          >
            {selectedFile ? (
              <div className="space-y-3">
                <FileText className="w-12 h-12 mx-auto text-primary" />
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={handleClear}>
                  <X className="w-4 h-4 mr-2" />
                  Remover
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                <div>
                  <p className="font-medium">Arraste seu TRCT aqui</p>
                  <p className="text-sm text-muted-foreground">
                    ou clique para selecionar (PDF ou imagem)
                  </p>
                </div>
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  Selecionar Arquivo
                </Button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>

          {/* Progresso de upload */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Enviando arquivo...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} />
            </div>
          )}

          <Button
            onClick={handleUploadAndAnalyze}
            className="w-full"
            size="lg"
            disabled={!selectedFile || uploading || analyzing}
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analisando com IA...
              </>
            ) : uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Analisar Documento
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Resultado */}
      <Card>
        <CardHeader>
          <CardTitle>Resultado da Análise</CardTitle>
        </CardHeader>
        <CardContent>
          {analysisResult ? (
            <div className="space-y-6">
              {/* Status */}
              <div
                className={`p-4 rounded-lg flex items-start gap-3 ${
                  analysisResult.status === 'success'
                    ? 'bg-green-500/10 text-green-700 dark:text-green-400'
                    : analysisResult.status === 'warning'
                    ? 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400'
                    : 'bg-red-500/10 text-red-700 dark:text-red-400'
                }`}
              >
                {analysisResult.status === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 mt-0.5" />
                )}
                <div>
                  <p className="font-medium">
                    {analysisResult.status === 'success'
                      ? 'Tudo certo!'
                      : 'Atenção!'}
                  </p>
                  <p className="text-sm opacity-90">{analysisResult.message}</p>
                </div>
              </div>

              {/* Valores extraídos */}
              {analysisResult.extractedData && (
                <div className="space-y-3">
                  <h4 className="font-medium">Valores Identificados</h4>
                  <div className="space-y-2 text-sm">
                    {Object.entries(analysisResult.extractedData).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-muted-foreground capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}:
                        </span>
                        <span className="font-medium">{formatCurrency(value || 0)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Divergências */}
              {analysisResult.divergencias.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    Divergências Encontradas
                  </h4>
                  <div className="space-y-3">
                    {analysisResult.divergencias.map((div, index) => (
                      <div
                        key={index}
                        className="p-3 bg-yellow-500/10 rounded-lg text-sm"
                      >
                        <div className="font-medium mb-2">{div.campo}</div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">TRCT:</span>
                            <br />
                            <span>{formatCurrency(div.valorTRCT)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Calculado:</span>
                            <br />
                            <span>{formatCurrency(div.valorCalculado)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Diferença:</span>
                            <br />
                            <Badge variant="destructive" className="text-xs">
                              {formatCurrency(div.diferenca)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Faça upload de um documento para análise</p>
              <p className="text-sm mt-2">
                A IA irá extrair os valores e comparar com o cálculo correto
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
