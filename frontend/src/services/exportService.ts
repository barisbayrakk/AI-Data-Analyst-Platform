/* eslint-disable @typescript-eslint/no-explicit-any */
import JSZip from 'jszip';
import html2canvas from 'html2canvas';
import * as html2pdfModule from 'html2pdf.js';
const html2pdf: any = html2pdfModule.default ? html2pdfModule.default : html2pdfModule;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const downloadCSV = async (datasetId: string, filename: string): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/api/datasets/${datasetId}/download`);
    if (!response.ok) throw new Error('CSV indirilemedi');
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `temizlenmis_${filename}`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error('CSV indirme hatası:', error);
    throw error;
  }
};

export const generateAcademicPDF = async (elementId: string, filename: string): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Rapor elementi bulunamadı');

  const opt = {
    margin:       [0.5, 0, 0.5, 0], // Adding slight top/bottom margin for better spacing
    filename:     `${filename}_analiz_raporu.pdf`,
    image:        { type: 'jpeg', quality: 0.98 } as const,
    html2canvas:  { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
    jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' } as const,
    pagebreak:    { mode: ['css', 'legacy'], avoid: '.page-break-inside-avoid' }
  };

  await html2pdf().set(opt).from(element).save();
};

export const generateChartsZIP = async (chartElementsId: string, filename: string): Promise<void> => {
  const container = document.getElementById(chartElementsId);
  if (!container) throw new Error('Grafik konteyneri bulunamadı');

  const charts = Array.from(container.querySelectorAll('.exportable-chart'));
  if (charts.length === 0) throw new Error('Dışa aktarılacak grafik bulunamadı');

  const zip = new JSZip();
  const imgFolder = zip.folder("grafikler");

  for (let i = 0; i < charts.length; i++) {
    const chart = charts[i] as HTMLElement;
    const canvas = await html2canvas(chart, { backgroundColor: '#ffffff', scale: 2 });
    const imgData = canvas.toDataURL('image/png').split(',')[1];
    imgFolder?.file(`grafik_${i + 1}.png`, imgData, { base64: true });
  }

  const content = await zip.generateAsync({ type: 'blob' });
  
  const url = window.URL.createObjectURL(content);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = `${filename}_grafikler.zip`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};
