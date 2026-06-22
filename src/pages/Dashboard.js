// src/pages/Dashboard.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { getAllReports, getAllContracts } from '../services/api';
import { FileText, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const COLORS = { HIGH: '#f85149', MEDIUM: '#e3b341', LOW: '#3fb950' };

export default function Dashboard() {
    const [reports, setReports] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([getAllReports(), getAllContracts()])
            .then(([r, c]) => {
                setReports(r.data.reports || []);
                setContracts(c.data.contracts || []);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    // Stats
    const total = reports.length;
    const high = reports.filter(r => r.overall_risk === 'HIGH').length;
    const medium = reports.filter(r => r.overall_risk === 'MEDIUM').length;
    const low = reports.filter(r => r.overall_risk === 'LOW').length;

    // Pie data
    const pieData = [
        { name: 'HIGH', value: high },
        { name: 'MEDIUM', value: medium },
        { name: 'LOW', value: low },
    ].filter(d => d.value > 0);

    // Bar data — last 6 reports
    const barData = reports.slice(-6).map(r => ({
        name: r.report_filename?.replace('_report.json', '').slice(0, 12) || `#${r.id}`,
        HIGH: r.high_risk_count,
        MEDIUM: r.medium_risk_count,
        LOW: r.low_risk_count,
    }));

    if (loading) return (
        <div className="loading-center">
            <div className="spinner" />
            Loading dashboard...
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Overview of all analyzed contracts</p>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-label">Total Contracts</span>
                    <span className="stat-value accent">{total}</span>
                </div>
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

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, marginBottom: 28 }}>

                {/* Pie Chart */}
                <div className="card">
                    <h3 style={{ marginBottom: 20, fontSize: 16 }}>Risk Distribution</h3>
                    {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                                    dataKey="value" paddingAngle={3}>
                                    {pieData.map((entry) => (
                                        <Cell key={entry.name} fill={COLORS[entry.name]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8 }}
                                    labelStyle={{ color: '#e6edf3' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state" style={{ padding: 40 }}>
                            <p>No data yet</p>
                        </div>
                    )}
                    {/* Legend */}
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8 }}>
                        {Object.entries(COLORS).map(([k, v]) => (
                            <span key={k} style={{ fontSize: 12, color: v, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: v, display: 'inline-block' }} />
                                {k}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Bar Chart */}
                <div className="card">
                    <h3 style={{ marginBottom: 20, fontSize: 16 }}>Clause Risk per Contract</h3>
                    {barData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={barData} barSize={14}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                                <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 11 }} />
                                <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} />
                                <Tooltip
                                    contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8 }}
                                />
                                <Legend wrapperStyle={{ fontSize: 12 }} />
                                <Bar dataKey="HIGH" fill="#f85149" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="MEDIUM" fill="#e3b341" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="LOW" fill="#3fb950" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state" style={{ padding: 40 }}>
                            <p>Analyze a contract to see data</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Contracts Table */}
            <div className="card">
                <h3 style={{ marginBottom: 20, fontSize: 16 }}>Recent Contracts</h3>
                {contracts.length > 0 ? (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Filename</th>
                                    <th>Status</th>
                                    <th>Size</th>
                                    <th>Uploaded</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {contracts.slice(0, 8).map(c => (
                                    <tr key={c.id}>
                                        <td style={{ color: 'var(--text-muted)' }}>{c.id}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <FileText size={14} color="var(--accent)" />
                                                {c.filename}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge badge-${c.status === 'completed' ? 'LOW' : 'HIGH'}`}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)' }}>
                                            {c.file_size ? `${(c.file_size / 1024).toFixed(1)} KB` : '-'}
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                                            {new Date(c.uploaded_at).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <button className="btn-ghost" style={{ padding: '4px 12px', fontSize: 12 }}
                                                onClick={() => navigate(`/contract/${c.id}`)}>
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <FileText size={40} color="var(--text-muted)" />
                        <h3>No contracts yet</h3>
                        <p>Upload a PDF to get started</p>
                        <button className="btn-primary" style={{ marginTop: 16 }}
                            onClick={() => navigate('/analyze')}>
                            Analyze Contract
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}