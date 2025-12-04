import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Wrench, Trash2, Search, AlertCircle } from 'lucide-react';
import styles from '../styles/CustomerPage.module.css'; // Reusing styles for consistency

const WorkshopPage = () => {
    const { workshops, addWorkshop, removeWorkshop } = useData();
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (!name.trim()) {
                throw new Error('Nome da oficina é obrigatório');
            }

            addWorkshop({ name: name.trim() });
            setSuccess('Oficina cadastrada com sucesso!');
            setName('');
        } catch (err) {
            setError(err.message);
        }
    };

    const filteredWorkshops = workshops.filter(w =>
        w.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className={styles.container}>
            <div className="page-header">
                <h1 className="page-title">Gerenciar Oficinas</h1>
            </div>

            <div className={styles.grid}>
                {/* Registration Form */}
                <div className="card">
                    <div className={styles.cardHeader}>
                        <Wrench size={20} className={styles.icon} />
                        <h2>Nova Oficina</h2>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Nome da Oficina</label>
                            <input
                                type="text"
                                className="input-control"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Digite o nome da oficina"
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            Cadastrar Oficina
                        </button>
                    </form>

                    {error && (
                        <div className={`${styles.alert} ${styles.alertError}`}>
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className={`${styles.alert} ${styles.alertSuccess}`}>
                            {success}
                        </div>
                    )}
                </div>

                {/* Workshop List */}
                <div className="card">
                    <div className={styles.cardHeader}>
                        <div className={styles.headerTitle}>
                            <Search size={20} className={styles.icon} />
                            <h2>Oficinas Cadastradas ({workshops.length})</h2>
                        </div>
                    </div>

                    <div className="input-group">
                        <input
                            type="text"
                            className="input-control"
                            placeholder="Buscar oficina..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className={styles.listContainer}>
                        {filteredWorkshops.length === 0 ? (
                            <div className={styles.emptyState}>
                                Nenhuma oficina encontrada.
                            </div>
                        ) : (
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th style={{ width: '40px' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredWorkshops.map(workshop => (
                                        <tr key={workshop.id}>
                                            <td>
                                                <div className={styles.customerName}>{workshop.name}</div>
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() => {
                                                        if (window.confirm('Excluir esta oficina?')) {
                                                            removeWorkshop(workshop.id);
                                                        }
                                                    }}
                                                    className={styles.deleteBtn}
                                                    title="Excluir"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WorkshopPage;
