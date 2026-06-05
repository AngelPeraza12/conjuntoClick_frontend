import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './pages/Login';
import Tienda from './pages/Tienda';
import Registro from './pages/Registro';
import PedidosTendero from './pages/pedidosTendero';
import Perfil from './pages/perfil';
import BandejaEntrada from './pages/bandejaEntrada';
import './App.css'; 

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [nuevasNotis, setNuevasNotis] = useState(0);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const verificarSesion = () => {
      const datosSesion = localStorage.getItem('usuario');
      if (datosSesion) {
        setUsuario(JSON.parse(datosSesion));
      } else {
        setUsuario(null);
      }
    };

    verificarSesion();
    window.addEventListener('storage', verificarSesion);
    const checkInterval = setInterval(verificarSesion, 1000);

    return () => {
      window.removeEventListener('storage', verificarSesion);
      clearInterval(checkInterval);
    };
  }, []);

  useEffect(() => {
    if (!usuario) {
      setNuevasNotis(0);
      return;
    }

    const idUsuarioValido = usuario.id_usuario || usuario.id;

    const consultarContador = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/notificaciones/usuario/${idUsuarioValido}`);
        const sinLeer = res.data.filter(n => !n.leido).length;
        setNuevasNotis(sinLeer);
      } catch (error) {
        console.error("Error al sincronizar contador de alertas:", error);
      }
    };

    consultarContador();
    const intervalo = setInterval(consultarContador, 10000); 
    return () => clearInterval(intervalo);
  }, [usuario]);

  return (
    <Router>
      <div className="app-viewport-container">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          {/* Le pasamos el contador de notificaciones a la tienda como una propiedad (prop) */}
          <Route path="/tienda" element={<Tienda nuevasNotis={nuevasNotis} />} />
          <Route path="/tendero" element={<PedidosTendero />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/bandeja" element={<BandejaEntrada />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;