/** Split a string into letter spans for useLensType. Spaces stay real spaces. */
export default function Letters({ text, className = 'ch' }) {
  return Array.from(text).map((c, i) =>
    c === ' ' ? (
      ' '
    ) : (
      <span key={i} className={className} data-ch aria-hidden="true">
        {c}
      </span>
    ),
  );
}
