import art from './art.json';

const flag = () => (
  <>
    <rect x="6" y="4" width="6" height="120" rx="3" fill="#8d6e63" />
    <g className="fx-wave">
      <path d="M12 10h104v24H12z" fill="#ff9933" /><path d="M12 34h104v24H12z" fill="#fff" /><path d="M12 58h104v24H12z" fill="#138808" />
      <g stroke="#000080" fill="none"><circle cx="64" cy="46" r="10" strokeWidth="1.8" />{Array.from({ length: 24 }, (_, i) => <path key={i} d="M64 46V36.5" strokeWidth=".7" transform={`rotate(${i * 15} 64 46)`} />)}</g>
    </g>
  </>
);
const charkha = () => (
  <g stroke="#6d4c41" strokeWidth="5" fill="none" strokeLinecap="round">
    <path d="M8 112h112M30 112l14-46M58 112L44 66M98 112V76M44 66l54 14" />
    <g className="fx-spin"><circle cx="44" cy="66" r="34" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M44 66V32" strokeWidth="2.5" transform={`rotate(${i * 45} 44 66)`} />)}</g>
    <circle cx="98" cy="80" r="7" fill="#fff" />
  </g>
);
const rakhi = () => (
  <>
    <path d="M0 70Q30 50 64 64t64-6" stroke="#c9184a" strokeWidth="5" fill="none" />
    <g className="fx-spin">{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="64" cy="36" rx="9" ry="17" fill={i % 2 ? '#ffb703' : '#ff4d6d'} transform={`rotate(${i * 30} 64 64)`} />)}</g>
    <circle cx="64" cy="64" r="22" fill="#ffd23f" stroke="#b5179e" strokeWidth="4" /><circle cx="64" cy="64" r="9" fill="#2ec4b6" />
  </>
);
const DRAWN = { flag, charkha, rakhi };

export default function Art({ name, className = '', style }) {
  if (DRAWN[name]) {
    const Shape = DRAWN[name];
    return <svg viewBox="0 0 128 128" className={className} style={style} aria-hidden="true"><Shape /></svg>;
  }
  const a = art[name];
  if (!a) return null;
  return <svg viewBox={`0 0 ${a.w} ${a.h}`} className={className} style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: a.body }} />;
}