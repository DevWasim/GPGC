import { useState, useEffect } from 'react';
import { Download, TrendingUp, Award, Loader2 } from 'lucide-react';
import { Card, Button, Select, Table } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './StudentPages.css';

export default function StudentResults() {
    const { user } = useAuth();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        try {
            setLoading(true);
            const response = await api.get('/student/results');
            if (response.data.success) {
                setResults(response.data.data.results || []);
            }
        } catch (err) {
            setError('Failed to load results');
            console.error('Error fetching results:', err);
        } finally {
            setLoading(false);
        }
    };

    const calculateGrade = (percentage) => {
        if (percentage >= 90) return 'A+';
        if (percentage >= 85) return 'A';
        if (percentage >= 80) return 'A-';
        if (percentage >= 75) return 'B+';
        if (percentage >= 70) return 'B';
        if (percentage >= 65) return 'B-';
        if (percentage >= 60) return 'C+';
        if (percentage >= 55) return 'C';
        if (percentage >= 50) return 'C-';
        if (percentage >= 45) return 'D';
        return 'F';
    };

    // Process results for display
    const processedResults = results.map(r => {
        const midTerm = parseFloat(r.mid_term_marks) || 0;
        const assignment = parseFloat(r.assignment_marks) || 0;
        const final = parseFloat(r.final_marks) || 0;
        const total = midTerm + assignment + final;
        const percentage = Math.round(total);
        return {
            id: r.id,
            subject: r.subject?.name || 'Unknown Subject',
            midTermMarks: midTerm,
            assignmentMarks: assignment,
            finalMarks: final,
            total: total,
            maxTotal: 100,
            percentage: percentage,
            grade: r.grade || calculateGrade(percentage),
        };
    });

    const columns = [
        { header: 'Subject', accessor: 'subject' },
        { header: 'Mid Term', accessor: 'midTermMarks' },
        { header: 'Assignment', accessor: 'assignmentMarks' },
        { header: 'Final', accessor: 'finalMarks' },
        {
            header: 'Total',
            accessor: 'total',
            render: (row) => <span>{row.total}/{row.maxTotal}</span>
        },
        {
            header: 'Grade',
            accessor: 'grade',
            render: (row) => <span className={`grade-badge grade-${row.grade?.charAt(0)}`}>{row.grade}</span>
        },
    ];

    // Calculate summary
    const totalObtained = processedResults.reduce((sum, r) => sum + r.total, 0);
    const totalMarks = processedResults.length * 100;
    const overallPercentage = totalMarks > 0 ? Math.round((totalObtained / totalMarks) * 100) : 0;
    const overallGrade = calculateGrade(overallPercentage);

    if (loading) {
        return (
            <div className="student-page">
                <div className="loading-container">
                    <Loader2 className="spin" size={32} />
                    <p>Loading results...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="student-page">
            <div className="page-header">
                <div>
                    <h1>Results & Marks</h1>
                    <p>View your academic performance</p>
                </div>
                <Button variant="outline" icon={Download}>Download Report</Button>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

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
                        <span className="summary-value">{overallGrade}</span>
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
                    <span className="results-count">{processedResults.length} subjects</span>
                </div>
                {processedResults.length === 0 ? (
                    <div className="empty-state">
                        <p>No results available yet</p>
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        data={processedResults}
                        emptyMessage="No results found"
                    />
                )}
            </Card>
        </div>
    );
}
