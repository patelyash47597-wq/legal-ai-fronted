// src/pages/Analyze.js
import React, { useState, useRef } from 'react';
import { analyzeContract } from '../services/api';
import { Upload, FileText, CheckCircle, Loader, AlertCircle } from 'lucide-react';

const STEPS = [
    { id: 1, label: '📄 Parse PDF' },
    { id: 2, label: '✂️  Extract Clauses' },
    { id: 3, label: '🔍 Risk Analysis' },
    { id: 4, label: '🤖 AI Explanation' },
    { id: 5, label: '💾 Save to MySQL' },
];

export default function Analyze() {
    const [file, setFile] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [expanded, setExpanded] = useState({});
    const fileRef = useRef();

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files[0];
        if (f?.type === 'application/pdf') setFile(f);
    };

    const handleAnalyze = async () => {
        if (!file) return;
        setLoading(true);
        setError(null);
        setResult(null);
        setCurrentStep(0);

        // Simulate step progress
        for (let i = 1; i <= 5; i++) {
            await new Promise(r => setTimeout(r, i === 3 ? 2000 : 800));
            setCurrentStep(i);
        }

        try {
            const data = await analyzeContract(file);
            setResult(data);
        } catch (e) {
            setError(e.response?.data?.detail || e.message);
        } finally {
            setLoading(false);
        }
    };

    const toggle = (i) => setExpanded(prev => ({ ...prev, [i]: !prev[i] }));

    return (
        <div>
            <div className="page-header">
                <h1>Analyze Contract</h1>
                <p>Upload a PDF contract and run the full AI risk analysis pipeline</p>
            </div>

            {/* Upload Zone */}
            {!result && (
                <div
                    className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileRef.current.click()}
                >
                    <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }}
                        onChange={e => setFile(e.target.files[0])} />
                    <Upload size={40} color="var(--accent)" />
                    <h3>{file ? file.name : 'Drop PDF here or click to upload'}</h3>
                    <p>{file
                        ? `${(file.size / 1024).toFixed(1)} KB — Ready to analyze`
                        : 'Supports text-based PDF contracts up to 20MB'
                    }</p>
                </div>
            )}

            {/* Analyze Button */}
            {file && !result && (
                <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
                    <button className="btn-primary" onClick={handleAnalyze} disabled={loading}>
                        {loading ? 'Analyzing...' : '🚀 Run Analysis'}
                    </button>
                    {!loading && (
                        <button className="btn-ghost" onClick={() => { setFile(null); setCurrentStep(0); }}>
                            Clear
                        </button>
                    )}
                </div>
            )}

            {/* Progress Steps */}
            {loading && (
                <div className="progress-steps" style={{ marginTop: 24 }}>
                    {STEPS.map(s => (
                        <div key={s.id}
                            className={`step ${s.id < currentStep ? 'done' : s.id === currentStep ? 'active' : 'pending'}`}>
                            {s.id < currentStep
                                ? <CheckCircle size={14} />
                                : s.id === currentStep
                                    ? <div className="spinner" style={{ width: 14, height: 14 }} />
                                    : <span style={{ width: 14 }} />
                            }
                            {s.label}
                        </div>
                    ))}
                </div>
            )}

            {/* Error */}
            {error && (
                <div style={{
                    marginTop: 20, padding: '16px 20px', background: 'var(--red-dim)',
                    border: '1px solid var(--red)', borderRadius: 10, color: 'var(--red)',
                    display: 'flex', gap: 10, alignItems: 'flex-start'
                }}>
                    <AlertCircle size={18} style={{ marginTop: 1, flexShrink: 0 }} />
                    <div>
                        <strong>Analysis Failed</strong>
                        <p style={{ fontSize: 13, marginTop: 4 }}>{error}</p>
                    </div>
                </div>
            )}

            {/* Results */}
            {result && (
                <div>
                    {/* Summary Cards */}
                    <div className="stats-grid" style={{ marginTop: 0 }}>
                        <div className="stat-card">
                            <span className="stat-label">Total Clauses</span>
                            <span className="stat-value accent">{result.total_clauses}</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-label">High Risk</span>
                            <span className="stat-value red">{result.high_risk_count}</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-label">Medium Risk</span>
                            <span className="stat-value yellow">{result.medium_risk_count}</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-label">Overall Risk</span>
                            <span className={`stat-value ${result.overall_risk === 'HIGH' ? 'red' : result.overall_risk === 'MEDIUM' ? 'yellow' : 'green'}`}>
                                {result.overall_risk}
                            </span>
                        </div>
                    </div>

                    {/* Clause List */}
                    <div className="card" style={{ marginTop: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3 style={{ fontSize: 16 }}>Clause Analysis ({result.clauses?.length})</h3>
                            <button className="btn-ghost" style={{ fontSize: 12 }}
                                onClick={() => { setResult(null); setFile(null); setCurrentStep(0); }}>
                                Analyze Another
                            </button>
                        </div>

                        {result.clauses
                            ?.sort((a, b) => {
                                const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
                                return order[a.risk_level] - order[b.risk_level];
                            })
                            .map((clause, i) => (
                                <div key={i} className={`clause-card ${clause.risk_level}`}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                            <span className={`badge badge-${clause.risk_level}`}>{clause.risk_level}</span>
                                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{clause.clause_type}</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                                            <span>Similarity: <b style={{ color: 'var(--text-secondary)' }}>{(clause.similarity_score * 100).toFixed(1)}%</b></span>
                                            <span>Anomaly: <b style={{ color: 'var(--text-secondary)' }}>{(clause.anomaly_score * 100).toFixed(1)}%</b></span>
                                            <button onClick={() => toggle(i)}
                                                style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: 12 }}>
                                                {expanded[i] ? 'Hide ▲' : 'Details ▼'}
                                            </button>
                                        </div>
                                    </div>

                                    <p className="clause-text">{clause.contract_clause?.slice(0, 180)}...</p>

                                    {expanded[i] && (
                                        <div>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Full Clause:</div>
                                            <p className="clause-text">{clause.contract_clause}</p>
                                            {clause.ai_explanation && (
                                                <>
                                                    <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 12, marginBottom: 6 }}>🤖 AI Explanation:</div>
                                                    <div className="explanation">{clause.ai_explanation}</div>
                                                </>
                                            )}
                                            {clause.matched_standard_clause && (
                                                <>
                                                    <div style={{ fontSize: 12, color: 'var(--green)', marginTop: 12, marginBottom: 6 }}>✅ Standard Clause:</div>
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
                </div>
            )}
        </div>
    );
}