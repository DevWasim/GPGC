import './Input.css';

export default function Input({
    label,
    type = 'text',
    name,
    value,
    onChange,
    placeholder,
    error,
    helperText,
    icon: Icon,
    iconPosition = 'left',
    disabled = false,
    required = false,
    className = '',
    ...props
}) {
    return (
        <div className={`input-wrapper ${className}`}>
            {label && (
                <label htmlFor={name} className="input-label">
                    {label}
                    {required && <span className="input-required">*</span>}
                </label>
            )}
            <div className={`input-container ${Icon ? `has-icon icon-${iconPosition}` : ''} ${error ? 'has-error' : ''}`}>
                {Icon && iconPosition === 'left' && (
                    <span className="input-icon">
                        <Icon size={18} />
                    </span>
                )}
                <input
                    type={type}
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    required={required}
                    className="input-field"
                    {...props}
                />
                {Icon && iconPosition === 'right' && (
                    <span className="input-icon">
                        <Icon size={18} />
                    </span>
                )}
            </div>
            {(error || helperText) && (
                <span className={`input-helper ${error ? 'input-error' : ''}`}>
                    {error || helperText}
                </span>
            )}
        </div>
    );
}
