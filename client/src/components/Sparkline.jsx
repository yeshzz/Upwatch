const WIDTH = 300;
const HEIGHT = 44;

// A small response-time line drawn with plain SVG, so no chart library is needed
export default function Sparkline({ checks }) {
  const times = checks.map((check) => check.responseTimeMs).filter((ms) => ms != null);
  if (times.length < 2) return <p className="muted small">The graph appears after two successful checks.</p>;

  const max = Math.max(...times, 1);
  const points = times
    .map((ms, i) => {
      const x = (i / (times.length - 1)) * WIDTH;
      const y = HEIGHT - 3 - (ms / max) * (HEIGHT - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <figure className="sparkline">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" role="img"
        aria-label={`Response time, highest ${max} ms`}>
        <polyline points={points} />
      </svg>
      <figcaption className="muted small">Response time · highest {max} ms</figcaption>
    </figure>
  );
}
