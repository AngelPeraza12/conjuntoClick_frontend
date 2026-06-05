import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function Perfil() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  
  const [formData, setFormData] = useState({
    id: '',
    nombre: '',
    email: '',
    password: '',
    rol: '',
    torre: '',
    apartamento: ''
  });

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      const user = JSON.parse(usuarioGuardado);
      setFormData({
        id: user.id || '',
        nombre: user.nombre || '',
        email: user.email || '',
        password: user.password || '',
        rol: user.rol || 'residente',
        torre: user.torre || '',
        apartamento: user.apartamento || ''
      });
    } else {
      navigate('/');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    // Si es tendero, aseguramos que torre y apartamento viajen limpios / vacíos al backend
    const esTendero = formData.rol === 'tendero' || formData.rol === 'Tendero';
    const datosEnviar = {
      nombre: formData.nombre,
      email: formData.email,
      password: formData.password,
      rol: formData.rol,
      torre: esTendero ? '' : formData.torre,
      apartamento: esTendero ? '' : formData.apartamento
    };

    try {
      const response = await axios.put(`${API_URL}/api/usuarios/${formData.id}`, datosEnviar);

      if (response.status === 200 || response.data) {
        setExito('¡Tus datos se actualizaron con éxito!');
        // Actualizamos el localStorage con los mismos datos formateados
        localStorage.setItem('usuario', JSON.stringify({ ...formData, ...datosEnviar }));
        setFormData(prev => ({ ...prev, ...datosEnviar }));
      }
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al intentar actualizar los datos');
    }
  };

  // Pequeña validación helper para el JSX
  const esTendero = formData.rol === 'tendero' || formData.rol === 'Tendero';

  return (
    <div style={{ 
      backgroundColor: '#121212', 
      minHeight: '100vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      color: '#e0e0e0',
      fontFamily: 'Segoe UI, sans-serif',
      padding: '20px'
    }}>
      <div style={{ 
        backgroundColor: '#1e1e1e', 
        padding: '40px', 
        borderRadius: '12px', 
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        maxWidth: '450px', 
        width: '100%' 
      }}>
        <h2 style={{ color: '#ffffff', margin: '0 0 5px 0' }}>⚙️ Configuración de Mi Cuenta</h2>
        <p style={{ color: '#a0a0a0', fontSize: '14px', marginBottom: '25px' }}>
          {esTendero ? 'Modifica tus datos de tendero' : 'Modifica tus datos de residente'}
        </p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: '#b0b0b0', fontSize: '14px' }}>Nombre Completo:</label>
            <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required 
              style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #444', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: '#b0b0b0', fontSize: '14px' }}>Correo Electrónico:</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required 
              style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #444', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ color: '#b0b0b0', fontSize: '14px' }}>Contraseña:</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required 
              style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #444', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>

          {/* 🔍 RENDERIZADO CONDICIONAL: Solo aparece si NO es tendero */}
          {!esTendero && (
            <div style={{ marginBottom: '20px', display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ color: '#b0b0b0', fontSize: '14px' }}>Torre:</label>
                <input type="number" name="torre" value={formData.torre} onChange={handleChange} required={!esTendero}
                  style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #444', borderRadius: '6px', boxSizing: 'border-box' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: '#b0b0b0', fontSize: '14px' }}>Apartamento:</label>
                <input type="number" name="apartamento" value={formData.apartamento} onChange={handleChange} required={!esTendero}
                  style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #444', borderRadius: '6px', boxSizing: 'border-box' }} />
              </div>
            </div>
          )}

          {error && <p style={{ color: '#cf6679', fontSize: '14px', margin: '10px 0' }}>⚠️ {error}</p>}
          {exito && <p style={{ color: '#03dac6', fontSize: '14px', fontWeight: 'bold', margin: '10px 0' }}>✅ {exito}</p>}

          <div style={{ display: 'flex', gap: '12px', marginTop: '25px' }}>
            <button type="submit" style={{ flex: 1, padding: '12px', backgroundColor: '#03dac6', color: '#000', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              Guardar Cambios
            </button>
            <button type="button" onClick={() => navigate('/tienda')} style={{ flex: 1, padding: '12px', backgroundColor: '#333', color: '#fff', border: '1px solid #555', borderRadius: '6px', cursor: 'pointer' }}>
              Ir a la Tienda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}