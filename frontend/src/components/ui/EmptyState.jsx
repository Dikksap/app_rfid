function EmptyState({ icon: Icon, title, hint, action, compact = false }) {
  return (
    <div className={`empty${compact ? ' empty--compact' : ''}`}>
      {Icon ? (
        <span className="empty__icon" aria-hidden="true">
          <Icon className="icon" />
        </span>
      ) : null}
      <p className="empty__title">{title}</p>
      {hint ? <p className="empty__hint">{hint}</p> : null}
      {action}
    </div>
  )
}

export default EmptyState
