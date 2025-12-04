import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { PlusCircle, Camera, AlertCircle, CheckCircle } from 'lucide-react';
import styles from '../styles/NewClaimPage.module.css';

const NewClaimPage = () => {
    const navigate = useNavigate();
    const { customers, addClaim, addCustomer } = useData();
    const [formData, setFormData] = useState({
        salesperson: '',
        customerId: '',
        vehicleFamily: '',
        severity: 'Normal',
        platePhoto: null
    });

    // New customer modal state
    const [showNewCustomer, setShowNewCustomer] = useState(false);
    const [newCustomerData, setNewCustomerData] = useState({ type: 'PF', name: '', doc: '', phone: '' });

    const [error, setError] = useState('');
    const [previewUrl, setPreviewUrl] = useState(null);
    const fileInputRef = useRef(null);

    const salesPeople = ['Emerson', 'Adalberto', 'Pedrotti'];
    const vehicleFamilies = [
        'Graneleiro', 'Basculante', 'Sider', 'Furgão',
        'Porta Conteiner', 'Carrega Tudo', 'Florestal', 'Tanque'
    ];
    const severities = ['Leve', 'Normal', 'Urgente'];

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, platePhoto: reader.result }));
                setPreviewUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        try {
            if (!formData.salesperson || !formData.customerId || !formData.vehicleFamily) {
                throw new Error('Por favor, preencha todos os campos obrigatórios.');
            }

            addClaim({
                ...formData,
                customerName: customers.find(c => c.id === formData.customerId)?.name
            });

            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleNewCustomerSubmit = (e) => {
        e.preventDefault();
        try {
            if (!newCustomerData.name || !newCustomerData.phone) throw new Error('Nome e Telefone são obrigatórios');
            addCustomer(newCustomerData);
            setShowNewCustomer(false);
            setNewCustomerData({ type: 'PF', name: '', doc: '', phone: '' });
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className={styles.container}>
            <div className="page-header">
                <h1 className="page-title">Nova Ocorrência</h1>
            </div>

            <div className={styles.content}>
                <form onSubmit={handleSubmit} className="card">
                    <div className={styles.formGrid}>
                        {/* Vendedor */}
                        <div className="input-group">
                            <label>Vendedor *</label>
                            <select
                                className="input-control"
                                value={formData.salesperson}
                                onChange={e => setFormData({ ...formData, salesperson: e.target.value })}
                            >
                                <option value="">Selecione...</option>
                                {salesPeople.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>

                        {/* Cliente */}
                        <div className="input-group">
                            <label>Cliente *</label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <select
                                    className="input-control"
                                    value={formData.customerId}
                                    onChange={e => setFormData({ ...formData, customerId: e.target.value })}
                                >
                                    <option value="">Selecione...</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} ({c.doc})</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setShowNewCustomer(true)}
                                    title="Novo Cliente"
                                >
                                    <PlusCircle size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Família do Veículo */}
                        <div className="input-group">
                            <label>Família do Veículo *</label>
                            <select
                                className="input-control"
                                value={formData.vehicleFamily}
                                onChange={e => setFormData({ ...formData, vehicleFamily: e.target.value })}
                            >
                                <option value="">Selecione...</option>
                                {vehicleFamilies.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </div>

                        {/* Gravidade */}
                        <div className="input-group">
                            <label>Gravidade</label>
                            <div className={styles.severityOptions}>
                                {severities.map(s => (
                                    <label
                                        key={s}
                                        className={`${styles.severityOption} ${formData.severity === s ? styles.selected : ''} ${styles[s.toLowerCase()]}`}
                                    >
                                        <input
                                            type="radio"
                                            name="severity"
                                            value={s}
                                            checked={formData.severity === s}
                                            onChange={e => setFormData({ ...formData, severity: e.target.value })}
                                            style={{ display: 'none' }}
                                        />
                                        {s}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Plaqueta Photo */}
                    <div className="input-group">
                        <label>Foto da Plaqueta</label>
                        <div
                            className={styles.photoUpload}
                            onClick={() => fileInputRef.current.click()}
                        >
                            {previewUrl ? (
                                <img src={previewUrl} alt="Plaqueta" className={styles.previewImage} />
                            ) : (
                                <div className={styles.uploadPlaceholder}>
                                    <Camera size={32} />
                                    <span>Clique para tirar/carregar foto</span>
                                </div>
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                onChange={handlePhotoUpload}
                                style={{ display: 'none' }}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className={`${styles.alert} ${styles.alertError}`}>
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <div className={styles.actions}>
                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => navigate('/')}
                        >
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Abrir Ocorrência
                        </button>
                    </div>
                </form>
            </div>

            {/* Simple Modal for New Customer */}
            {showNewCustomer && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <h3>Novo Cliente Rápido</h3>
                        <form onSubmit={handleNewCustomerSubmit}>
                            <div className="input-group">
                                <label>Nome</label>
                                <input
                                    required
                                    className="input-control"
                                    value={newCustomerData.name}
                                    onChange={e => setNewCustomerData({ ...newCustomerData, name: e.target.value })}
                                />
                            </div>
                            <div className="input-group">
                                <label>Telefone</label>
                                <input
                                    required
                                    className="input-control"
                                    value={newCustomerData.phone}
                                    onChange={e => setNewCustomerData({ ...newCustomerData, phone: e.target.value })}
                                    placeholder="(00) 00000-0000"
                                />
                            </div>
                            <div className={styles.modalActions}>
                                <button type="button" className="btn btn-outline" onClick={() => setShowNewCustomer(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">Salvar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NewClaimPage;
