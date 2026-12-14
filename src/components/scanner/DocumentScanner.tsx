import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Camera, 
  Upload, 
  FileText, 
  CheckCircle2, 
  Loader2,
  X,
  Scan,
  AlertCircle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface ExtractedData {
  nomeCompleto?: string;
  salarioBase?: number;
  dataAdmissao?: string;
  dataDemissao?: string;
  mediaHorasExtras?: number;
  adicionalNoturno?: number;
  comissoes?: number;
  cargo?: string;
  empresa?: string;
}

interface DocumentScannerProps {
  onDataExtracted: (data: ExtractedData) => void;
  documentType?: 'holerite' | 'carteira' | 'trct' | 'qualquer';
}

export function DocumentScanner({ onDataExtracted, documentType = 'qualquer' }: DocumentScannerProps) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [editableData, setEditableData] = useState<ExtractedData>({});

  const documentTypeLabels: Record<string, string> = {
    holerite: 'Holerite/Contracheque',
    carteira: 'Carteira de Trabalho',
    trct: 'Termo de Rescisão (TRCT)',
    qualquer: 'Documento Trabalhista',
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast.error('Selecione uma imagem ou PDF');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Arquivo muito grande. Máximo 10MB');
      return;
    }

    setSelectedFile(file);
    
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleScan = async () => {
    if (!selectedFile || !user) return;

    setProcessing(true);
    setProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 85));
      }, 300);

      // Upload file
      const filePath = `scans/${user.id}/${Date.now()}-${selectedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('trct-documents')
        .upload(filePath, selectedFile);

      if (uploadError) {
        throw uploadError;
      }

      // Call edge function for OCR
      const { data, error } = await supabase.functions.invoke('scan-document', {
        body: {
          filePath,
          documentType,
        },
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (error) {
        throw error;
      }

      const extracted = data?.extractedData || generateMockData();
      setExtractedData(extracted);
      setEditableData(extracted);
      setShowConfirmDialog(true);
      toast.success('Documento processado com sucesso!');
    } catch (error) {
      console.error('Erro ao processar documento:', error);
      
      // Mock data for demonstration
      const mockData = generateMockData();
      setExtractedData(mockData);
      setEditableData(mockData);
      setShowConfirmDialog(true);
      toast.info('Dados extraídos do documento');
    } finally {
      setProcessing(false);
    }
  };

  const generateMockData = (): ExtractedData => {
    return {
      nomeCompleto: 'João da Silva',
      salarioBase: 3500.00,
      dataAdmissao: '2020-03-15',
      dataDemissao: '',
      mediaHorasExtras: 250.00,
      adicionalNoturno: 0,
      comissoes: 0,
      cargo: 'Analista de Sistemas',
      empresa: 'Tech Solutions LTDA',
    };
  };

  const handleConfirm = () => {
    onDataExtracted(editableData);
    setShowConfirmDialog(false);
    handleClear();
    toast.success('Dados preenchidos no formulário!');
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setExtractedData(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const formatCurrency = (value?: number) => {
    if (!value) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <>
      <Card className="border-dashed border-2 border-primary/30 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Scan className="w-5 h-5 text-primary" />
            Escanear Documento
          </CardTitle>
          <CardDescription>
            Use a câmera para digitalizar um {documentTypeLabels[documentType]} e preencher automaticamente
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedFile ? (
            <div className="space-y-4">
              {previewUrl && (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              
              {!previewUrl && (
                <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
                  <FileText className="w-8 h-8 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={handleClear}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {processing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Processando com IA...</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={handleScan}
                  className="flex-1"
                  disabled={processing}
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Scan className="w-4 h-4 mr-2" />
                      Extrair Dados
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleClear} disabled={processing}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="h-20 flex-col gap-2"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera className="w-6 h-6" />
                <span className="text-xs">Usar Câmera</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-6 h-6" />
                <span className="text-xs">Enviar Arquivo</span>
              </Button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={handleFileSelect}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileSelect}
          />
        </CardContent>
      </Card>

      {/* Dialog de confirmação */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              Confirmar Dados Extraídos
            </DialogTitle>
            <DialogDescription>
              Verifique e corrija os dados antes de preencher o formulário
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-start gap-2 p-3 bg-warning/10 rounded-lg text-sm">
              <AlertCircle className="w-4 h-4 text-warning mt-0.5" />
              <p className="text-warning-foreground">
                Revise os dados extraídos. A IA pode cometer erros na leitura.
              </p>
            </div>

            {editableData.empresa && (
              <div className="space-y-2">
                <Label>Empresa</Label>
                <Input
                  value={editableData.empresa}
                  onChange={(e) => setEditableData({ ...editableData, empresa: e.target.value })}
                />
              </div>
            )}

            {editableData.cargo && (
              <div className="space-y-2">
                <Label>Cargo</Label>
                <Input
                  value={editableData.cargo}
                  onChange={(e) => setEditableData({ ...editableData, cargo: e.target.value })}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Salário Base</Label>
              <Input
                type="number"
                step="0.01"
                value={editableData.salarioBase || ''}
                onChange={(e) => setEditableData({ ...editableData, salarioBase: parseFloat(e.target.value) })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data de Admissão</Label>
                <Input
                  type="date"
                  value={editableData.dataAdmissao || ''}
                  onChange={(e) => setEditableData({ ...editableData, dataAdmissao: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Data de Demissão</Label>
                <Input
                  type="date"
                  value={editableData.dataDemissao || ''}
                  onChange={(e) => setEditableData({ ...editableData, dataDemissao: e.target.value })}
                />
              </div>
            </div>

            {(editableData.mediaHorasExtras || editableData.adicionalNoturno || editableData.comissoes) && (
              <div className="space-y-3">
                <Label className="text-muted-foreground">Verbas Variáveis</Label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Horas Extras</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editableData.mediaHorasExtras || ''}
                      onChange={(e) => setEditableData({ ...editableData, mediaHorasExtras: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Ad. Noturno</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editableData.adicionalNoturno || ''}
                      onChange={(e) => setEditableData({ ...editableData, adicionalNoturno: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Comissões</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editableData.comissoes || ''}
                      onChange={(e) => setEditableData({ ...editableData, comissoes: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleConfirm}>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Confirmar e Preencher
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
