// src/pages/pedidosTendero.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Usamos la variable de entorno o fallback al puerto 3000
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function PedidosTendero() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Cargar pedidos cruzados con usuarios desde el backend especializado
  const cargarPedidos = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/pedidos-tendero`);
      setPedidos(response.data);
      setCargando(false);
    } catch (error) {
      console.error("Error al traer pedidos del tendero:", error);
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  // Cambiar estado a 'Despachado' o 'Cancelado'
  const actualizarEstado = async (idPedido, nuevoEstado) => {
    try {
      await axios.put(`${API_URL}/api/pedidos-tendero/${idPedido}/estado`, { 
        estado: nuevoEstado 
      });
      // Refrescar la tabla automáticamente
      cargarPedidos();
    } catch (error) {
      alert("Error al actualizar el estado del pedido.");
    }
  };

  if (cargando) {
    return <div className="text-center p-10 font-bold text-gray-600">Cargando pedidos de la copropiedad...</div>;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
        🏬 Control de Pedidos - Tendero ConjuntoClick
      </h1>

      <div className="bg-white shadow rounded-lg overflow-x-auto border">
        <table className="min-w-full text-left border-collapse">
          <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
            <tr>
              <th className="p-4">Pedido</th>
              <th className="p-4">Residente</th>
              <th className="p-4">Ubicación</th>
              <th className="p-4">Total</th>
              <th className="p-4">Estado</th>
              <th className="p-4 text-center">Acción</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-gray-200">
            {pedidos.map((pedido) => (
              <tr key={pedido.id_pedido} className="hover:bg-gray-50">
                <td className="p-4 font-bold text-indigo-600">#{pedido.id_pedido}</td>
                <td className="p-4 font-medium">{pedido.nombre_usuario}</td>
                <td className="p-4">Torre {pedido.torre} - Apto {pedido.apartamento}</td>
                <td className="p-4 font-bold">${parseFloat(pedido.total).toLocaleString('es-CO')}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    pedido.estado === 'Pendiente' ? 'bg-yellow-100 text-yellow-800' :
                    pedido.estado === 'Despachado' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {pedido.estado}
                  </span>
                </td>
                <td className="p-4 text-center space-x-2">
                  {pedido.estado === 'Pendiente' ? (
                    <>
                      <button 
                        onClick={() => actualizarEstado(pedido.id_pedido, 'Despachado')}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs font-medium"
                      >
                        Despachar
                      </button>
                      <button 
                        onClick={() => actualizarEstado(pedido.id_pedido, 'Cancelado')}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <span className="text-gray-400 text-xs italic">Atendido</span>
                  )}
                </td>
              </tr>
            ))}
            {pedidos.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-6 text-gray-400">
                  No hay pedidos pendientes por despachar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}