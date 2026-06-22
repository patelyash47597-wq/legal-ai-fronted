// src/pages/History.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllContracts } from '../services/api';
import { FileText, ChevronRight, AlertTriangle } from 'lucide-react';

export default function History() {
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        getAllContracts()
            .then(r => setContracts(r.data.contracts || []))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const filtered = contracts.filter(c =>
        c.filename.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return (
        <div className="loading-center">
            <div className="spinner" />
            Loading history...
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1>Contract History</h1>
                <p>All previously analyzed contracts</p>
            </div>

            {/* Search */}
            <div style={{ marginBottom: 20 }}>
                <input
                    type="text"
                    placeholder="Search by filename..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{
                        width: '100%', maxWidth: 400,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 8, padding: '10px 14px',
                        color: 'var(--text-primary)', fontSize: 14,
                        outline: 'none'
                    }}
                />
            </div>

            {filtered.length > 0 ? (
                <div className="card" style={{ padding: 0 }}>
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Filename</th>
                                <th>Status</th>
                                <th>Size</th>
                                <th>Uploaded At</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(c => (
                                <tr key={c.id} style={{ cursor: 'pointer' }}
                                    onClick={() => navigate(`/contract/${c.id}`)}>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>#{c.id}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <FileText size={14} color="var(--accent)" />
                                            <span style={{ fontWeight: 500 }}>{c.filename}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge ${c.status === 'completed' ? 'badge-LOW' : 'badge-HIGH'}`}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                                        {c.file_size ? `${(c.file_size / 1024).toFixed(1)} KB` : '-'}
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                                        {new Date(c.uploaded_at).toLocaleString()}
                                    </td>
                                    <td>
                                        <ChevronRight size={16} color="var(--text-muted)" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="empty-state card">
                    <FileText size={40} color="var(--text-muted)" />
                    <h3>{search ? 'No results found' : 'No contracts yet'}</h3>
                    <p>{search ? 'Try a different search term' : 'Analyze a contract to see history'}</p>
                </div>
            )}
        </div>
    );
}