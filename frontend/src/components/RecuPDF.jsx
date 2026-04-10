import { forwardRef } from 'react';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

const FORMAT_AR = (n) =>
  n != null ? Number(n).toLocaleString('fr-FR') + ' Ar' : '—';

const METHOD_LABEL = {
  cash: 'Espèces', momo: 'Mobile Money',
  bank: 'Virement bancaire', cheque: 'Chèque', autre: 'Autre',
};

const TYPE_LABEL = {
  scolarite: 'Frais de scolarité', inscription: "Frais d'inscription",
  cantine: 'Cantine', transport: 'Transport',
  tenue: 'Tenue scolaire', autre: 'Autre',
};

export function printRecu() {
  const el = document.getElementById('recu-pdf');
  if (!el) return;
  const w = window.open('', '_blank');
  w.document.write(`<!DOCTYPE html><html><head>
    <meta charset="UTF-8"><title>Reçu de Paiement</title>
    <style>
      @media print { @page { size: A5; margin: 0; } body { margin: 0; } }
      body { margin: 0; font-family: "Segoe UI", Arial, sans-serif; }
    </style>
  </head><body>${el.outerHTML}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => { w.print(); w.close(); }, 400);
}

const RecuPDF = forwardRef(function RecuPDF({ data }, ref) {
  if (!data?.payment) return null;

  const { payment, school_name, school_address, school_phone, school_logo } = data;
  const logoUrl = school_logo ? `${BASE_URL}/storage/${school_logo}` : null;

  return (
    <div ref={ref} id="recu-pdf" style={{
      width: '148mm', minHeight: '105mm',
      padding: '10mm 12mm',
      fontFamily: '"Segoe UI", Arial, sans-serif',
      fontSize: '10px', color: '#1a1a1a', background: '#fff',
      boxSizing: 'border-box', position: 'relative',
    }}>

      {/* Bordure */}
      <div style={{ position:'absolute', inset:'4mm', border:'1.5px solid #1e3a5f', borderRadius:'4px', pointerEvents:'none' }} />
      <div style={{ position:'absolute', inset:'6mm', border:'0.5px solid #c0a060', borderRadius:'2px', pointerEvents:'none' }} />

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
        borderBottom:'2px solid #1e3a5f', paddingBottom:'8px', marginBottom:'10px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          {logoUrl && <img src={logoUrl} alt="Logo" style={{ width:'44px', height:'44px', objectFit:'contain' }} />}
          <div>
            <div style={{ fontSize:'13px', fontWeight:'900', color:'#1e3a5f' }}>{school_name}</div>
            {school_address && <div style={{ fontSize:'8px', color:'#64748b', marginTop:'1px' }}>{school_address}</div>}
            {school_phone && <div style={{ fontSize:'8px', color:'#64748b' }}>☎ {school_phone}</div>}
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:'12px', fontWeight:'900', color:'#1e3a5f', textTransform:'uppercase', letterSpacing:'1px' }}>
            REÇU DE PAIEMENT
          </div>
          <div style={{ fontSize:'10px', color:'#c0a060', fontWeight:'700', marginTop:'2px', fontFamily:'monospace' }}>
            {payment.reference}
          </div>
          <div style={{ fontSize:'8px', color:'#64748b', marginTop:'2px' }}>
            {payment.paid_at
              ? new Date(payment.paid_at).toLocaleDateString('fr-FR', {
                  day:'2-digit', month:'long', year:'numeric'
                })
              : '—'
            }
          </div>
        </div>
      </div>

      {/* Infos élève */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'10px' }}>
        {[
          { label:'Élève',      value: payment.student?.name },
          { label:'Matricule',  value: payment.student?.matricule, mono:true },
          { label:'Classe',     value: payment.student?.classe?.name },
          { label:'Année',      value: payment.academic_year?.name },
        ].map(({ label, value, mono }) => (
          <div key={label} style={{ background:'#f8fafc', borderRadius:'4px', padding:'5px 8px', border:'1px solid #e2e8f0' }}>
            <div style={{ fontSize:'7.5px', color:'#94a3b8', fontWeight:'700',
              textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'2px' }}>
              {label}
            </div>
            <div style={{ fontWeight:'700', fontFamily: mono ? 'monospace' : 'inherit', fontSize:'10px' }}>
              {value || '—'}
            </div>
          </div>
        ))}
      </div>

      {/* Détail paiement */}
      <table style={{ width:'100%', borderCollapse:'collapse', marginBottom:'10px' }}>
        <thead>
          <tr style={{ background:'#1e3a5f', color:'white' }}>
            <th style={{ padding:'5px 8px', textAlign:'left', fontSize:'8px', fontWeight:'700',
              textTransform:'uppercase', letterSpacing:'0.8px' }}>Désignation</th>
            <th style={{ padding:'5px 8px', textAlign:'center', fontSize:'8px', fontWeight:'700',
              textTransform:'uppercase', letterSpacing:'0.8px' }}>Méthode</th>
            <th style={{ padding:'5px 8px', textAlign:'right', fontSize:'8px', fontWeight:'700',
              textTransform:'uppercase', letterSpacing:'0.8px' }}>Montant</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom:'1px solid #e2e8f0' }}>
            <td style={{ padding:'7px 8px' }}>
              <div style={{ fontWeight:'600', fontSize:'10px' }}>
                {payment.installment?.label || 'Paiement écolage'}
              </div>
              {payment.installment?.fee && (
                <div style={{ fontSize:'8px', color:'#64748b', marginTop:'1px' }}>
                  {TYPE_LABEL[payment.installment.fee.type] ?? payment.installment.fee.type}
                </div>
              )}
              {payment.notes && (
                <div style={{ fontSize:'8px', color:'#94a3b8', fontStyle:'italic', marginTop:'1px' }}>
                  {payment.notes}
                </div>
              )}
            </td>
            <td style={{ padding:'7px 8px', textAlign:'center', fontSize:'9px', color:'#475569' }}>
              {METHOD_LABEL[payment.method] ?? payment.method}
              {payment.transaction_id && (
                <div style={{ fontSize:'7.5px', color:'#94a3b8', fontFamily:'monospace', marginTop:'1px' }}>
                  {payment.transaction_id}
                </div>
              )}
            </td>
            <td style={{ padding:'7px 8px', textAlign:'right', fontWeight:'900',
              fontSize:'13px', color:'#059669' }}>
              {FORMAT_AR(payment.amount)}
            </td>
          </tr>
          {/* Total */}
          <tr style={{ background:'#f8fafc' }}>
            <td colSpan="2" style={{ padding:'6px 8px', fontWeight:'700', fontSize:'9px',
              textTransform:'uppercase', letterSpacing:'0.8px', color:'#1e3a5f' }}>
              TOTAL PAYÉ
            </td>
            <td style={{ padding:'6px 8px', textAlign:'right', fontWeight:'900',
              fontSize:'14px', color:'#059669' }}>
              {FORMAT_AR(payment.amount)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Reçu par */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end',
        borderTop:'1px solid #c0a060', paddingTop:'8px' }}>
        <div style={{ fontSize:'8px', color:'#64748b' }}>
          Reçu enregistré par:{' '}
          <strong>{payment.receiver?.name || '—'}</strong>
        </div>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:'7.5px', color:'#94a3b8', marginBottom:'16px' }}>Signature & Cachet</div>
          <div style={{ borderBottom:'1px solid #94a3b8', width:'80px' }} />
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop:'6px', textAlign:'center', fontSize:'7.5px', color:'#94a3b8', fontStyle:'italic' }}>
        Ce reçu est un document officiel. Veuillez le conserver précieusement.
      </div>
    </div>
  );
});

export default RecuPDF;