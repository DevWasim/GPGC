import './Table.css';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function Table({
    columns,
    data,
    onRowClick,
    emptyMessage = 'No data available',
    loading = false,
    pagination,
    className = '',
}) {
    if (loading) {
        return (
            <div className="table-loading">
                <div className="table-spinner"></div>
                <p>Loading data...</p>
            </div>
        );
    }

    return (
        <div className={`table-container ${className}`}>
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            {columns.map((col, index) => (
                                <th key={index} style={{ width: col.width }}>
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="table-empty">
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            data.map((row, rowIndex) => (
                                <tr
                                    key={row.id || rowIndex}
                                    onClick={() => onRowClick?.(row)}
                                    className={onRowClick ? 'clickable' : ''}
                                >
                                    {columns.map((col, colIndex) => (
                                        <td key={colIndex}>
                                            {col.render ? col.render(row) : row[col.accessor]}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {pagination && (
                <div className="table-pagination">
                    <span className="pagination-info">
                        Showing {pagination.from} to {pagination.to} of {pagination.total} entries
                    </span>
                    <div className="pagination-controls">
                        <button
                            onClick={() => pagination.onPageChange(1)}
                            disabled={pagination.currentPage === 1}
                            className="pagination-btn"
                        >
                            <ChevronsLeft size={16} />
                        </button>
                        <button
                            onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
                            disabled={pagination.currentPage === 1}
                            className="pagination-btn"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <span className="pagination-current">
                            Page {pagination.currentPage} of {pagination.totalPages}
                        </span>
                        <button
                            onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
                            disabled={pagination.currentPage === pagination.totalPages}
                            className="pagination-btn"
                        >
                            <ChevronRight size={16} />
                        </button>
                        <button
                            onClick={() => pagination.onPageChange(pagination.totalPages)}
                            disabled={pagination.currentPage === pagination.totalPages}
                            className="pagination-btn"
                        >
                            <ChevronsRight size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
