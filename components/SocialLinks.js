export const ICONS = {
  instagram: (
    <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></>
  ),
  pinterest: <><path d="M9 21l2-8" /><circle cx="12" cy="10" r="7" /></>,
  tiktok: <><path d="M14 3v11a4 4 0 1 1-4-4" /><path d="M14 3c1 3 3 4 6 4" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>,
  facebook: <path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" />,
};
export const NAMES = { instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn', pinterest: 'Pinterest', tiktok: 'TikTok' };

// Shows a button for each social account that has a URL in the admin content.
export default function SocialLinks({ social = {}, variant = 'dark' }) {
  const entries = Object.keys(NAMES).filter((k) => social[k]);
  if (!entries.length) return null;
  const dark = variant === 'dark';
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {entries.map((k) => (
        <a key={k} href={social[k]} target="_blank" rel="noopener noreferrer" className="btn"
          style={{ background: dark ? 'var(--green-deep)' : '#fff', color: dark ? 'var(--cream)' : 'var(--green-deep)', minHeight: 44, padding: '12px 20px', fontSize: 15 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{ICONS[k]}</svg>
          {NAMES[k]}
        </a>
      ))}
    </div>
  );
}
