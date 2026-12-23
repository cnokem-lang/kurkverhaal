import { ICONS, NAMES } from './SocialLinks';

// "Deel jouw kurkverhaal": two photos pinned like prints, a short invite and the social buttons.
// Swap the photos by replacing public/photos/share-1.jpg and share-2.jpg (portrait, 4:5).
const Icon = ({ k, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[k]}</svg>
);

const FILLED = {
  facebook: <path d="M13.5 21v-7.5h2.5l.4-3H13.5V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />,
  linkedin: <path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2.3 7.3V17h2.3v-6.7H7.3zm1.15-3.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM11.3 10.3V17h2.3v-3.5c0-.9.2-1.9 1.4-1.9 1.1 0 1.2 1.1 1.2 2V17h2.3v-3.8c0-2-.4-3.1-2.6-3.1-1.1 0-1.8.6-2.1 1.1v-.9h-2.5z" />,
};

export default function ShareSection({ social = {} }) {
  const others = ['facebook', 'linkedin', 'pinterest', 'tiktok'].filter((k) => social[k]);
  return (
    <section className="share3" aria-labelledby="share3-title">
      <div className="share3-copy">
        <h2 id="share3-title" className="share3-title">Deel jouw kurkverhaal</h2>
        <p className="share3-text">Welke avond wil je nooit vergeten? Deel een foto van je box op Instagram met <strong>#kurkverhaal</strong> en vertel het verhaal achter één kurk. Elke maand delen we hier één verhaal.</p>
        <div className="share3-actions">
          {social.instagram ? (
            <a className="btn btn-primary share3-ig" href={social.instagram} target="_blank" rel="noopener noreferrer">
              <Icon k="instagram" /> <span>Volg ons op Instagram</span>
            </a>
          ) : null}
          {others.map((k) => (
            <a key={k} className="share3-round" href={social[k]} target="_blank" rel="noopener noreferrer" aria-label={`Kurkverhaal op ${NAMES[k]}`}>
              {FILLED[k] ? <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{FILLED[k]}</svg> : <Icon k={k} size={19} />}
            </a>
          ))}
        </div>
      </div>
      <div className="share3-photos" aria-hidden="true">
        <figure className="share3-print share3-print--a"><span className="share3-tape" /><img src="/photos/share-1.jpg" alt="" loading="lazy" /></figure>
        <figure className="share3-print share3-print--b"><img src="/photos/share-2.jpg" alt="" loading="lazy" /></figure>
      </div>
    </section>
  );
}
