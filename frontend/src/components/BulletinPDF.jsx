import { forwardRef } from 'react';

const BASE_URL     = import.meta.env.VITE_API_BASE_URL  ?? 'http://localhost:8000';
const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL  ?? 'http://localhost:5173';

const APPRECIATION_COLOR = {
  'Excellent':   '#059669',
  'Très bien':   '#2563eb',
  'Bien':        '#0891b2',
  'Assez bien':  '#7c3aed',
  'Passable':    '#d97706',
  'Insuffisant': '#dc2626',
};

function avgColor(avg, passing = 10, max = 20) {
  if (avg == null) return '#6b7280';
  const pct = (avg / max) * 100;
  if (pct >= 80) return '#059669';
  if (pct >= 70) return '#2563eb';
  if (avg >= passing) return '#d97706';
  return '#dc2626';
}

function QRCode({ hash }) {
  const url   = `${FRONTEND_URL}/verify-bulletin/${hash}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&color=1e3a5f&bgcolor=ffffff&data=${encodeURIComponent(url)}`;
  return (
    <img src={qrUrl} alt="QR" crossOrigin="anonymous"
      style={{ width:'80px', height:'80px', display:'block' }} />
  );
}

// ── TAMPON ROUGE RÉALISTE ─────────────────────────────────────────────────────
function TamponRouge({ date, schoolName }) {
  return (
    <svg viewBox="0 0 160 160" width="130" height="130"
      style={{
        position:'absolute',
        // ✅ Fix: à l'intérieur de la bordure (bottom+right de 12mm environ)
        bottom:'14mm', right:'14mm',
        opacity:0.78, zIndex:10,
        pointerEvents:'none',
      }}
      xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="worn">
          <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="4" seed="5" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5"
            xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="ink">
          <feGaussianBlur stdDeviation="0.25" />
        </filter>
        <path id="topArc"
          d="M 80,80 m -58,0 a 58,58 0 1,1 116,0"
          fill="none" />
        <path id="bottomArc"
          d="M 80,90 m -50,0 a 52,40 0 0,0 104,0"
          fill="none" />
      </defs>

      {/* Cercles */}
      <circle cx="80" cy="80" r="72" fill="none" stroke="#b91c1c" strokeWidth="3.5" filter="url(#worn)" />
      <circle cx="80" cy="80" r="67" fill="none" stroke="#b91c1c" strokeWidth="1"   filter="url(#worn)" />

      {/* Points décoratifs */}
      {[0,45,90,135,180,225,270,315].map(a => {
        const r = (a * Math.PI) / 180;
        return (
          <circle key={a}
            cx={80 + 63 * Math.cos(r)} cy={80 + 63 * Math.sin(r)}
            r="2" fill="#b91c1c" filter="url(#worn)" />
        );
      })}

      {/* Texte circulaire haut */}
      <text fontFamily="Georgia, serif" fontSize="10" fontWeight="700" textAnchor="middle"
        fill="#b91c1c" letterSpacing="2.5" filter="url(#worn)">
        <textPath href="#topArc" startOffset="50%">
        ✦ {schoolName?.toUpperCase() || 'ÉTABLISSEMENT SCOLAIRE'} ✦
        </textPath>
      </text>

      {/* CERTIFIÉ */}
      <text x="80" y="70" textAnchor="middle"
        fontFamily="Georgia, serif" fontSize="17" fontWeight="900"
        fill="#b91c1c" letterSpacing="1.5" filter="url(#worn)">
        CERTIFIÉ
      </text>

      {/* OFFICIEL */}
      <text x="80" y="87" textAnchor="middle"
        fontFamily="Georgia, serif" fontSize="11" fontWeight="700"
        fill="#b91c1c" letterSpacing="4" filter="url(#worn)">
        OFFICIEL
      </text>

      {/* Ligne déco */}
      <line x1="46" y1="94" x2="114" y2="94"
        stroke="#b91c1c" strokeWidth="1" filter="url(#worn)" />

      {/* Date */}
      <text x="80" y="110" textAnchor="middle"
        fontFamily="Georgia, serif" fontSize="8.5"
        fill="#b91c1c" letterSpacing="0.5" filter="url(#worn)">
        {date || new Date().toLocaleDateString('fr-FR')}
      </text>

      {/* Texte circulaire bas */}
      <text fontFamily="Georgia, serif" fontSize="8" fontWeight="600"
        fill="#b91c1c" letterSpacing="1.5" filter="url(#worn)">
        <textPath href="#bottomArc" startOffset="0%">
          ✦ DOCUMENT CERTIFIE ✦
        </textPath>
      </text>
    </svg>
  );
}

// ── Cachet digital ────────────────────────────────────────────────────────────
function CachetPremium({ signature, schoolName }) {
  if (!signature?.is_validated) {
    return (
      <div style={{
        border:'1.5px dashed #cbd5e1', borderRadius:'6px', padding:'12px',
        textAlign:'center', minWidth:'115px',
        display:'flex', flexDirection:'column', alignItems:'center', gap:'6px',
      }}>
        <div style={{ fontSize:'18px', opacity:0.2 }}>🔏</div>
        <div style={{ fontSize:'8px', color:'#94a3b8', fontWeight:'700',
          textTransform:'uppercase', letterSpacing:'1px', lineHeight:'1.5' }}>
          En attente<br/>de validation
        </div>
      </div>
    );
  }

  return (
    <div style={{
      border:'1.5px solid #1e3a5f', borderRadius:'6px',
      overflow:'hidden', minWidth:'115px', background:'#f8fafc',
    }}>
      <div style={{
        background:'#1e3a5f', padding:'3px 8px', textAlign:'center',
      }}>
        <span style={{ color:'white', fontSize:'7.5px', fontWeight:'700',
          textTransform:'uppercase', letterSpacing:'1.5px' }}>
          ✓ Document Certifié
        </span>
      </div>
      <div style={{ padding:'7px', display:'flex', justifyContent:'center',
        background:'white', borderBottom:'1px solid #e2e8f0' }}>
        <QRCode hash={signature.hash} />
      </div>
      <div style={{ padding:'5px 7px', fontSize:'7px', color:'#475569', lineHeight:'1.5' }}>
        <div style={{ fontWeight:'700', color:'#1e3a5f', fontSize:'7.5px' }}>{schoolName}</div>
        {signature.validated_by && (
          <div>Signé par: <span style={{ fontWeight:'600' }}>{signature.validated_by}</span></div>
        )}
        {signature.validated_at && <div>Date: {signature.validated_at}</div>}
        <div style={{
          marginTop:'3px', padding:'2px 4px', background:'#f1f5f9',
          borderRadius:'3px', fontFamily:'monospace', fontSize:'6px',
          color:'#64748b', wordBreak:'break-all',
        }}>
          {signature.hash?.slice(0, 28)}...
        </div>
      </div>
    </div>
  );
}

// ── BULLETIN PDF PREMIUM ──────────────────────────────────────────────────────
const BulletinPDF = forwardRef(function BulletinPDF({ bulletin, settings }, ref) {
  if (!bulletin) return null;

  const {
    student, term, subjects,
    general_avg, rank, class_size, appreciation,
    class_avg, signature,
  } = bulletin;

  const schoolName    = settings?.school_name    || 'Établissement Scolaire';
  const schoolMotto   = settings?.school_motto   || '';
  const schoolAddress = settings?.school_address || '';
  const schoolPhone   = settings?.school_phone   || '';
  const academicYear  = bulletin?.academic_year ?? settings?.academic_year ?? '—';
  const passing       = parseFloat(settings?.passing_score     || 10);
  const maxScore      = parseFloat(settings?.default_max_score || 20);


  // const logoUrl       = settings?.school_logo
  //   ? `${BASE_URL}/storage/${settings.school_logo}` : null;
  const logoUrl = settings?.school_logo
  ? (settings.school_logo.startsWith('http')
      ? settings.school_logo                           // ← URL feno
      : `${BASE_URL}${settings.school_logo}`)          // ← /storage/logos/admin_1/xxx.jpg
  : null;


  const termLabel     = {
    T1:'1er Trimestre', T2:'2ème Trimestre', T3:'3ème Trimestre'
  }[term] || term;

  const isSigned = signature?.is_validated;
  const stampDate = signature?.validated_at
    ? signature.validated_at.split(' ')[0]
    : new Date().toLocaleDateString('fr-FR');

  return (
    <div ref={ref} id="bulletin-pdf" style={{
      width:'210mm', minHeight:'297mm',
      fontFamily:'"Palatino Linotype","Book Antiqua",Palatino,Georgia,serif',
      fontSize:'10.5px', color:'#1a2332', background:'#ffffff',
      boxSizing:'border-box',
      // ✅ position relative pour que le tampon soit positionné par rapport à ce div
      position:'relative', overflow:'hidden',
    }}>

      {/* ── Bordure premium ───────────────────────────────────── */}
      <div style={{
        position:'absolute', inset:'6mm',
        border:'2px solid #1e3a5f',
        pointerEvents:'none', zIndex:1,
      }} />
      <div style={{
        position:'absolute', inset:'8.5mm',
        border:'0.5px solid #c0a060',
        pointerEvents:'none', zIndex:1,
      }} />

      {/* ── Coins dorés ───────────────────────────────────────── */}
      {[
        { top:'4.5mm',    left:'4.5mm',  d:'M 0,10 L 0,0 L 10,0'   },  // top-left
        { top:'4.5mm',    right:'4.5mm', d:'M 0,0 L 10,0 L 10,10'  },  // top-right
        { bottom:'4.5mm', left:'4.5mm',  d:'M 0,0 L 0,10 L 10,10'  },  // bottom-left
        { bottom:'4.5mm', right:'4.5mm', d:'M 10,0 L 10,10 L 0,10' },  // bottom-right
      ].map(({ d, ...pos }, i) => (
        <svg key={i} width="10" height="10" viewBox="0 0 10 10"
          style={{ position:'absolute', ...pos, zIndex:2 }}>
          <path d={d} fill="none" stroke="#c0a060" strokeWidth="1.5" />
        </svg>
      ))}

      {/* ✅ Filigrane — opacity très basse, centré sur la page */}
      {isSigned && (
        <div style={{
          position:'absolute', top:'50%', left:'50%',
          transform:'translate(-50%, -50%) rotate(-35deg)',
          fontSize:'56px', fontWeight:'900', letterSpacing:'6px',
          color:'#1e3a5f', opacity:0.018,
          whiteSpace:'nowrap', pointerEvents:'none', zIndex:0,
          userSelect:'none', fontFamily:'Georgia, serif',
        }}>
          CERTIFIÉ OFFICIEL
        </div>
      )}

      {/* ── Contenu ───────────────────────────────────────────── */}
      <div style={{ padding:'14mm 16mm', position:'relative', zIndex:2 }}>

        {/* EN-TÊTE */}
        <div style={{ display:'flex', alignItems:'center',
          justifyContent:'space-between', marginBottom:'4mm' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px', flex:1 }}>
            {logoUrl && (
              <img src={logoUrl} alt="Logo"
                style={{ width:'60px', height:'60px', objectFit:'contain' }} />
            )}
            <div>
              <div style={{ fontSize:'15px', fontWeight:'900', color:'#1e3a5f',
                letterSpacing:'0.5px', textTransform:'uppercase' }}>
                {schoolName}
              </div>
              {schoolMotto && (
                <div style={{ fontSize:'9px', color:'#c0a060', fontStyle:'italic',
                  marginTop:'2px', letterSpacing:'0.5px' }}>
                  « {schoolMotto} »
                </div>
              )}
              {(schoolAddress || schoolPhone) && (
                <div style={{ fontSize:'8px', color:'#64748b', marginTop:'3px' }}>
                  {schoolAddress}{schoolPhone ? ` · ☎ ${schoolPhone}` : ''}
                </div>
              )}
            </div>
          </div>

          <div style={{
            textAlign:'right', borderLeft:'3px solid #c0a060',
            paddingLeft:'14px', marginLeft:'14px',
          }}>
            <div style={{ fontSize:'13px', fontWeight:'900', color:'#1e3a5f',
              textTransform:'uppercase', letterSpacing:'2px' }}>
              BULLETIN DE NOTES
            </div>
            <div style={{ fontSize:'10px', color:'#c0a060', fontWeight:'600',
              marginTop:'3px', letterSpacing:'1px' }}>
              {termLabel}
            </div>
            <div style={{ fontSize:'9px', color:'#64748b', marginTop:'2px' }}>
              Année scolaire {academicYear}
            </div>
          </div>
        </div>

        {/* Séparateur décoratif */}
        <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4mm' }}>
          <div style={{ flex:1, height:'1px',
            background:'linear-gradient(to right, #1e3a5f, #c0a060)' }} />
          <div style={{ width:'6px', height:'6px',
            background:'#c0a060', transform:'rotate(45deg)', flexShrink:0 }} />
          <div style={{ flex:1, height:'1px',
            background:'linear-gradient(to left, #1e3a5f, #c0a060)' }} />
        </div>

        {/* INFOS ÉLÈVE */}
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(4,1fr)',
          border:'1px solid #e2e8f0', borderRadius:'4px',
          overflow:'hidden', marginBottom:'4mm',
        }}>
          {[
            { label:'NOM ET PRÉNOM',  value: student?.name },
            { label:'MATRICULE',      value: student?.matricule || '—', mono:true },
            { label:'CLASSE',         value: student?.classe?.name || '—' },
            { label:'ANNÉE SCOLAIRE', value: academicYear },
          ].map(({ label, value, mono }, i) => (
            <div key={i} style={{
              padding:'7px 10px',
              borderRight: i < 3 ? '1px solid #e2e8f0' : 'none',
              background: i % 2 === 0 ? '#f8fafc' : '#fff',
            }}>
              <div style={{ fontSize:'7px', color:'#94a3b8', fontWeight:'700',
                textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:'3px' }}>
                {label}
              </div>
              <div style={{
                fontSize:'11px', fontWeight:'700', color:'#1e3a5f',
                fontFamily: mono ? 'Courier New,monospace' : 'inherit',
              }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* TABLEAU MATIÈRES */}
        <table style={{ width:'100%', borderCollapse:'collapse', marginBottom:'4mm' }}>
          <thead>
            <tr style={{ background:'#1e3a5f' }}>
              {['MATIÈRE','NB ÉVAL.','COEF.',`MOYENNE /${maxScore}`,'APPRÉCIATION'].map((h, i) => (
                <th key={h} style={{
                  padding:'7px 10px', color:'white',
                  textAlign: i===0 ? 'left' : i<3 ? 'center' : i===3 ? 'center' : 'left',
                  fontFamily:'Georgia,serif', fontWeight:'700',
                  fontSize:'8px', letterSpacing:'1px', textTransform:'uppercase',
                }}>
                  {h}
                </th>
              ))}
            </tr>
            <tr style={{ background:'#c0a060', height:'2px' }}>
              <td colSpan="5" style={{ padding:0 }} />
            </tr>
          </thead>
          <tbody>
            {(subjects ?? []).map((s, i) => (
              <tr key={s.subject} style={{
                background: i%2===0 ? '#fff' : '#f8fafc',
                borderBottom:'1px solid #eaecf0',
              }}>
                <td style={{ padding:'6px 10px', fontWeight:'600', fontSize:'10.5px' }}>
                  {s.subject}
                </td>
                <td style={{ padding:'6px 10px', textAlign:'center',
                  color:'#64748b', fontSize:'9.5px' }}>
                  {s.grades_count}
                </td>
                <td style={{ padding:'6px 10px', textAlign:'center',
                  color:'#64748b', fontSize:'9.5px', fontWeight:'600' }}>
                  {s.coefficient}
                </td>
                <td style={{ padding:'6px 10px', textAlign:'center' }}>
                  <span style={{
                    fontWeight:'800', fontSize:'13px',
                    color: avgColor(s.avg, passing, maxScore),
                    fontFamily:'Georgia,serif',
                  }}>
                    {s.avg?.toFixed(2)}
                  </span>
                </td>
                <td style={{ padding:'6px 10px' }}>
                  <span style={{
                    fontSize:'9px', fontWeight:'700', fontStyle:'italic',
                    color: APPRECIATION_COLOR[s.appreciation] ?? '#64748b',
                  }}>
                    {s.appreciation}
                  </span>
                </td>
              </tr>
            ))}
            {/* Ligne moy. générale */}
            <tr style={{ background:'#1e3a5f' }}>
              <td colSpan="2" style={{ padding:'7px 10px', fontSize:'8.5px',
                fontWeight:'700', textTransform:'uppercase',
                letterSpacing:'1px', color:'#c0a060' }}>
                MOYENNE GÉNÉRALE
              </td>
              <td style={{ padding:'7px 10px', textAlign:'center',
                fontSize:'9px', color:'#94a3b8' }}>—</td>
              <td style={{ padding:'7px 10px', textAlign:'center' }}>
                <span style={{
                  fontWeight:'900', fontSize:'16px',
                  color: avgColor(general_avg, passing, maxScore),
                  fontFamily:'Georgia,serif',
                }}>
                  {general_avg?.toFixed(2) ?? '—'}
                </span>
                <span style={{ fontSize:'9px', color:'#94a3b8', marginLeft:'2px' }}>
                  /{maxScore}
                </span>
              </td>
              <td style={{ padding:'7px 10px' }}>
                <span style={{
                  fontSize:'9.5px', fontWeight:'800', fontStyle:'italic',
                  color: APPRECIATION_COLOR[appreciation] ?? '#c0a060',
                }}>
                  {appreciation ?? '—'}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* RÉSUMÉ + CACHET */}
        <div style={{
          display:'grid', gridTemplateColumns:'1fr 1fr 1fr auto',
          gap:'10px', marginBottom:'4mm', alignItems:'stretch',
        }}>
          {/* Rang */}
          <div style={{ border:'1px solid #e2e8f0', borderRadius:'4px',
            padding:'10px', textAlign:'center', background:'#f8fafc',
            display:'flex', flexDirection:'column', justifyContent:'center' }}>
            <div style={{ fontSize:'7.5px', color:'#94a3b8', fontWeight:'700',
              textTransform:'uppercase', letterSpacing:'1px', marginBottom:'5px' }}>
              Rang
            </div>
            <div style={{ fontSize:'26px', fontWeight:'900', color:'#7c3aed',
              fontFamily:'Georgia,serif', lineHeight:1 }}>
              {rank ?? '—'}
            </div>
            <div style={{ fontSize:'8px', color:'#94a3b8', marginTop:'4px' }}>
              {class_size ? `sur ${class_size} élèves` : ''}
            </div>
          </div>

          {/* Moy. classe */}
          <div style={{ border:'1px solid #e2e8f0', borderRadius:'4px',
            padding:'10px', textAlign:'center', background:'#f8fafc',
            display:'flex', flexDirection:'column', justifyContent:'center' }}>
            <div style={{ fontSize:'7.5px', color:'#94a3b8', fontWeight:'700',
              textTransform:'uppercase', letterSpacing:'1px', marginBottom:'5px' }}>
              Moy. Classe
            </div>
            <div style={{ fontSize:'22px', fontWeight:'900', color:'#0891b2',
              fontFamily:'Georgia,serif', lineHeight:1 }}>
              {class_avg?.toFixed(2) ?? '—'}
            </div>
            <div style={{ fontSize:'8px', color:'#94a3b8', marginTop:'4px' }}>
              /{maxScore}
            </div>
          </div>

          {/* Appréciation */}
          <div style={{ border:'1px solid #e2e8f0', borderRadius:'4px',
            padding:'10px', textAlign:'center', background:'#f8fafc',
            display:'flex', flexDirection:'column', justifyContent:'center' }}>
            <div style={{ fontSize:'7.5px', color:'#94a3b8', fontWeight:'700',
              textTransform:'uppercase', letterSpacing:'1px', marginBottom:'5px' }}>
              Appréciation
            </div>
            <div style={{
              fontSize:'13px', fontWeight:'900', fontStyle:'italic',
              fontFamily:'Georgia,serif', lineHeight:1.2,
              color: APPRECIATION_COLOR[appreciation] ?? '#64748b',
            }}>
              {appreciation ?? '—'}
            </div>
          </div>

          {/* Cachet numérique */}
          <CachetPremium signature={signature} schoolName={schoolName} />
        </div>

        {/* SIGNATURES */}
        <div style={{
          display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'16px',
          borderTop:'1px solid #c0a060', paddingTop:'4mm',
        }}>
          {['Directeur / Directrice','Professeur Principal','Cachet & Signature Parent'].map(label => (
            <div key={label} style={{ textAlign:'center' }}>
              <div style={{ fontSize:'7.5px', color:'#94a3b8', fontWeight:'700',
                textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:'16px' }}>
                {label}
              </div>
              <div style={{ borderBottom:'1px solid #cbd5e1', width:'75%', margin:'0 auto', marginTop: '2.5rem', marginBottom: '1rem' }} />
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div style={{
          marginTop:'3mm', display:'flex', alignItems:'center',
          justifyContent:'space-between', borderTop:'1px solid #e2e8f0', paddingTop:'3mm',
        }}>
          <div style={{ fontSize:'7.5px', color:'#94a3b8' }}>
            Document généré le {new Date().toLocaleDateString('fr-FR', {
              day:'numeric', month:'long', year:'numeric',
            })}
          </div>
          <div style={{ fontSize:'7.5px', color:'#94a3b8', fontStyle:'italic' }}>
            {schoolName} · Année scolaire {academicYear}
          </div>
          {isSigned && (
            <div style={{ fontSize:'7.5px', color:'#059669', fontWeight:'700' }}>
              ✓ Document certifié
            </div>
          )}
        </div>
      </div>

      {/* ✅ TAMPON ROUGE — à l'intérieur de la bordure */}
      {isSigned && <TamponRouge date={stampDate} schoolName={schoolName} />}
    </div>
  );
});

export default BulletinPDF;