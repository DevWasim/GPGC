import { useState, useEffect } from 'react';
import { Search, Filter, Shield, Clock, Database, User } from 'lucide-react';
import { Button, Table, Alert } from '../../components';
import AdminService from '../../services/adminService';
import './Management.css';

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [error, setError] = useState(null);

    const fetchLogs = async (page = 1) => {
        try {
            setLoading(true);
            const data = await AdminService.getAuditLogs({ page, limit: 20 });
            setLogs(data.logs || []);
            setTotalPages(data.pagination?.pages || 1);
            setCurrentPage(data.pagination?.page || 1);
        } catch (err) {
            console.error('Failed to fetch logs', err);
            setError('Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs(currentPage);
    }, [currentPage]);

    const columns = [
        {
            header: 'Timestamp',
            accessor: 'created_at',
            render: (row) => (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Clock size={14} />
                    {new Date(row.created_at).toLocaleString()}
                </div>
            )
        },
        {
            header: 'Admin',
            accessor: 'admin',
            render: (row) => (
                <div className="flex items-center gap-2">
                    <User size={14} className="text-gray-400" />
                    <span>{row.admin?.name || 'Unknown'}</span>
                </div>
            )
        },
        {
            header: 'Action',
            accessor: 'action',
            render: (row) => <span className="font-medium text-slate-700">{row.action}</span>
        },
        {
            header: 'Entity',
            accessor: 'entity_type',
            render: (row) => (
                row.entity_type ? (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {row.entity_type} #{row.entity_id}
                    </span>
                ) : <span className="text-gray-400">-</span>
            )
        },
        {
            header: 'Details',
            accessor: 'details',
            render: (row) => (
                <div className="max-w-xs truncate text-xs text-gray-500 font-mono" title={JSON.stringify(row.details, null, 2)}>
                    {row.ip_address}
                </div>
            )
        }
    ];

    return (
        <div className="management-page">
            <div className="page-header">
                <div>
                    <h1>Audit Logs</h1>
                    <p className="flex items-center gap-2">
                        <Shield size={16} />
                        System Security & Action History
                    </p>
                </div>
            </div>

            {error && <Alert type="error" message={error} />}

            <div className="table-wrapper">
                <Table
                    columns={columns}
                    data={logs}
                    loading={loading}
                    pagination={{
                        currentPage: currentPage,
                        totalPages: totalPages,
                        onPageChange: (page) => setCurrentPage(page),
                    }}
                />
            </div>
        </div>
    );
}
