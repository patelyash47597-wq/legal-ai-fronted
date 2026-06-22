// src/pages/ContractDetail.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getContractResults } from '../services/api';
import { ArrowLeft, FileText } from 'lucide-react';

export default function ContractDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState({});
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        getContractResults(id)
            .then(r => setData(r.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [id]);

    const toggle = (i) => setExpanded(p => ({ ...p, [i]: !p[i] }));

    if (loading) return (
        <div className="loading-center">
            <div className="spinner" />
            Loading contract...
        </div>
    );

    if (!data) return (
        <div className="empty-state">
            <h3>Contract not found</h3>
            <button className="btn-primary" style={{ marginTop: 16 }}
                onClick={() => navigate('/history')}>Back to History</button>
        </div>
    );

    const filtered = data.results?.filter(r =>
        filter === 'ALL' ? true : r.risk_level === filter
    ) || [];

    const high = data.results?.filter(r => r.risk_level === 'HIGH').length || 0;
    const medium = data.results?.filter(r => r.risk_level === 'MEDIUM').length || 0;
    const low = data.results?.filter(r => r.risk_level === 'LOW').length || 0;

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <button className="btn-ghost" style={{ padding: '8px 12px' }}
                    onClick={() => navigate('/history')}>
                    <ArrowLeft size={16} />
                </button>
                <div>
                    <h1 style={{ fontSize: 22, fontFamily: 'DM Serif Display' }}>
                        <FileText size={20} color="var(--accent)" style={{ marginRight: 8, verticalAlign: 'middle' }} />
                        {data.filename}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>
                        Contract ID #{id} — {data.total} clauses analyzed
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                <div className="stat-card">
                    <span className="stat-label">High Risk</span>
                    <span className="stat-value red">{high}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Medium Risk</span>
                    <span className="stat-value yellow">{medium}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Low Risk</span>
                    <span className="stat-value green">{low}</span>
                </div>
            </div>

            {/* Filter */}
            <div style={{ display: 'flex', gap: 8, margin: '20px 0' }}>
                {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(f => (
                    <button key={f}
                        onClick={() => setFilter(f)}
                        style={{
                            padding: '6px 16px', borderRadius: 20, fontSize: 13,
                            border: '1px solid var(--border)', cursor: 'pointer',
                            background: filter === f ? 'var(--accent-dim)' : 'var(--bg-card)',
                            color: filter === f ? 'var(--accent)' : 'var(--text-secondary)',
                            borderColor: filter === f ? 'var(--accent)' : 'var(--border)',
                        }}>
                        {f} {f !== 'ALL' && `(${f === 'HIGH' ? high : f === 'MEDIUM' ? medium : low})`}
                    </button>
                ))}
            </div>

            {/* Clauses */}
            {filtered.map((clause, i) => (
                <div key={i} className={`clause-card ${clause.risk_level}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <span className={`badge badge-${clause.risk_level}`}>{clause.risk_level}</span>
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{clause.clause_type}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)', alignItems: 'center' }}>
                            <span>Sim: <b style={{ color: 'var(--text-secondary)' }}>{(clause.similarity_score * 100).toFixed(1)}%</b></span>
                            <span>Anomaly: <b style={{ color: 'var(--text-secondary)' }}>{(clause.anomaly_score * 100).toFixed(1)}%</b></span>
                            <button onClick={() => toggle(i)}
                                style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: 12 }}>
                                {expanded[i] ? 'Hide ▲' : 'Details ▼'}
                            </button>
                        </div>
                    </div>

                    <p className="clause-text">{clause.contract_clause?.slice(0, 200)}...</p>

                    {expanded[i] && (
                        <div>
                            <p className="clause-text">{clause.contract_clause}</p>
                            {clause.ai_explanation && (
                                <>
                                    <div style={{ fontSize: 12, color: 'var(--accent)', margin: '12px 0 6px' }}>🤖 AI Explanation:</div>
                                    <div className="explanation">{clause.ai_explanation}</div>
                                </>
                            )}
                            {clause.matched_standard_clause && (
                                <>
                                    <div style={{ fontSize: 12, color: 'var(--green)', margin: '12px 0 6px' }}>✅ Standard Clause:</div>
                                    <div className="explanation" style={{ borderLeft: '2px solid var(--green)' }}>
                                        {clause.matched_standard_clause}
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}