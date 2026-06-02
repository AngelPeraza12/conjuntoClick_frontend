import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BandejaEntrada() {
  const [notificaciones, setNotificaciones] = useState([]);
  const idUsuarioLogueado = localStorage.getItem('id_usuario') || 1; 

  // 🔄 1. Hook de efecto limpio y correctamente cerrado
  useEffect(() => {
    const cargarNotificaciones = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/notificaciones/usuario/${idUsuarioLogueado}`);
        setNotificaciones(res.data);
      } catch (error) {
        console.error("Error al cargar la bandeja de entrada:", error);
      }
    };

    cargarNotificaciones();
  }, [idUsuarioLogueado]);

  // 🖱️ 2. Restablecemos la función para marcar las alertas como leídas
  const marcarComoLeida = async (idNotificacion) => {
    try {
      await axios.put(`${API_URL}/api/notificaciones/${idNotificacion}/leido`);
      
      // Actualizamos el estado local de inmediato pidiendo la lista fresca
      const res = await axios.get(`${API_URL}/api/notificaciones/usuario/${idUsuarioLogueado}`);
      setNotificaciones(res.data);
    } catch (error) {
      console.error("Error al cambiar estado de lectura:", error);
    }
  };

  // 🎨 3. Renderizado de interfaz intacto
  return (
    <div className="min-h-screen bg-[#121212] p-6 text-white font-sans flex justify-center items-start">
      <div className="w-full max-w-2xl bg-[#1e1e1e] p-6 rounded-lg shadow-xl border border-[#2d2d2d]">
        
        {/* Encabezado */}
        <div className="flex justify-between items-center border-b border-[#333] pb-4 mb-4">
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            🔔 Mi Bandeja de Entrada
          </h2>
          <span className="bg-indigo-600/30 text-indigo-400 text-xs px-2.5 py-1 rounded-full font-bold">
            {notificaciones.filter(n => !n.leido).length} Nuevas
          </span>
        </div>

        {/* Listado de Mensajes */}
        <div className="space-y-3">
          {notificaciones.map((noti) => (
            <div 
              key={noti.id_notificacion}
              onClick={() => !noti.leido && marcarComoLeida(noti.id_notificacion)}
              className={`p-4 rounded-lg border transition-all cursor-pointer relative ${
                noti.leido 
                  ? 'bg-[#181818] border-[#252525] opacity-60' 
                  : 'bg-[#252525] border-indigo-500/40 hover:border-indigo-500 shadow-md'
              }`}
            >
              {/* Punto indicador de no leído */}
              {!noti.leido && (
                <span className="absolute top-4 right-4 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
              )}

              <p className="text-sm font-medium text-gray-200 pr-6">{noti.mensaje}</p>
              
              <div className="flex justify-between items-center mt-3 text-[11px] text-gray-500">
                <span>Pedido #{noti.id_pedido}</span>
                <span>{new Date(noti.fecha_creacion).toLocaleString('es-CO')}</span>
              </div>
            </div>
          ))}

          {notificaciones.length === 0 && (
            <p className="text-center text-gray-500 py-8 italic text-sm">
              No tienes mensajes ni actualizaciones de pedidos en este momento.
            </p>
          )}
        </div>
        
      </div>
    </div>
  );
}