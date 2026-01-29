import './Card.css';

export default function Card({
    children,
    title,
    subtitle,
    icon: Icon,
    variant = 'default',
    className = '',
    headerActions,
    footer,
    padding = true,
    hover = false,
    ...props
}) {
    return (
        <div className={`card card-${variant} ${hover ? 'card-hover' : ''} ${className}`} {...props}>
            {(title || subtitle || Icon || headerActions) && (
                <div className="card-header">
                    <div className="card-header-content">
                        {Icon && (
                            <div className="card-icon">
                                <Icon size={24} />
                            </div>
                        )}
                        <div className="card-titles">
                            {title && <h3 className="card-title">{title}</h3>}
                            {subtitle && <p className="card-subtitle">{subtitle}</p>}
                        </div>
                    </div>
                    {headerActions && <div className="card-actions">{headerActions}</div>}
                </div>
            )}
            <div className={`card-body ${padding ? '' : 'no-padding'}`}>
                {children}
            </div>
            {footer && <div className="card-footer">{footer}</div>}
        </div>
    );
}

export function StatsCard({ title, value, icon: Icon, change, changeType = 'increase', color = 'primary' }) {
    return (
        <div className={`stats-card stats-${color}`}>
            <div className="stats-content">
                <p className="stats-title">{title}</p>
                <h2 className="stats-value">{value}</h2>
                {change && (
                    <p className={`stats-change ${changeType}`}>
                        {changeType === 'increase' ? '↑' : '↓'} {change}
                    </p>
                )}
            </div>
            {Icon && (
                <div className="stats-icon">
                    <Icon size={28} />
                </div>
            )}
        </div>
    );
}
