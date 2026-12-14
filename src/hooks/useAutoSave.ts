import { useEffect, useCallback } from 'react';

const STORAGE_KEY = 'calculator-autosave';

export interface AutoSaveData {
  tipoRescisao: string | null;
  dataAdmissao: string | null;
  dataDemissao: string | null;
  salarioBruto: number;
  tipoAvisoPrevio: string | null;
  feriasVencidas: boolean;
  periodosFeriasVencidas: number;
  dependentes: number;
  mediaHorasExtras: number;
  adicionalNoturno: number;
  comissoes: number;
  outrosAdicionais: number;
  currentStep: number;
  savedAt: string;
}

export function useAutoSave() {
  const save = useCallback((data: Omit<AutoSaveData, 'savedAt'>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, savedAt: new Date().toISOString() }));
    } catch {}
  }, []);

  const load = useCallback((): AutoSaveData | null => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as AutoSaveData;
      // Expire after 24h
      const savedAt = new Date(data.savedAt);
      if (Date.now() - savedAt.getTime() > 24 * 60 * 60 * 1000) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }, []);

  const clear = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { save, load, clear };
}
