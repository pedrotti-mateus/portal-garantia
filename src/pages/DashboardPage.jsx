import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { Clock, AlertTriangle, CheckCircle, Search, Calendar, Wrench } from 'lucide-react';
import styles from '../styles/DashboardPage.module.css';

const DashboardPage = () => {
    const { claims, workshops, updateClaim } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Status Definitions
    const statusOptions = [
        { value: 'nao_atendido', label: 'Não Atendido' },
        { value: 'atendido_nao_agendado', label: 'Atendido (Não Agendado)' },
        { value: 'atendido_agendado', label: 'Atendido (Agendado)' },
        { value: 'resolvido', label: 'Resolvido' }
    ];

    // SLA Calculation Logic
    const getSLAStatus = (claim) => {
        if (claim.status === 'resolvido') return 'green';

        const now = new Date();
        const created = new Date(claim.createdAt);
        const hoursSinceCreation = (now - created) / (1000 * 60 * 60);

        if (claim.status === 'nao_atendido') {
            // Red if > 4 hours
            return hoursSinceCreation > 4 ? 'red' : 'green';
        }

        if (claim.status === 'atendido_nao_agendado') {
            // Red if > 24 hours (from creation or status change? Assuming from creation based on prompt "permanecer por no máximo")
            // Prompt says: "Pode permanecer por no máximo 24 horas". Usually means time in that status.
            // Let's check the history to see when it entered this status.
            const statusEntry = claim.statusHistory?.find(h => h.status === 'atendido_nao_agendado');
            const statusDate = statusEntry ? new Date(statusEntry.date) : created;
            const hoursInStatus = (now - statusDate) / (1000 * 60 * 60);
            return hoursInStatus > 24 ? 'red' : 'green';
        }

        if (claim.status === 'atendido_agendado') {
            if (!claim.scheduledDate) return 'red'; // Should have a date
            const scheduled = new Date(claim.scheduledDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            scheduled.setHours(0, 0, 0, 0);

            if (scheduled < today) return 'red'; // Past date
            if (scheduled.getTime() === today.getTime()) return 'yellow'; // Today
            return 'green'; // Future
        }

        return 'green';
    };

    const filteredClaims = claims.filter(c => {
        const matchesSearch =
            c.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.salesperson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.vehicleFamily?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'all' || c.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className={styles.container}>
            <div className="page-header">
                <h1 className="page-title">Painel de Acompanhamento</h1>
                <div className={styles.filters}>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                        <select
                            className="input-control"
                            value={filterStatus}
                            onChange={e => setFilterStatus(e.target.value)}
                        >
                            <option value="all">Todos os Status</option>
                            {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                    </div>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                        <input
                            type="text"
                            className="input-control"
                            placeholder="Buscar..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className={styles.tableCard}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th style={{ width: '50px' }}>SLA</th>
                            <th>Data</th>
                            <th>Vendedor</th>
                            <th>Cliente</th>
                            <th>Veículo</th>
                            <th>Gravidade</th>
                            <th>Status</th>
                            <th>Agendamento</th>
                            <th>Oficina</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClaims.map(claim => {
                            const slaColor = getSLAStatus(claim);
                            return (
                                <tr key={claim.id}>
                                    <td>
                                        <div className={`${styles.slaIndicator} ${styles[slaColor]}`} title={`SLA: ${slaColor}`}></div>
                                    </td>
                                    <td>{new Date(claim.createdAt).toLocaleDateString()}</td>
                                    <td>{claim.salesperson}</td>
                                    <td>{claim.customerName}</td>
                                    <td>{claim.vehicleFamily}</td>
                                    <td>
                                        <span className={`badge badge-${claim.severity === 'Urgente' ? 'danger' : claim.severity === 'Normal' ? 'warning' : 'success'}`}>
                                            {claim.severity}
                                        </span>
                                    </td>
                                    <td>
                                        <select
                                            className={styles.tableSelect}
                                            value={claim.status}
                                            onChange={(e) => updateClaim(claim.id, { status: e.target.value })}
                                        >
                                            {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </select>
                                    </td>
                                    <td>
                                        <input
                                            type="date"
                                            className={styles.tableInput}
                                            value={claim.scheduledDate || ''}
                                            onChange={(e) => updateClaim(claim.id, { scheduledDate: e.target.value })}
                                            disabled={claim.status === 'nao_atendido' || claim.status === 'resolvido'}
                                        />
                                    </td>
                                    <td>
                                        <select
                                            className={styles.tableSelect}
                                            value={claim.workshopId || ''}
                                            onChange={(e) => updateClaim(claim.id, { workshopId: e.target.value })}
                                            disabled={claim.status === 'resolvido'}
                                        >
                                            <option value="">Selecione...</option>
                                            {workshops.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                        </select>
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredClaims.length === 0 && (
                            <tr>
                                <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                    Nenhuma ocorrência encontrada.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DashboardPage;
