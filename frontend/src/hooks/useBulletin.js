// ─────────────────────────────────────────────────────────────────────────────
// useBulletin.js — Hook + export PDF utility
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useCallback } from 'react';
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';

// ── Hook principal ────────────────────────────────────────────────────────────
export function useBulletin() {
  const [bulletin, setBulletin] = useState(null);
  const [loading,  setLoading]  = useState(false);

  const fetchBulletin = useCallback(async (studentId, term) => {
    if (!studentId || !term) return;
    setLoading(true);
    try {
      const { data } = await axiosClient.get(`/bulletin/${studentId}/${term}`);
      setBulletin(data);
    } catch {
      toast.error('Erreur chargement bulletin');
      setBulletin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { bulletin, loading, fetchBulletin };
}




// ── Export PDF via window.print() ────────────────────────────────────────────
export function printBulletin() {
  const printContent = document.getElementById('bulletin-pdf');
  if (!printContent) return;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Bulletin de Notes</title>
      <style>
        @media print {
          @page { size: A4; margin: 0; }
          body { margin: 0; padding: 0; }
        }
        body { margin: 0; padding: 0; font-family: "Segoe UI", Arial, sans-serif; }
      </style>
    </head>
    <body>
      ${printContent.outerHTML}
    </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
}