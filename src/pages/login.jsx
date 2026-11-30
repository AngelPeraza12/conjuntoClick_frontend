import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const Login = () => {
  // Estado para capturar email y password
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Limpiamos errores previos al intentar ingresar
    
    try {
      // Enviamos el JSON al backend
      const response = await axios.post(`${API_URL}/api/usuarios/login`, formData);
      
      // Cuando el login es exitoso:
      if (response.data && response.data.usuario) {
        // Guardamos todo el objeto del usuario en el localStorage
        localStorage.setItem('usuario', JSON.stringify(response.data.usuario));
        
        // Extraemos el rol desde los datos devueltos por el backend
        const rolUsuario = response.data.usuario.rol;

        // Redirección inteligente según el rol asignado
        if (rolUsuario === 'tendero') {
          navigate('/tendero'); // Va al panel del tendero si su rol es 'tendero'
        } else {
          navigate('/tienda');  // El residente va de forma habitual a la tienda
        }
      }
    } catch (err) {
      // Si el backend responde con un error específico lo muestra, de lo contrario un mensaje genérico
      setError(err.response?.data?.mensaje || 'Error al iniciar sesión. Verifica tus datos.');
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>Bienvenido a <span>ConjuntoClick</span> 🚀</h2>
        
        <form onSubmit={handleSubmit} className="login-form">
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
          
          {error && <p className="error-message">⚠️ {error}</p>}
          
          <div className="form-actions">
            <button type="submit" className="btn-ingresar">Ingresar</button>
            
            <p className="register-text">
              ¿No tienes cuenta?{' '}
              <span onClick={() => navigate('/registro')} className="register-link">
                Regístrate aquí
              </span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;