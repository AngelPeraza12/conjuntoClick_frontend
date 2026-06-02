import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './pages/Login';
import Tienda from './pages/Tienda';
import Registro from './pages/Registro';
import PedidosTendero from './pages/pedidosTendero';
import Perfil from './pages/perfil';
import BandejaEntrada from './pages/bandejaEntrada';
import './App.css'; // Aseguramos que cargue los estilos

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [nuevasNotis, setNuevasNotis] = useState(0);
  const idUsuarioLogueado = localStorage.getItem('id_usuario') || 1;

  // Consultar periódicamente si hay notificaciones sin leer para actualizar el globo del menú
  useEffect(() => {
    const consultarContador = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/notificaciones/usuario/${idUsuarioLogueado}`);
        const sinLeer = res.data.filter(n => !n.leido).length;
        setNuevasNotis(sinLeer);
      } catch (error) {
        console.error("Error al sincronizar contador de alertas:", error);
      }
    };

    consultarContador();
    const intervalo = setInterval(consultarContador, 10000); // Se actualiza cada 10 segundos automáticamente
    return () => clearInterval(intervalo);
  }, [idUsuarioLogueado]);

  return (
    <Router>
      {/* 🧭 BARRA DE NAVEGACIÓN GLOBAL DE CONJUNTOCLICK */}
      <nav className="navbar-conjunto">
        <div className="navbar-brand">
          <Link to="/tienda">🏢 Conjunto<span>Click</span></Link>
        </div>
        <div className="navbar-links">
          <Link to="/tienda" className="nav-item">🛒 Tienda</Link>
          <Link to="/perfil" className="nav-item">👤 Mi Perfil</Link>
          
          {/* Botón dinámico de la bandeja con su respectiva alerta visual */}
          <Link to="/bandeja" className="nav-item nav-badge-container">
            🔔 Bandeja
            {nuevasNotis > 0 && (
              <span className="badge-contador animate-pulse-badge">{nuevasNotis}</span>
            )}
          </Link>
        </div>
      </nav>

      {/* 📦 CONTENEDOR PRINCIPAL DE LAS VISTAS */}
      <div className="main-content-wrapper">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/tienda" element={<Tienda />} />
          <Route path="/tendero" element={<PedidosTendero />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/bandeja" element={<BandejaEntrada />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;