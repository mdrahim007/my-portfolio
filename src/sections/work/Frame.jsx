/**
 * A browser window around a screenshot. kind 'scroll' holds a tall page that the
 * Work section scrolls inside the window (or the visitor scrolls, when motion is reduced).
 */
export default function Frame({ kind = 'browser', src, w, h, alt, urlLabel, eager = false }) {
  return (
    <figure className={`frame frame--${kind}`}>
      <div className="frame__bar" aria-hidden="true">
        <span className="frame__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="frame__url">{urlLabel}</span>
      </div>
      <div className="frame__view" tabIndex={kind === 'scroll' ? 0 : undefined} aria-label={kind === 'scroll' ? alt : undefined}>
        <img src={src} width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      </div>
    </figure>
  );
}
