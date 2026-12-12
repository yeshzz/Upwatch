// One block per check: green = up, red = down
export default function HealthBar({ checks }) {
  return (
    <div className="health-bar" role="img" aria-label={`Results of the last ${checks.length} checks`}>
      {checks.map((check) => (
        <span key={check._id} className={check.status}
          title={`${new Date(check.checkedAt).toLocaleString()}: ${check.status}`} />
      ))}
    </div>
  );
}
