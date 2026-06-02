import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function PedidosTendero() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const navigate = useNavigate();

  const cargarPedidos = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/pedidos-tendero`);
      setPedidos(response.data);
      setCargando(false);
    } catch (error) {
      console.error("Error al traer pedidos:", error);
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  const actualizarEstado = async (idPedido, nuevoEstado, nombreUsuario) => {
    try {
      await axios.put(`${API_URL}/api/pedidos/${idPedido}`, { estado: nuevoEstado });
      
      if (nuevoEstado === 'Despachado') {
        Swal.fire({
          title: '📦 ¡Pedido Despachado!',
          html: `<p style="color: #aaa">Se notificó a <b>${nombreUsuario}</b>:</p>
                 <blockquote style="background: #2a2a2a; padding: 10px; border-radius: 4px; margin-top: 10px; color: #fff;">
                   "¡Hola ${nombreUsuario}! Tus artículos del pedido #${idPedido} han sido despachados."
                 </blockquote>`,
          icon: 'success',
          background: '#1e1e1e',
          color: '#fff',
          confirmButtonColor: '#28a745'
        });
      } else if (nuevoEstado === 'Cancelado') {
        Swal.fire({
          title: 'Pedido Cancelado',
          text: `El pedido #${idPedido} fue cancelado y los artículos volvieron al stock de la tienda.`,
          icon: 'warning',
          background: '#1e1e1e',
          color: '#fff',
          confirmButtonColor: '#cf6679'
        });
      }

      cargarPedidos();
    } catch (error) {
      Swal.fire({ title: 'Error', text: 'No se pudo cambiar el estado.', icon: 'error', background: '#1e1e1e', color: '#fff' });
    }
  };

  if (cargando) {
    return <div className="flex h-screen items-center justify-center bg-[#121212] text-white font-bold">Cargando panel...</div>;
  }

  return (
    <div className="min-h-screen bg-[#121212] p-6 text-white font-sans">
      {/* HEADER BAR */}
      <div className="max-w-6xl mx-auto mb-8 p-4 bg-[#1e1e1e] rounded-lg shadow-lg border border-[#2d2d2d] flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏬</span>
          <h1 className="text-xl font-bold tracking-wide text-white">
            Control de Pedidos - Tendero <span className="text-indigo-400">ConjuntoClick</span>
          </h1>
        </div>
        <button 
          onClick={() => { localStorage.clear(); navigate('/'); }} 
          className="bg-[#cf6679] hover:bg-[#b85264] text-[#121212] font-bold px-5 py-2 rounded-md transition-all shadow-md text-sm cursor-pointer"
        >
          Cerrar Sesión
        </button>
      </div>

      {/* DATA TABLE */}
      <div className="max-w-6xl mx-auto bg-[#1e1e1e] shadow-2xl rounded-lg overflow-x-auto border border-[#2d2d2d] p-4">
        <table className="min-w-full text-left border-collapse">
          <thead className="border-b border-[#333] text-xs font-semibold uppercase text-gray-400">
            <tr>
              <th className="p-4">Pedido</th>
              <th className="p-4">Residente</th>
              <th className="p-4">Ubicación</th>
              <th className="p-4">Total</th>
              <th className="p-4">Estado Actual</th>
              <th className="p-4 text-center">Acción (Cambiar)</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-[#2d2d2d]">
            {pedidos.map((pedido) => (
              <tr key={pedido.id_pedido} className="hover:bg-[#252525] transition-colors">
                <td className="p-4 font-bold text-indigo-400">#{pedido.id_pedido}</td>
                <td className="p-4 font-medium text-white">{pedido.nombre_usuario}</td>
                <td className="p-4 text-gray-300">Torre {pedido.torre} - Apto {pedido.apartamento}</td>
                <td className="p-4 font-bold text-green-400">${parseFloat(pedido.total).toLocaleString('es-CO')}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                    pedido.estado === 'Pendiente' || pedido.estado === 'En espera' ? 'bg-yellow-500/20 text-yellow-400' :
                    pedido.estado === 'Atendido' ? 'bg-blue-500/20 text-blue-400' :
                    pedido.estado === 'Despachado' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {pedido.estado}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <select
                    value={pedido.estado}
                    onChange={(e) => actualizarEstado(pedido.id_pedido, e.target.value, pedido.nombre_usuario)}
                    disabled={pedido.estado === 'Despachado' || pedido.estado === 'Cancelado'}
                    className="bg-[#2a2a2a] text-white text-xs border border-[#444] rounded px-3 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="Pendiente">⏳ Pendiente</option>
                    <option value="Atendido">👨‍🍳 Atendido</option>
                    <option value="Despachado">📦 Despachado</option>
                    <option value="Cancelado">❌ Cancelado</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}