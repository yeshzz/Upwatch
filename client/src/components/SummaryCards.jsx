import { averageResponse, isSslExpiring } from '../utils/insights.js';

export default function SummaryCards({ sites }) {
  const count = (status) => sites.filter((site) => site.status === status).length;
  const average = averageResponse(sites);

  const cards = [
    { label: 'Monitored', value: sites.length },
    { label: 'Up', value: count('up'), tone: 'good' },
    { label: 'Down', value: count('down'), tone: count('down') ? 'bad' : '' },
    { label: 'SSL expiring', value: sites.filter(isSslExpiring).length, tone: sites.some(isSslExpiring) ? 'warn' : '' },
    { label: 'Avg response', value: average === null ? '-' : `${average} ms` },
  ];

  return (
    <section className="summary-cards">
      {cards.map((card) => (
        <div key={card.label} className="stat">
          <span className="muted small">{card.label}</span>
          <strong className={card.tone}>{card.value}</strong>
        </div>
      ))}
    </section>
  );
}
