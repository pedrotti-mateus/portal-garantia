import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Users, Wrench } from 'lucide-react';
import styles from '../styles/Sidebar.module.css';

import logo from '../assets/logo-transparent.png';

const Sidebar = () => {
  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/nova-ocorrencia', label: 'Nova Ocorrência', icon: PlusCircle },
    { path: '/clientes', label: 'Clientes', icon: Users },
    { path: '/oficinas', label: 'Oficinas', icon: Wrench },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoContainer}>
        <img src={logo} alt="Pedrotti Guerra" className={styles.logoImage} />
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ''}`
            }
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <p>© 2025 Pedrotti</p>
      </div>
    </aside>
  );
};

export default Sidebar;
