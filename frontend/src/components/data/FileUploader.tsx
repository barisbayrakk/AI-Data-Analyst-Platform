import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { uploadDataset, getDatasetProfile } from '../../services/api';
import { useDatasetStore } from '../../store/useDatasetStore';
import { useNavigate } from 'react-router-dom';

export const FileUploader: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setActiveDataset, setProfileData } = useDatasetStore();
  const navigate = useNavigate();

  const handleFileSelect = async (file: File) => {
    const validTypes = ['.csv', '.xlsx', '.xls'];
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (!validTypes.includes(ext)) {
      setError('Geçersiz dosya biçimi. Lütfen yalnızca .csv veya .xlsx dosyaları yükleyin.');
      setSuccessMsg(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccessMsg(null);

      // 1. Backend'e yükle
      const uploadRes = await uploadDataset(file);
      if (uploadRes.success && uploadRes.data) {
        const datasetMeta = uploadRes.data;
        setActiveDataset(datasetMeta);

        // 2. Profil verisini al
        const profileRes = await getDatasetProfile(datasetMeta.dataset_id);
        if (profileRes.success && profileRes.data) {
          setProfileData(profileRes.data.profile);
        }

        setSuccessMsg('Dataset successfully loaded');
        setTimeout(() => {
          navigate('/');
        }, 1200);
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Dosya yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Sürükle Bırak Alanı */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-blue-500 bg-blue-500/10'
            : 'border-slate-300 dark:border-slate-800 hover:border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-50 dark:bg-slate-950'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFileSelect(e.target.files[0]);
            }
          }}
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            {loading ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              <Upload className="w-8 h-8" />
            )}
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
              {loading ? 'Veri Seti Analiz Ediliyor...' : 'Veri Setinizi Yüklemek İçin Sürükleyin'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              veya bilgisayarınızdan bir dosya seçmek için tıklayın
            </p>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <FileSpreadsheet className="w-3 h-3 text-emerald-400" /> .CSV
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <FileSpreadsheet className="w-3 h-3 text-blue-400" /> .XLSX
            </span>
          </div>
        </div>
      </div>

      {/* Hata Bildirimi */}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Başarı Bildirimi */}
      {successMsg && (
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
};
