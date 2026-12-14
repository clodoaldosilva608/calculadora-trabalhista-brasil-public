import jsPDF from 'jspdf';
import { ResultadoCalculo, TipoRescisao } from '@/types/rescisao';
import { formatarMoeda } from './calculoRescisao';

const tipoRescisaoLabels: Record<TipoRescisao, string> = {
  sem_justa_causa: 'Demissão sem Justa Causa',
  justa_causa: 'Demissão por Justa Causa',
  pedido_demissao: 'Pedido de Demissão',
  acordo_mutuo: 'Acordo entre as Partes',
  fim_contrato_experiencia: 'Fim do Contrato de Experiência',
};

export function exportarResultadoPDF(resultado: ResultadoCalculo, tipoRescisao: TipoRescisao) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Header
  doc.setFillColor(0, 100, 60);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Calculadora de Rescisão', pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Trabalhista Brasil', pageWidth / 2, 30, { align: 'center' });

  y = 55;

  // Tipo de Rescisão
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(tipoRescisaoLabels[tipoRescisao], pageWidth / 2, y, { align: 'center' });
  y += 15;

  // Tempo de Serviço
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Tempo de Serviço: ${resultado.tempoServicoAnos} anos, ${resultado.tempoServicoMeses} meses e ${resultado.tempoServicoDias} dias`, pageWidth / 2, y, { align: 'center' });
  y += 20;

  // Valor Líquido (destaque)
  doc.setFillColor(0, 100, 60);
  doc.roundedRect(20, y, pageWidth - 40, 30, 3, 3, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text('Valor Líquido Estimado', pageWidth / 2, y + 12, { align: 'center' });
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(formatarMoeda(resultado.valorLiquido), pageWidth / 2, y + 24, { align: 'center' });
  y += 45;

  // Linha separadora
  doc.setDrawColor(200, 200, 200);
  doc.line(20, y, pageWidth - 20, y);
  y += 10;

  // Verbas Rescisórias
  doc.setTextColor(0, 100, 60);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Verbas Rescisórias', 20, y);
  y += 10;

  const verbas = [
    { label: 'Saldo de Salário', valor: resultado.saldoSalario },
    { label: `Aviso Prévio Indenizado (${resultado.diasAvisoPrevio} dias)`, valor: resultado.avisoPrevioIndenizado },
    { label: `13º Proporcional (${resultado.avosDecimoTerceiro}/12 avos)`, valor: resultado.decimoTerceiroProporcional },
    { label: 'Férias Vencidas', valor: resultado.feriasVencidas },
    { label: `Férias Proporcionais (${resultado.avosFeriasProporcionais}/12 avos)`, valor: resultado.feriasProporcionais },
    { label: '1/3 Constitucional', valor: resultado.tercoConstitucional },
    { label: 'FGTS do Mês', valor: resultado.fgtsDepositoMes },
    { label: 'FGTS sobre Aviso Prévio', valor: resultado.fgtsAvisoPrevio },
    { label: `Multa FGTS (${tipoRescisao === 'acordo_mutuo' ? '20%' : '40%'})`, valor: resultado.multaFgts },
  ];

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');

  verbas.forEach(item => {
    if (item.valor > 0) {
      doc.text(item.label, 25, y);
      doc.text(formatarMoeda(item.valor), pageWidth - 25, y, { align: 'right' });
      y += 7;
    }
  });

  // Total Verbas
  y += 3;
  doc.setFont('helvetica', 'bold');
  doc.text('Total Verbas', 25, y);
  doc.setTextColor(0, 100, 60);
  doc.text(formatarMoeda(resultado.totalVerbas), pageWidth - 25, y, { align: 'right' });
  y += 15;

  // Deduções
  doc.setTextColor(180, 50, 50);
  doc.setFontSize(14);
  doc.text('Deduções', 20, y);
  y += 10;

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');

  doc.text('INSS', 25, y);
  doc.text(`- ${formatarMoeda(resultado.inss)}`, pageWidth - 25, y, { align: 'right' });
  y += 7;

  doc.text('IRRF', 25, y);
  doc.text(`- ${formatarMoeda(resultado.irrf)}`, pageWidth - 25, y, { align: 'right' });
  y += 10;

  // Total Deduções
  doc.setFont('helvetica', 'bold');
  doc.text('Total Deduções', 25, y);
  doc.setTextColor(180, 50, 50);
  doc.text(formatarMoeda(resultado.totalDeducoes), pageWidth - 25, y, { align: 'right' });
  y += 15;

  // Informações Adicionais
  doc.setDrawColor(200, 200, 200);
  doc.line(20, y, pageWidth - 20, y);
  y += 10;

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');

  doc.text(`Saldo FGTS Estimado: ${formatarMoeda(resultado.saldoFgtsEstimado)}`, 20, y);
  y += 6;
  
  if (resultado.parcelasSeguroDesemprego > 0) {
    doc.text(`Parcelas de Seguro-Desemprego estimadas: ${resultado.parcelasSeguroDesemprego}`, 20, y);
    y += 6;
  }

  // Rodapé
  y = doc.internal.pageSize.getHeight() - 30;
  
  doc.setFillColor(245, 245, 245);
  doc.rect(0, y - 5, pageWidth, 35, 'F');
  
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.text('IMPORTANTE: Este documento é uma simulação e não tem valor legal.', pageWidth / 2, y + 5, { align: 'center' });
  doc.text('Os valores podem variar conforme acordos coletivos e particularidades do contrato.', pageWidth / 2, y + 11, { align: 'center' });
  doc.text('Consulte um advogado ou contador para uma análise precisa.', pageWidth / 2, y + 17, { align: 'center' });
  
  doc.setTextColor(150, 150, 150);
  doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')} - rescisaotrabalhista.lovable.app`, pageWidth / 2, y + 25, { align: 'center' });

  // Salvar
  doc.save('calculo-rescisao.pdf');
}
