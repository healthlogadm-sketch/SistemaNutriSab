import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar: React.FC = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="logo">NutriSantos</div>
      
      <nav className="nav-links">
        <NavLink 
          to="/dashboard" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <span>Dashboard</span>
        </NavLink>
        <NavLink 
          to="/pacientes" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <span>Pacientes</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          Sair do Sistema
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
