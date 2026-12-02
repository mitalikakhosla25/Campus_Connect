export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'indigo',
  onClick,
  active = false,
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`stat-card ${onClick ? 'is-clickable' : ''} ${active ? 'is-active' : ''}`}
    >
      {Icon && (
        <span className={`stat-icon stat-tone-${tone}`} aria-hidden="true">
          <Icon size={20} />
        </span>
      )}
      <div className="stat-body">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </Tag>
  );
}
