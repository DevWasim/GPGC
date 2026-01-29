import './Select.css';
import { ChevronDown } from 'lucide-react';

export default function Select({
    label,
    name,
    value,
    onChange,
    options = [],
    placeholder = 'Select an option',
    error,
    disabled = false,
    required = false,
    className = '',
    ...props
}) {
    return (
        <div className={`select-wrapper ${className}`}>
            {label && (
                <label htmlFor={name} className="select-label">
                    {label}
                    {required && <span className="select-required">*</span>}
                </label>
            )}
            <div className={`select-container ${error ? 'has-error' : ''}`}>
                <select
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    required={required}
                    className={`select-field ${!value ? 'placeholder' : ''}`}
                    {...props}
                >
                    <option value="" disabled>{placeholder}</option>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <span className="select-icon">
                    <ChevronDown size={18} />
                </span>
            </div>
            {error && <span className="select-error">{error}</span>}
        </div>
    );
}
