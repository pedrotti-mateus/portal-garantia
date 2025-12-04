import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DataProvider } from './contexts/DataContext';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import NewClaimPage from './pages/NewClaimPage';
import CustomerPage from './pages/CustomerPage';
import WorkshopPage from './pages/WorkshopPage';

function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="nova-ocorrencia" element={<NewClaimPage />} />
            <Route path="clientes" element={<CustomerPage />} />
            <Route path="oficinas" element={<WorkshopPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
