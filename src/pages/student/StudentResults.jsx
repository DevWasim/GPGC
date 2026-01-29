import { useState } from 'react';
import { Download, TrendingUp, Award } from 'lucide-react';
import { Card, Button, Select, Table } from '../../components';
import { mockResults } from '../../data/mockData';
import './StudentPages.css';

export default function StudentResults() {
    const [selectedType, setSelectedType] = useState('all');

    const results = mockResults;

    const typeOptions = [
        { value: 'all', label: 'All Results' },
        { value: 'midterm', label: 'Mid Term' },
        { value: 'quiz', label: 'Quizzes' },
        { value: 'assignment', label: 'Assignments' },
        { value: 'final', label: 'Final Term' },
    ];

    const filteredResults = selectedType === 'all'
        ? results
        : results.filter(r => r.type === selectedType);

    const columns = [
        { header: 'Subject', accessor: 'subject' },
        {
            header: 'Type',
            accessor: 'type',
            render: (row) => <span className={`type-badge ${row.type}`}>{row.type}</span>
        },
        { header: 'Marks Obtained', accessor: 'obtained' },
        { header: 'Total Marks', accessor: 'total' },
        {
            header: 'Percentage',
            accessor: 'percentage',
            render: (row) => <span>{Math.round((row.obtained / row.total) * 100)}%</span>
        },
        {
            header: 'Grade',
            accessor: 'grade',
            render: (row) => <span className={`grade-badge grade-${row.grade}`}>{row.grade}</span>
        },
    ];

    // Calculate summary
    const totalObtained = results.reduce((sum, r) => sum + r.obtained, 0);
    const totalMarks = results.reduce((sum, r) => sum + r.total, 0);
    const overallPercentage = Math.round((totalObtained / totalMarks) * 100);

    return (
        <div className="student-page">
            <div className="page-header">
                <div>
                    <h1>Results & Marks</h1>
                    <p>View your academic performance</p>
                </div>
                <Button variant="outline" icon={Download}>Download Report</Button>
            </div>

            <div className="results-summary">
                <Card className="summary-card">
                    <div className="summary-icon"><TrendingUp size={24} /></div>
                    <div className="summary-content">
                        <span className="summary-value">{overallPercentage}%</span>
                        <span className="summary-label">Overall Percentage</span>
                    </div>
                </Card>
                <Card className="summary-card">
                    <div className="summary-icon"><Award size={24} /></div>
                    <div className="summary-content">
                        <span className="summary-value">{overallPercentage >= 80 ? 'A' : overallPercentage >= 60 ? 'B' : 'C'}</span>
                        <span className="summary-label">Overall Grade</span>
                    </div>
                </Card>
                <Card className="summary-card">
                    <div className="summary-icon total">
                        <span>{totalObtained}/{totalMarks}</span>
                    </div>
                    <div className="summary-content">
                        <span className="summary-label">Total Marks</span>
                    </div>
                </Card>
            </div>

            <Card className="results-table-card">
                <div className="table-header">
                    <h3>Detailed Results</h3>
                    <Select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        options={typeOptions}
                    />
                </div>
                <Table
                    columns={columns}
                    data={filteredResults}
                    emptyMessage="No results found"
                />
            </Card>
        </div>
    );
}
