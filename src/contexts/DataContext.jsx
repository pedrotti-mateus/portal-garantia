import React, { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};

export const DataProvider = ({ children }) => {
    // Initial state from localStorage or empty arrays
    const [customers, setCustomers] = useState(() => {
        const saved = localStorage.getItem('customers');
        return saved ? JSON.parse(saved) : [];
    });

    const [workshops, setWorkshops] = useState(() => {
        const saved = localStorage.getItem('workshops');
        return saved ? JSON.parse(saved) : [];
    });

    const [claims, setClaims] = useState(() => {
        const saved = localStorage.getItem('claims');
        return saved ? JSON.parse(saved) : [];
    });

    // Persist to localStorage whenever state changes
    useEffect(() => {
        localStorage.setItem('customers', JSON.stringify(customers));
    }, [customers]);

    useEffect(() => {
        localStorage.setItem('workshops', JSON.stringify(workshops));
    }, [workshops]);

    useEffect(() => {
        localStorage.setItem('claims', JSON.stringify(claims));
    }, [claims]);

    // Customer Actions
    const addCustomer = (customer) => {
        // Check for duplicates (CPF/CNPJ) only if doc is provided
        if (customer.doc && customers.some(c => c.doc === customer.doc)) {
            throw new Error('Cliente já cadastrado com este CPF/CNPJ');
        }
        setCustomers(prev => [...prev, { ...customer, id: crypto.randomUUID() }]);
    };

    const updateCustomer = (id, updates) => {
        // Check for duplicates if updating doc
        if (updates.doc && customers.some(c => c.doc === updates.doc && c.id !== id)) {
            throw new Error('Já existe outro cliente com este CPF/CNPJ');
        }

        setCustomers(prev => prev.map(c => {
            if (c.id !== id) return c;
            return { ...c, ...updates };
        }));
    };

    const addCustomers = (newCustomers) => {
        // Filter out duplicates based on doc (CPF/CNPJ)
        const uniqueNew = newCustomers.filter(nc => !customers.some(c => c.doc === nc.doc));
        if (uniqueNew.length === 0) return 0;

        const withIds = uniqueNew.map(c => ({ ...c, id: crypto.randomUUID() }));
        setCustomers(prev => [...prev, ...withIds]);
        return uniqueNew.length;
    };

    const removeCustomer = (id) => {
        // Check if customer has claims
        if (claims.some(c => c.customerId === id)) {
            throw new Error('Não é possível excluir cliente com ocorrências vinculadas');
        }
        setCustomers(prev => prev.filter(c => c.id !== id));
    };

    const clearCustomers = () => {
        // Only clear customers without claims
        const customersWithClaims = new Set(claims.map(c => c.customerId));
        setCustomers(prev => prev.filter(c => customersWithClaims.has(c.id)));
    };

    // Workshop Actions
    const addWorkshop = (workshop) => {
        setWorkshops(prev => [...prev, { ...workshop, id: crypto.randomUUID() }]);
    };

    const removeWorkshop = (id) => {
        setWorkshops(prev => prev.filter(w => w.id !== id));
    };

    // Claim Actions
    const addClaim = (claim) => {
        setClaims(prev => [...prev, {
            ...claim,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            status: 'nao_atendido', // Initial status
            statusHistory: [{ status: 'nao_atendido', date: new Date().toISOString() }]
        }]);
    };

    const updateClaim = (id, updates) => {
        setClaims(prev => prev.map(c => {
            if (c.id !== id) return c;

            const updatedClaim = { ...c, ...updates };

            // If status changed, add to history
            if (updates.status && updates.status !== c.status) {
                updatedClaim.statusHistory = [
                    ...c.statusHistory,
                    { status: updates.status, date: new Date().toISOString() }
                ];
            }

            return updatedClaim;
        }));
    };

    const value = {
        customers,
        addCustomer,
        updateCustomer,
        addCustomers,
        removeCustomer,
        clearCustomers,
        workshops,
        addWorkshop,
        removeWorkshop,
        claims,
        addClaim,
        updateClaim
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};
