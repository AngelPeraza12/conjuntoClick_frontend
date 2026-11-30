import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const Registro = () => {
  // Ajustamos el estado inicial con las claves exactas que requiere tu JSON
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    torre: '',
    apartamento: '',
    rol: 'Residente',
  });
  const [mensaje, setMensaje] = useState({ texto: '', color: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Envía el JSON estructurado exactamente con: nombre, email, password, torre, apartamento
      const response = await axios.post(`${API_URL}/api/usuarios`, formData);
      
      setMensaje({ texto: '¡Registro exitoso! Redirigiendo al login...', color: 'green' });
      
      // Esperamos 2 segundos y volvemos al Login
      setTimeout(() => navigate('/'), 2000);
      
    } catch (err) {
      setMensaje({ 
        texto: err.response?.data?.error || 'Error al registrar usuario', 
        color: 'red' 
      });
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>Crea tu cuenta en <span>ConjuntoClick</span> 🏠</h2>
        <p className="subtitle-text">Regístrate para empezar a comprar en la tienda de tu conjunto.</p>

        <form onSubmit={handleSubmit} className="login-form">
          
          <div className="form-group">
            <label>Nombre Completo:</label>
            <input 
              type="text" 
              name="nombre" 
              value={formData.nombre} 
              onChange={handleChange} 
              className="form-input" 
              placeholder="Juan Pérez"
              required 
            />
          </div>

          <div className="form-group">
            <label>Correo Electrónico (Email):</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              className="form-input" 
              placeholder="ejemplo@correo.com"
              required 
            />
          </div>

          <div className="form-row-grid">
            <div className="form-group">
              <label>Torre:</label>
              <input 
                type="text" 
                name="torre" 
                value={formData.torre} 
                onChange={handleChange} 
                className="form-input" 
                placeholder="A"
                required 
              />
            </div>
            <div className="form-group">
              <label>Apto:</label>
              <input 
                type="text" 
                name="apartamento" 
                value={formData.apartamento} 
                onChange={handleChange} 
                className="form-input" 
                placeholder="101"
                required 
              />
            </div>
          </div>

          {/* 🔒 NUEVO: Campo de Rol Bloqueado como Residente */}
          <div className="form-group">
            <label>Rol de Usuario:</label>
            <input 
              type="text" 
              name="rol" 
              value="Residente 👤" 
              className="form-input input-readonly"
              readOnly // 👈 Evita que el usuario borre o cambie el texto
            />
          </div>

          <div className="form-group">
            <label>Contraseña (Password):</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              className="form-input" 
              placeholder="••••••••"
              required 
            />
          </div>

          {mensaje.texto && (
            <p 
              className="feedback-message" 
              style={{ 
                color: mensaje.color, 
                backgroundColor: mensaje.color === 'red' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(40, 167, 69, 0.1)',
                borderLeftColor: mensaje.color 
              }}
            >
              {mensaje.texto}
            </p>
          )}

          <div className="form-actions">
            <button type="submit" className="btn-ingresar">
              Registrarme
            </button>

            <p className="register-text">
              ¿Ya tienes cuenta?{' '}
              <span onClick={() => navigate('/')} className="register-link">
                Inicia sesión
              </span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Registro;