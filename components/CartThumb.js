// Small version of the live preview: the empty box photo with the customer's own print on it.
const FONTS = { modern: 'var(--body)', klassiek: 'var(--display)', speels: '"Trebuchet MS", sans-serif' };

export default function CartThumb({ item, className = '' }) {
  const d = item.design || {};
  const text = d.text || item.previewText || 'Jullie namen';
  const date = d.date || item.previewDate || '';
  const font = d.font || 'modern';
  return (
    <div className={`cthumb ${className}`} aria-hidden="true">
      <img src="/photos/box-leeg.jpg" alt="" className="cthumb-bg" />
      <div className="cthumb-print" style={{ fontFamily: FONTS[font] || FONTS.modern }}>
        {d.logo ? <img src={d.logo} alt="" /> : null}
        <p className="cthumb-main" style={{ fontWeight: font === 'klassiek' ? 500 : 700 }}>{text}</p>
        {date ? <p className="cthumb-sub">{date}</p> : null}
      </div>
    </div>
  );
}
