import { badge } from '../styles';

export function Badge({ type = 'gray', children }) {
  const s = badge[type] || badge.gray;
  return (
    <span style={{
      ...s,
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 11, padding: '3px 9px', borderRadius: 20, fontWeight: 500,
    }}>
      {children}
    </span>
  );
}

export function Btn({ variant = 'default', onClick, children, style = {} }) {
  const variants = {
    default: { border: '0.5px solid #262626', color: '#888', hoverBg: '#1a1a1a' },
    danger:  { border: '0.5px solid #7f1d1d60', color: '#f87171', hoverBg: '#7f1d1d20' },
    success: { border: '0.5px solid #14532d60', color: '#4ade80', hoverBg: '#14532d20' },
    primary: { background: '#e53935', border: '0.5px solid #e53935', color: '#fff' },
  };
  const v = variants[variant];
  return (
    <button
      onClick={onClick}
      style={{
        background: v.background || 'none',
        border: v.border,
        borderRadius: 7,
        padding: '5px 11px',
        fontSize: 11,
        fontWeight: 500,
        color: v.color,
        cursor: 'pointer',
        fontFamily: 'inherit',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        transition: 'all 0.12s',
        ...style,
      }}
      onMouseEnter={e => { if (v.hoverBg) e.currentTarget.style.background = v.hoverBg; }}
      onMouseLeave={e => { if (v.hoverBg) e.currentTarget.style.background = v.background || 'none'; }}
    >
      {children}
    </button>
  );
}

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: '#111',
      border: '0.5px solid #1e1e1e',
      borderRadius: 14,
      overflow: 'hidden',
      marginBottom: 16,
      ...style,
    }}>
      {children}
    </div>
  );
}

export function CardHeader({ title, icon, right, accentColor }) {
  return (
    <div style={{ padding: '12px 16px', borderBottom: '0.5px solid #1e1e1e', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        {icon && (
          <div style={{ width: 26, height: 26, borderRadius: 7, background: accentColor + '25', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className={`ti ${icon}`} style={{ fontSize: 14, color: accentColor }} aria-hidden="true" />
          </div>
        )}
        <span style={{ fontSize: 13, fontWeight: 500, color: '#e0e0e0' }}>{title}</span>
      </div>
      {right}
    </div>
  );
}

export function StatCard({ label, value, delta, deltaUp, icon, accentColor }) {
  return (
    <div style={{
      background: '#111',
      border: '0.5px solid #1e1e1e',
      borderRadius: 14,
      padding: '14px 16px',
      borderTop: `3px solid ${accentColor}`,
      position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
        <div style={{ width: 24, height: 24, borderRadius: 6, background: accentColor + '20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i className={`ti ${icon}`} style={{ fontSize: 13, color: accentColor }} aria-hidden="true" />
        </div>
        <span style={{ fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 600, color: '#e0e0e0', lineHeight: 1 }}>{value}</div>
      {delta && (
        <div style={{ fontSize: 11, marginTop: 6, color: deltaUp ? '#4ade80' : '#f87171', display: 'flex', alignItems: 'center', gap: 4 }}>
          <i className={`ti ${deltaUp ? 'ti-trending-up' : 'ti-trending-down'}`} style={{ fontSize: 12 }} aria-hidden="true" />
          {delta}
        </div>
      )}
    </div>
  );
}

export function Table({ columns, data, renderRow }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col} style={{
                textAlign: 'left', padding: '9px 14px',
                color: '#444', fontWeight: 500, fontSize: 11,
                borderBottom: '0.5px solid #1e1e1e',
                background: '#0d0d0d',
                textTransform: 'uppercase', letterSpacing: '0.4px',
                whiteSpace: 'nowrap',
              }}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: 40, color: '#333' }}>No data found</td></tr>
          ) : (
            data.map((row, i) => renderRow(row, i))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function TD({ children, strong, style = {} }) {
  return (
    <td style={{
      padding: '10px 14px',
      borderBottom: '0.5px solid #171717',
      color: strong ? '#e0e0e0' : '#777',
      verticalAlign: 'middle',
      ...style,
    }}>
      {children}
    </td>
  );
}

export function UserCell({ name, email, initials, color = '#1e3a5f', textColor = '#60a5fa', badge: badgeEl }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <div style={{
        width: 30, height: 30, borderRadius: '50%',
        background: color + '40', color: textColor,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 600, flexShrink: 0,
      }}>
        {initials}
      </div>
      <div>
        <div style={{ fontSize: 12, fontWeight: 500, color: '#e0e0e0', display: 'flex', alignItems: 'center', gap: 5 }}>
          {name}{badgeEl}
        </div>
        {email && <div style={{ fontSize: 10, color: '#444' }}>{email}</div>}
      </div>
    </div>
  );
}

export function FilterRow({ children }) {
  return <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>{children}</div>;
}

export function Input({ placeholder, value, onChange, style = {} }) {
  return (
    <input
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      style={{
        background: '#111', border: '0.5px solid #1e1e1e',
        color: '#e0e0e0', padding: '7px 11px',
        borderRadius: 8, fontSize: 12, outline: 'none', flex: 1,
        fontFamily: 'inherit', ...style,
      }}
    />
  );
}

export function Select({ value, onChange, children, style = {} }) {
  return (
    <select
      value={value}
      onChange={onChange}
      style={{
        background: '#111', border: '0.5px solid #1e1e1e',
        color: '#777', padding: '7px 11px',
        borderRadius: 8, fontSize: 12, outline: 'none',
        fontFamily: 'inherit', ...style,
      }}
    >
      {children}
    </select>
  );
}

export function ProTag() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 2,
      background: '#78350f30', color: '#fbbf24',
      border: '0.5px solid #78350f60',
      fontSize: 9, padding: '1px 6px', borderRadius: 8, fontWeight: 600,
    }}>
      <i className="ti ti-star" style={{ fontSize: 9 }} aria-hidden="true" /> Pro
    </span>
  );
}

export function EmptyState({ message = "No data found" }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#333' }}>
      <i className="ti ti-inbox" style={{ fontSize: 36, display: 'block', marginBottom: 10 }} aria-hidden="true" />
      <p style={{ fontSize: 13 }}>{message}</p>
    </div>
  );
}

export function PageHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h1 style={{ fontSize: 18, fontWeight: 600, color: '#e0e0e0' }}>{title}</h1>
      {subtitle && <p style={{ fontSize: 12, color: '#555', marginTop: 3 }}>{subtitle}</p>}
    </div>
  );
}
