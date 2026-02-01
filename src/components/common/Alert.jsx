import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import './Alert.css';

const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
};

export default function Alert({
    type = 'info',
    title,
    message,
    onDismiss,
    className = '',
}) {
    const Icon = icons[type];

    return (
        <div className={`alert alert-${type} ${className}`}>
            <div className="alert-icon">
                <Icon size={20} />
            </div>
            <div className="alert-content">
                {title && <h4 className="alert-title">{title}</h4>}
                <p className="alert-message">{message}</p>
            </div>
            {onDismiss && (
                <button className="alert-dismiss" onClick={onDismiss}>
                    <X size={18} />
                </button>
            )}
        </div>
    );
}
