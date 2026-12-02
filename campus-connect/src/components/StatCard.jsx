export default function StatCard({
  label,
  value,
  icon: Icon,
  onClick,
  active = false,
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`metric-cell ${onClick ? 'is-clickable' : ''} ${active ? 'is-active' : ''}`}
    >
      <div>
        <div className="metric-num">{value}</div>
        <div className="metric-label">{label}</div>
      </div>
      {Icon && <Icon size={20} strokeWidth={1.75} className="muted" />}
    </Tag>
  );
}
