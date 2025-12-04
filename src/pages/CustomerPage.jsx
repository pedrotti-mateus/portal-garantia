import React, { useState, useRef } from 'react';
import { useData } from '../contexts/DataContext';
import { parseCustomerExcel } from '../utils/excel';
import { Trash2, Upload, UserPlus, Search, FileSpreadsheet, AlertCircle, Edit } from 'lucide-react';
import styles from '../styles/CustomerPage.module.css';

const CustomerPage = () => {
    const { customers, addCustomer, addCustomers, removeCustomer, clearCustomers, updateCustomer } = useData();
    const [formData, setFormData] = useState({
        type: 'PF',
        name: '',
        doc: '',
        phone: ''
    });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const fileInputRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (!formData.name) {
                throw new Error('Nome é obrigatório');
            }

            if (editingId) {
                updateCustomer(editingId, formData);
                setSuccess('Cliente atualizado com sucesso!');
                setEditingId(null);
            } else {
                addCustomer(formData);
                setSuccess('Cliente cadastrado com sucesso!');
            }
            setFormData({ type: 'PF', name: '', doc: '', phone: '' });
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEdit = (customer) => {
        setFormData({
            type: customer.type,
            name: customer.name,
            doc: customer.doc || '',
            phone: customer.phone || ''
        });
        setEditingId(customer.id);
        setError('');
        setSuccess('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setFormData({ type: 'PF', name: '', doc: '', phone: '' });
        setEditingId(null);
        setError('');
        setSuccess('');
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setError('');
            setSuccess('');
            const newCustomers = await parseCustomerExcel(file);
            const addedCount = addCustomers(newCustomers);
            setSuccess(`${addedCount} clientes importados com sucesso!`);
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err) {
            setError('Erro ao processar arquivo: ' + err.message);
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.doc && c.doc.includes(searchTerm))
    );

    return (
        <div className={styles.container}>
            <div className="page-header">
                <h1 className="page-title">Gerenciar Clientes</h1>
            </div>

            <div className={styles.grid}>
                {/* Registration Form */}
                <div className="card">
                    <div className={styles.cardHeader}>
                        <UserPlus size={20} className={styles.icon} />
                        <h2>{editingId ? 'Editar Cliente' : 'Novo Cliente'}</h2>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Tipo de Pessoa</label>
                            <div className={styles.radioGroup}>
                                <label>
                                    <input
                                        type="radio"
                                        name="type"
                                        value="PF"
                                        checked={formData.type === 'PF'}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    /> Pessoa Física
                                </label>
                                <label>
                                    <input
                                        type="radio"
                                        name="type"
                                        value="PJ"
                                        checked={formData.type === 'PJ'}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    /> Pessoa Jurídica
                                </label>
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Nome / Razão Social</label>
                            <input
                                type="text"
                                className="input-control"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Digite o nome completo"
                            />
                        </div>

                        <div className="input-group">
                            <label>{formData.type === 'PF' ? 'CPF' : 'CNPJ'}</label>
                            <input
                                type="text"
                                className="input-control"
                                value={formData.doc}
                                onChange={e => setFormData({ ...formData, doc: e.target.value })}
                                placeholder={formData.type === 'PF' ? '000.000.000-00' : '00.000.000/0000-00'}
                            />
                        </div>

                        <div className="input-group">
                            <label>Telefone</label>
                            <input
                                type="text"
                                className="input-control"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="(00) 00000-0000"
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {editingId && (
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={handleCancelEdit}>
                                    Cancelar
                                </button>
                            )}
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                {editingId ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                            </button>
                        </div>
                    </form>

                    {!editingId && (
                        <>
                            <div className={styles.divider}>
                                <span>OU</span>
                            </div>

                            <div className={styles.uploadSection}>
                                <input
                                    type="file"
                                    accept=".xlsx, .xls"
                                    onChange={handleFileUpload}
                                    style={{ display: 'none' }}
                                    ref={fileInputRef}
                                />
                                <button
                                    className="btn btn-outline"
                                    style={{ width: '100%' }}
                                    onClick={() => fileInputRef.current.click()}
                                >
                                    <FileSpreadsheet size={18} />
                                    Importar Excel
                                </button>
                                <small className={styles.helpText}>
                                    Colunas: Tipo; Razão Social/Nome; CNPJ/CPF; Telefone
                                </small>
                            </div>
                        </>
                    )}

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

                {/* Customer List */}
                <div className="card">
                    <div className={styles.cardHeader}>
                        <div className={styles.headerTitle}>
                            <Search size={20} className={styles.icon} />
                            <h2>Clientes Cadastrados ({customers.length})</h2>
                        </div>
                        {customers.length > 0 && (
                            <button
                                onClick={() => {
                                    if (window.confirm('Tem certeza que deseja apagar TODOS os clientes sem ocorrências?')) {
                                        clearCustomers();
                                    }
                                }}
                                className="btn btn-danger"
                                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                            >
                                Limpar Lista
                            </button>
                        )}
                    </div>

                    <div className="input-group">
                        <input
                            type="text"
                            className="input-control"
                            placeholder="Buscar por nome ou CPF/CNPJ..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className={styles.listContainer}>
                        {filteredCustomers.length === 0 ? (
                            <div className={styles.emptyState}>
                                Nenhum cliente encontrado.
                            </div>
                        ) : (
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Documento</th>
                                        <th>Telefone</th>
                                        <th style={{ width: '80px' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCustomers.map(customer => (
                                        <tr key={customer.id}>
                                            <td>
                                                <div className={styles.customerName}>{customer.name}</div>
                                                <div className={styles.customerType}>{customer.type}</div>
                                            </td>
                                            <td>{customer.doc || '-'}</td>
                                            <td>{customer.phone || '-'}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.25rem' }}>
                                                    <button
                                                        onClick={() => handleEdit(customer)}
                                                        className={styles.editBtn}
                                                        title="Editar"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (window.confirm('Excluir este cliente?')) {
                                                                try {
                                                                    removeCustomer(customer.id);
                                                                } catch (e) {
                                                                    alert(e.message);
                                                                }
                                                            }
                                                        }}
                                                        className={styles.deleteBtn}
                                                        title="Excluir"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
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

export default CustomerPage;
