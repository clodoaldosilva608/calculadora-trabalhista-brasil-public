import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Helmet } from 'react-helmet-async';
import { Shield, CheckCircle2, XCircle, Loader2, Clock, User, FileText, ArrowLeft, ExternalLink } from 'lucide-react';
import { ethers } from 'ethers';

const POLYGON_AMOY = {
  chainId: '0x13882',
  chainName: 'Polygon Amoy Testnet',
  rpcUrls: ['https://rpc-amoy.polygon.technology/'],
  blockExplorerUrls: ['https://amoy.polygonscan.com/'],
};

interface RegistroData {
  txHash: string;
  blockNumber: number;
  from: string;
  timestamp: number | null;
  data: string;
  confirmed: boolean;
}

export default function VerificarCalculo() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [registro, setRegistro] = useState<RegistroData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    verificar();
  }, [id]);

  const verificar = async () => {
    try {
      // Try to fetch the transaction from the blockchain
      const provider = new ethers.JsonRpcProvider(POLYGON_AMOY.rpcUrls[0]);
      
      // If the ID looks like a tx hash, look it up directly
      if (id?.startsWith('0x') && id.length === 66) {
        const tx = await provider.getTransaction(id);
        if (tx) {
          const receipt = await provider.getTransactionReceipt(id);
          const block = tx.blockNumber ? await provider.getBlock(tx.blockNumber) : null;
          
          setRegistro({
            txHash: tx.hash,
            blockNumber: tx.blockNumber || 0,
            from: tx.from,
            timestamp: block?.timestamp ? Number(block.timestamp) : null,
            data: tx.data,
            confirmed: receipt?.status === 1,
          });
        } else {
          setError('Transação não encontrada na blockchain.');
        }
      } else {
        setError('ID de verificação inválido. Use o hash da transação.');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setError('Erro ao consultar a blockchain. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const explorerUrl = registro ? `${POLYGON_AMOY.blockExplorerUrls[0]}tx/${registro.txHash}` : '';

  return (
    <>
      <Helmet>
        <title>Verificar Cálculo na Blockchain | Calculadora Trabalhista</title>
        <meta name="description" content="Verifique a autenticidade de um cálculo trabalhista registrado na blockchain Polygon." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="container max-w-2xl mx-auto py-12 px-4">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8">
            <ArrowLeft className="w-4 h-4" />
            Voltar ao início
          </Link>

          <div className="text-center mb-8">
            <Shield className="w-12 h-12 text-primary mx-auto mb-3" />
            <h1 className="text-2xl font-display font-bold text-foreground">Verificação de Cálculo</h1>
            <p className="text-muted-foreground mt-2">
              Verifique se este cálculo foi registrado na blockchain Polygon.
            </p>
          </div>

          {loading && (
            <Card className="p-8">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Consultando a blockchain Polygon...</p>
              </div>
            </Card>
          )}

          {error && (
            <Card className="p-8 border-destructive/30">
              <div className="flex flex-col items-center gap-3 text-center">
                <XCircle className="w-10 h-10 text-destructive" />
                <h2 className="font-semibold text-lg">Registro Não Encontrado</h2>
                <p className="text-muted-foreground">{error}</p>
              </div>
            </Card>
          )}

          {registro && (
            <Card>
              <CardHeader className="text-center pb-3">
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                  <CardTitle className="text-lg text-primary">
                    {registro.confirmed ? 'Registro Verificado e Autêntico' : 'Transação Pendente'}
                  </CardTitle>
                </div>
                <p className="text-sm text-muted-foreground">
                  Este cálculo foi registrado de forma imutável na blockchain Polygon.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <FileText className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-muted-foreground">Hash da Transação</p>
                      <p className="font-mono text-xs break-all">{registro.txHash}</p>
                    </div>
                  </div>

                  {registro.timestamp && (
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-muted-foreground">Data do Registro</p>
                        <p className="font-medium">
                          {new Date(registro.timestamp * 1000).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div>
                      <p className="text-muted-foreground">Registrado por</p>
                      <p className="font-mono text-xs">{registro.from}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <Shield className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <Badge variant={registro.confirmed ? 'default' : 'secondary'}>
                        {registro.confirmed ? '✅ Confirmado' : '⏳ Pendente'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Button asChild variant="outline" className="w-full">
                  <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Ver no PolygonScan
                  </a>
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Este registro é público, imutável e verificável por qualquer pessoa.
                  Nenhum dado pessoal foi armazenado na blockchain.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
