import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { 
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, 
  List, ListOrdered, Save, Download, FileText, ArrowLeft, 
  Loader2, CheckCircle, History
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PetitionEditorProps {
  petitionId?: string;
  templateContent?: string;
  templateVariables?: string[];
  onBack: () => void;
  onSaved?: () => void;
}

interface Version {
  id: string;
  content: string;
  version_number: number;
  created_at: string;
}

export function PetitionEditor({ 
  petitionId, 
  templateContent, 
  templateVariables = [],
  onBack,
  onSaved 
}: PetitionEditorProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('Nova Petição');
  const [content, setContent] = useState(templateContent || '');
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);
  const [showVersions, setShowVersions] = useState(false);
  const autoSaveTimeout = useRef<NodeJS.Timeout | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Load petition if editing
  useEffect(() => {
    if (petitionId) {
      loadPetition();
      loadVersions();
    }
  }, [petitionId]);

  // Extract variables from template
  useEffect(() => {
    if (templateContent) {
      const regex = /\[([A-Z_]+)\]/g;
      const matches = templateContent.match(regex) || [];
      const uniqueVars = [...new Set(matches.map(m => m.replace(/[\[\]]/g, '')))];
      const initialVars: Record<string, string> = {};
      uniqueVars.forEach(v => {
        initialVars[v] = '';
      });
      setVariables(initialVars);
    }
  }, [templateContent]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (content && user) {
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }
      autoSaveTimeout.current = setTimeout(() => {
        handleSave(true);
      }, 30000);
    }
    return () => {
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }
    };
  }, [content, title]);

  const loadPetition = async () => {
    if (!petitionId) return;
    
    const { data, error } = await supabase
      .from('petitions')
      .select('*')
      .eq('id', petitionId)
      .single();

    if (error) {
      toast.error('Erro ao carregar petição');
      return;
    }

    if (data) {
      setTitle(data.title);
      setContent(data.content || '');
      setVariables((data.variables as Record<string, string>) || {});
    }
  };

  const loadVersions = async () => {
    if (!petitionId) return;

    const { data, error } = await supabase
      .from('petition_versions')
      .select('*')
      .eq('petition_id', petitionId)
      .order('version_number', { ascending: false });

    if (!error && data) {
      setVersions(data);
    }
  };

  const handleSave = async (isAutoSave = false) => {
    if (!user) {
      toast.error('Você precisa estar logado para salvar');
      return;
    }

    setIsSaving(true);

    try {
      const petitionData = {
        title,
        content: getProcessedContent(),
        variables,
        updated_at: new Date().toISOString()
      };

      if (petitionId) {
        // Update existing
        const { error } = await supabase
          .from('petitions')
          .update(petitionData)
          .eq('id', petitionId);

        if (error) throw error;

        // Save version
        const { data: versionData } = await supabase
          .from('petition_versions')
          .select('version_number')
          .eq('petition_id', petitionId)
          .order('version_number', { ascending: false })
          .limit(1);

        const nextVersion = (versionData?.[0]?.version_number || 0) + 1;

        await supabase.from('petition_versions').insert({
          petition_id: petitionId,
          content: getProcessedContent(),
          version_number: nextVersion
        });

      } else {
        // Create new
        const { data, error } = await supabase
          .from('petitions')
          .insert({
            user_id: user.id,
            title,
            content: getProcessedContent(),
            variables,
            status: 'draft'
          })
          .select()
          .single();

        if (error) throw error;

        // Redirect to edit mode with new ID
        if (data) {
          window.history.replaceState(null, '', `?petition=${data.id}`);
        }
      }

      setLastSaved(new Date());
      if (!isAutoSave) {
        toast.success('Petição salva com sucesso!');
        onSaved?.();
      }
      loadVersions();
    } catch (error) {
      console.error('Error saving petition:', error);
      toast.error('Erro ao salvar petição');
    } finally {
      setIsSaving(false);
    }
  };

  const getProcessedContent = useCallback(() => {
    let processed = content;
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\[${key}\\]`, 'g');
      processed = processed.replace(regex, value || `[${key}]`);
    });
    return processed;
  }, [content, variables]);

  const handleVariableChange = (key: string, value: string) => {
    setVariables(prev => ({ ...prev, [key]: value }));
  };

  const insertFormatting = (format: string) => {
    if (!editorRef.current) return;
    
    const start = editorRef.current.selectionStart;
    const end = editorRef.current.selectionEnd;
    const selectedText = content.substring(start, end);
    
    let newText = '';
    switch (format) {
      case 'bold':
        newText = `**${selectedText}**`;
        break;
      case 'italic':
        newText = `*${selectedText}*`;
        break;
      case 'underline':
        newText = `__${selectedText}__`;
        break;
      default:
        newText = selectedText;
    }
    
    const newContent = content.substring(0, start) + newText + content.substring(end);
    setContent(newContent);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const processedContent = getProcessedContent();
    const lines = doc.splitTextToSize(processedContent, 180);
    
    doc.setFont('helvetica');
    doc.setFontSize(12);
    
    let yPosition = 20;
    lines.forEach((line: string) => {
      if (yPosition > 280) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, 15, yPosition);
      yPosition += 7;
    });

    doc.save(`${title}.pdf`);
    toast.success('PDF exportado com sucesso!');
  };

  const exportToDocx = async () => {
    const processedContent = getProcessedContent();
    const paragraphs = processedContent.split('\n').map(text => 
      new Paragraph({
        children: [new TextRun(text)],
      })
    );

    const doc = new Document({
      sections: [{
        properties: {},
        children: paragraphs
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${title}.docx`);
    toast.success('DOCX exportado com sucesso!');
  };

  const restoreVersion = (version: Version) => {
    setContent(version.content);
    setShowVersions(false);
    toast.success(`Versão ${version.version_number} restaurada`);
  };

  const formatVariableName = (name: string) => {
    return name.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>
        <div className="flex items-center gap-2">
          {lastSaved && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-green-500" />
              Salvo às {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <Dialog open={showVersions} onOpenChange={setShowVersions}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <History className="h-4 w-4" />
                Versões
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Histórico de Versões</DialogTitle>
              </DialogHeader>
              <ScrollArea className="h-[300px]">
                {versions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    Nenhuma versão salva ainda
                  </p>
                ) : (
                  <div className="space-y-2">
                    {versions.map(version => (
                      <div 
                        key={version.id}
                        className="p-3 border rounded-lg hover:bg-muted cursor-pointer"
                        onClick={() => restoreVersion(version)}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium">Versão {version.version_number}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(version.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate">
                          {version.content.substring(0, 100)}...
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </DialogContent>
          </Dialog>
          <Button onClick={() => handleSave()} disabled={isSaving} className="gap-2">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Salvar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Variables Panel */}
        {Object.keys(variables).length > 0 && (
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Campos Inteligentes</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-3">
                  {Object.entries(variables).map(([key, value]) => (
                    <div key={key} className="space-y-1">
                      <Label className="text-xs">{formatVariableName(key)}</Label>
                      <Input
                        value={value}
                        onChange={(e) => handleVariableChange(key, e.target.value)}
                        placeholder={`[${key}]`}
                        className="h-8 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {/* Editor */}
        <Card className={cn(
          Object.keys(variables).length > 0 ? "lg:col-span-3" : "lg:col-span-4"
        )}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-semibold border-none p-0 h-auto focus-visible:ring-0"
                placeholder="Título da Petição"
              />
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" onClick={exportToPDF} className="gap-1">
                  <FileText className="h-4 w-4" />
                  PDF
                </Button>
                <Button variant="outline" size="sm" onClick={exportToDocx} className="gap-1">
                  <Download className="h-4 w-4" />
                  DOCX
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Toolbar */}
            <div className="flex items-center gap-1 mb-3 p-2 border rounded-lg bg-muted">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertFormatting('bold')}>
                <Bold className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertFormatting('italic')}>
                <Italic className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertFormatting('underline')}>
                <Underline className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-border mx-1" />
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <AlignLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <AlignCenter className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <AlignRight className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-border mx-1" />
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <List className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ListOrdered className="h-4 w-4" />
              </Button>
            </div>

            {/* Text Area */}
            <Textarea
              ref={editorRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[500px] font-mono text-sm resize-none"
              placeholder="Digite o conteúdo da sua petição aqui...

Use [VARIAVEL] para criar campos dinâmicos que podem ser preenchidos no painel lateral."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
