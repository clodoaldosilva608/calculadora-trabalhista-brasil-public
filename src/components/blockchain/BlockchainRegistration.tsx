import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Link2, CheckCircle2, Wallet, ExternalLink, QrCode } from 'lucide-react';
import { ResultadoCalculo, TipoRescisao } from '@/types/rescisao';
import { QRCodeSVG } from 'qrcode.react';
import { usePremium } from '@/hooks/usePremium';

// Polygon Amoy Testnet config
const POLYGON_AMOY = {
  chainId: '0x13882',
  chainName: 'Polygon Amoy Testnet',
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  rpcUrls: ['https://rpc-amoy.polygon.technology/'],
  blockExplorerUrls: ['https://amoy.polygonscan.com/'],
};

// Simple contract ABI for registering calculation hashes
const CONTRACT_ABI = [
  'function registerCalculation(bytes32 hash, string memory metadata) public',
  'function getCalculation(bytes32 hash) public view returns (address registrant, uint256 timestamp, string memory metadata)',
  'event CalculationRegistered(bytes32 indexed hash, address indexed registrant, uint256 timestamp)',
];

interface BlockchainRegistrationProps {
  resultado: ResultadoCalculo;
  tipoRescisao: TipoRescisao;
}

export function BlockchainRegistration({ resultado, tipoRescisao }: BlockchainRegistrationProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const { features, setShowUpgradeModal } = usePremium();

  const generateCalculationHash = (): string => {
    const data = JSON.stringify({
      valorLiquido: resultado.valorLiquido,
      totalVerbas: resultado.totalVerbas,
      totalDeducoes: resultado.totalDeducoes,
      tipoRescisao,
      timestamp: Date.now(),
    });
    // Simple hash using btoa
    const encoded = btoa(unescape(encodeURIComponent(data)));
    return '0x' + Array.from(encoded).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('').slice(0, 64);
  };

  const connectWallet = async () => {
    if (!(window as any).ethereum) {
      toast.error('MetaMask não encontrado', {
        description: 'Instale a extensão MetaMask para usar esta funcionalidade.',
      });
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
      
      // Switch to Polygon Amoy
      try {
        await (window as any).ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: POLYGON_AMOY.chainId }],
        });
      } catch (switchError: any) {
        if (switchError.code === 4902) {
          await (window as any).ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [POLYGON_AMOY],
          });
        }
      }

      setWalletAddress(accounts[0]);
      toast.success('Carteira conectada!', { description: `${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}` });
    } catch (err: any) {
      toast.error('Erro ao conectar carteira', { description: err.message });
    } finally {
      setIsConnecting(false);
    }
  };

  const registerOnBlockchain = async () => {
    if (!walletAddress) return;

    setIsRegistering(true);
    try {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();

      const hash = generateCalculationHash();
      const metadata = JSON.stringify({
        tipo: tipoRescisao,
        valorLiquido: resultado.valorLiquido,
        data: new Date().toISOString(),
      });

      // For demo: send a simple transaction with data encoded
      const tx = await signer.sendTransaction({
        to: walletAddress,
        value: 0n,
        data: ethers.hexlify(ethers.toUtf8Bytes(`CALC:${hash}:${metadata}`)),
      });

      setTxHash(tx.hash);
      toast.success('Cálculo registrado na blockchain!', {
        description: `TX: ${tx.hash.slice(0, 10)}...`,
      });
    } catch (err: any) {
      console.error('Blockchain error:', err);
      toast.error('Erro ao registrar', { description: err.message || 'Transação rejeitada' });
    } finally {
      setIsRegistering(false);
    }
  };

  const qrData = txHash
    ? `${window.location.origin}/verificar/${txHash}`
    : null;

  if (!features.detailedReport) {
    return (
      <Card className="p-4 border-dashed cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setShowUpgradeModal(true)}>
        <div className="flex items-center gap-3">
          <Link2 className="w-5 h-5 text-muted-foreground" />
          <div>
            <p className="font-medium text-sm">Registro em Blockchain</p>
            <p className="text-xs text-muted-foreground">Registre seu cálculo de forma imutável na rede Polygon • PRO</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Link2 className="w-5 h-5 text-primary" />
          <CardTitle className="text-lg">Registro Blockchain</CardTitle>
          <Badge variant="secondary" className="text-xs">Polygon</Badge>
        </div>
        <CardDescription>
          Registre seu cálculo de forma imutável na blockchain para validação jurídica.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!walletAddress ? (
          <Button onClick={connectWallet} disabled={isConnecting} className="w-full" variant="outline">
            {isConnecting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wallet className="w-4 h-4 mr-2" />}
            Conectar MetaMask
          </Button>
        ) : !txHash ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span className="text-muted-foreground">
                Carteira: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
              </span>
            </div>
            <Button onClick={registerOnBlockchain} disabled={isRegistering} className="w-full gradient-primary">
              {isRegistering ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link2 className="w-4 h-4 mr-2" />}
              Registrar Cálculo na Blockchain
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-primary">
              <CheckCircle2 className="w-4 h-4" />
              <span className="font-medium">Registrado com sucesso!</span>
            </div>
            
            <div className="p-3 bg-muted rounded-lg text-xs font-mono break-all">
              TX: {txHash}
            </div>

            <a
              href={`${POLYGON_AMOY.blockExplorerUrls[0]}tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              Ver no PolygonScan <ExternalLink className="w-3 h-3" />
            </a>

            {/* QR Code Jurídico */}
            {qrData && (
              <div className="border-t pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <QrCode className="w-4 h-4 text-primary" />
                  <span className="font-medium text-sm">QR Code Jurídico</span>
                </div>
                <div className="flex justify-center p-4 bg-white rounded-lg">
                  <QRCodeSVG
                    value={qrData}
                    size={180}
                    level="H"
                    includeMargin
                    imageSettings={{
                      src: '/favicon.ico',
                      height: 24,
                      width: 24,
                      excavate: true,
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Escaneie para verificar a autenticidade do registro
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
