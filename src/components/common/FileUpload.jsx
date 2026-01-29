import { useState, useRef } from 'react';
import { Upload, File, X, Image } from 'lucide-react';
import './FileUpload.css';

export default function FileUpload({
    label,
    accept,
    multiple = false,
    maxSize = 10, // MB
    onChange,
    error,
    helperText,
}) {
    const [files, setFiles] = useState([]);
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef(null);

    const handleFiles = (newFiles) => {
        const validFiles = Array.from(newFiles).filter(file => {
            const sizeMB = file.size / (1024 * 1024);
            return sizeMB <= maxSize;
        });

        const updatedFiles = multiple ? [...files, ...validFiles] : validFiles;
        setFiles(updatedFiles);
        onChange?.(updatedFiles);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const removeFile = (index) => {
        const updatedFiles = files.filter((_, i) => i !== index);
        setFiles(updatedFiles);
        onChange?.(updatedFiles);
    };

    const getFileIcon = (file) => {
        if (file.type.startsWith('image/')) return Image;
        return File;
    };

    return (
        <div className="file-upload-wrapper">
            {label && <label className="file-upload-label">{label}</label>}

            <div
                className={`file-drop-zone ${dragActive ? 'active' : ''} ${error ? 'has-error' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    multiple={multiple}
                    onChange={(e) => handleFiles(e.target.files)}
                    hidden
                />
                <Upload size={40} className="upload-icon" />
                <p className="upload-text">
                    <span>Click to upload</span> or drag and drop
                </p>
                <p className="upload-hint">
                    {accept || 'All files'} (Max {maxSize}MB)
                </p>
            </div>

            {files.length > 0 && (
                <div className="file-list">
                    {files.map((file, index) => {
                        const FileIcon = getFileIcon(file);
                        return (
                            <div key={index} className="file-item">
                                <FileIcon size={18} />
                                <span className="file-name">{file.name}</span>
                                <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                                <button className="file-remove" onClick={() => removeFile(index)}>
                                    <X size={16} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {(error || helperText) && (
                <span className={`file-helper ${error ? 'file-error' : ''}`}>
                    {error || helperText}
                </span>
            )}
        </div>
    );
}
