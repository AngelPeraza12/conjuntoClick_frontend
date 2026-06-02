import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 🔥 Importación obligatoria para navegar
import axios from 'axios';
import Swal from 'sweetalert2';

const Tienda = () => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState([]);
  const navigate = useNavigate(); // 🔥 Inicialización del hook

  // 1. Cargar productos desde tu backend
  const cargarProductos = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/productos');
      setProductos(response.data);
    } catch (error) {
      console.error('Error cargando productos:', error);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  // 2. Lógica para añadir productos al carrito usando 'id_producto'
  const agregarAlCarrito = (producto) => {
    const existe = carrito.find((item) => item.id_producto === producto.id_producto);
    
    if (existe) {
      if (existe.cantidad < producto.stock) {
        setCarrito(
          carrito.map((item) =>
            item.id_producto === producto.id_producto
              ? { ...existe, cantidad: existe.cantidad + 1 }
              : item
          )
        );
      } else {
        alert(`Lo sentimos, solo hay ${producto.stock} unidades disponibles.`);
      }
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  // 3. Modificar cantidades dentro del carrito usando 'id_producto'
  const cambiarCantidad = (id_producto, accion) => {
    const productoCarrito = carrito.find((item) => item.id_producto === id_producto);
    const productoOriginal = productos.find((item) => item.id_producto === id_producto);

    if (accion === 'sumar') {
      if (productoCarrito.cantidad < productoOriginal.stock) {
        setCarrito(carrito.map(item => item.id_producto === id_producto ? { ...item, cantidad: item.cantidad + 1 } : item));
      }
    } else if (accion === 'restar') {
      if (productoCarrito.cantidad > 1) {
        setCarrito(carrito.map(item => item.id_producto === id_producto ? { ...item, cantidad: item.cantidad - 1 } : item));
      } else {
        setCarrito(carrito.filter(item => item.id_producto !== id_producto));
      }
    }
  };

  // 4. Eliminar por completo un ítem del carrito usando 'id_producto'
  const eliminarDelCarrito = (id_producto) => {
    setCarrito(carrito.filter(item => item.id_producto !== id_producto));
  };

  // 5. Procesar Pedido, Detalle de Pedidos y Descontar Stock
  const procesarCompra = async () => {
    const datosSesion = JSON.parse(localStorage.getItem('usuario'));

    if (!datosSesion) {
      alert("⚠️ Error: Debes iniciar sesión primero para realizar un pedido.");
      return;
    }

    const idUsuarioValido = datosSesion.id_usuario || datosSesion.id;

    if (!idUsuarioValido) {
      alert("⚠️ Error: No se detectó un ID de usuario válido en la sesión. Verifica tu Login.");
      return;
    }

    const datosPedido = {
      id_usuario: parseInt(idUsuarioValido, 10),
      total: totalCarrito,
      estado: 'pendiente'
    };

    try {
      const responsePedido = await axios.post('http://localhost:3000/api/pedidos', datosPedido);

      if (responsePedido.status === 201 || responsePedido.status === 200) {
        const idPedidoGenerado = responsePedido.data.id; 
        
        const promesasCompra = carrito.map((item) => {
          const guardarDetalle = axios.post('http://localhost:3000/api/detalles', {
            id_pedido: idPedidoGenerado,
            id_producto: item.id_producto,
            cantidad: item.cantidad,
            precio_unitario: item.precio
          });

          const descontarInventario = axios.post('http://localhost:3000/api/productos/descontar-stock', {
            id: item.id_producto,
            cantidadComprada: item.cantidad
          });

          return Promise.all([guardarDetalle, descontarInventario]);
        });

        await Promise.all(promesasCompra);

        alert(`🎉 ¡Compra finalizada con éxito! Pedido N° #${idPedidoGenerado}`);
        setCarrito([]);
        cargarProductos(); 
      }
    } catch (error) {
      console.error("Error al procesar la compra:", error);
      alert(error.response?.data?.error || error.response?.data?.mensaje || "Hubo un error interno al guardar el pedido.");
    }
  };

  // Filtrar productos según la barra de búsqueda
  const productosFiltrados = productos.filter((prod) =>
    prod.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  // Calcular el total a pagar
  const totalCarrito = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  // Cerrar sesión interactivo
  const manejarCerrarSesion = () => {
    Swal.fire({
      title: '¿Estás seguro de cerrar sesión?',
      text: "Tendrás que autenticarte de nuevo para realizar pedidos.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#cf6679', 
      cancelButtonColor: '#333',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar',
      background: '#1e1e1e', 
      color: '#fff' 
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.clear();
        navigate('/');
      }
    });
  };

  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', 
      backgroundColor: '#121212', 
      color: '#fff', 
      minHeight: '100vh' 
    }}>
      
      {/* 🔥 BARRA DE NAVEGACIÓN SUPERIOR INTEGRADA */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        maxWidth: '1200px', 
        margin: '0 auto 30px auto',
        padding: '15px 20px',
        backgroundColor: '#1e1e1e',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
      }}>
        <button 
          onClick={() => navigate('/perfil')} 
          style={{
            padding: '10px 18px',
            backgroundColor: '#2a2a2a',
            color: '#ffffff',
            border: '1px solid #444',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          ⚙️ Mi Perfil
        </button>

        <h1 style={{ fontSize: '24px', margin: 0, fontWeight: 'bold', color: '#fff' }}>
          Catálogo de la Tienda ConjuntoClick 🛒
        </h1>

        {/* 🔥 CORREGIDO: Ahora sí llama a la alerta de SweetAlert2 */}
        <button 
          onClick={manejarCerrarSesion} 
          style={{
            padding: '10px 18px',
            backgroundColor: '#cf6679',
            color: '#121212',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Cerrar Sesión
        </button>
      </div>

      {/* BARRA DE BÚSQUEDA */}
      <div style={{ maxWidth: '1200px', margin: '0 auto 20px auto' }}>
        <input
          type="text"
          placeholder="🔍 Buscar producto por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ width: '100%', maxWidth: '400px', padding: '10px', borderRadius: '5px', border: '1px solid #444', backgroundColor: '#222', color: '#fff' }}
        />
      </div>

      {/* CONTENEDOR PRINCIPAL */}
      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* GRILLA DE PRODUCTOS */}
        <div style={{ flex: '3', display: 'flex', gap: '20px', flexWrap: 'wrap', minWidth: '300px' }}>
          {productosFiltrados.length > 0 ? (
            productosFiltrados.map((prod) => (
              <div key={prod.id_producto} style={{ border: '1px solid #444', padding: '15px', borderRadius: '8px', width: '220px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 6px rgba(0,0,0,0.3)', backgroundColor: '#1e1e1e' }}>
                
                {prod.imagen_url ? (
                  <img src={prod.imagen_url} alt={prod.nombre} style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '6px', marginBottom: '10px' }} />
                ) : (
                  <div style={{ width: '100%', height: '130px', backgroundColor: '#2d2d2d', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: '14px', marginBottom: '10px', border: '1px dashed #555' }}>📦 Sin imagen</div>
                )}

                <h3 style={{ margin: '10px 0 5px 0', color: '#fff' }}>{prod.nombre}</h3>
                <p style={{ color: '#aaa', fontSize: '14px', flexGrow: '1', margin: '0 0 10px 0' }}>{prod.descripcion}</p>
                <p style={{ margin: '5px 0' }}><strong>Categoría:</strong> <span style={{ color: '#ccc' }}>{prod.categoria || 'General'}</span></p>
                <p style={{ margin: '5px 0' }}><strong>Precio:</strong> <span style={{ color: '#28a745', fontWeight: 'bold' }}>${prod.precio}</span></p>
                <p style={{ color: prod.stock > 0 ? '#28a745' : '#dc3545', margin: '5px 0' }}>
                  <strong>Disponibles:</strong> {prod.stock} unids.
                </p>
                
                <button
                  onClick={() => agregarAlCarrito(prod)}
                  disabled={prod.stock === 0}
                  style={{ width: '100%', padding: '8px', backgroundColor: prod.stock > 0 ? '#28a745' : '#555', color: 'white', border: 'none', borderRadius: '4px', cursor: prod.stock > 0 ? 'pointer' : 'not-allowed', marginTop: '10px', fontWeight: 'bold' }}
                >
                  {prod.stock > 0 ? 'Agregar al carrito 🛒' : 'Agotado 🚫'}
                </button>
              </div>
            ))
          ) : (
            <p style={{ color: '#aaa' }}>No se encontraron productos que coincidan con la búsqueda.</p>
          )}
        </div>

        {/* PANEL DEL CARRITO DE COMPRAS */}
        <div style={{ flex: '1', minWidth: '280px', border: '1px solid #444', padding: '20px', borderRadius: '8px', backgroundColor: '#1e1e1e', color: '#fff', alignSelf: 'flex-start' }}>
          <h2>Tu Carrito ({carrito.reduce((sum, item) => sum + item.cantidad, 0)})</h2>
          <hr style={{ borderColor: '#444' }} />
          
          {carrito.length === 0 ? (
            <p style={{ color: '#777' }}>El carrito está vacío.</p>
          ) : (
            <>
              <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '15px' }}>
                {carrito.map((item) => (
                  <div key={item.id_producto} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid #333' }}>
                    <div>
                      <h4 style={{ margin: '0 0 5px 0', color: '#fff' }}>{item.nombre}</h4>
                      <span style={{ fontSize: '14px', color: '#aaa' }}>
                        ${item.precio} x {item.cantidad} = <strong style={{ color: '#28a745' }}>${item.precio * item.cantidad}</strong>
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                      <button onClick={() => cambiarCantidad(item.id_producto, 'restar')} style={{ padding: '2px 6px', cursor: 'pointer', backgroundColor: '#333', color: '#fff', border: '1px solid #555' }}>-</button>
                      <span>{item.cantidad}</span>
                      <button onClick={() => cambiarCantidad(item.id_producto, 'sumar')} style={{ padding: '2px 6px', cursor: 'pointer', backgroundColor: '#333', color: '#fff', border: '1px solid #555' }}>+</button>
                      <button onClick={() => eliminarDelCarrito(item.id_producto)} style={{ background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer', fontSize: '16px', marginLeft: '5px' }}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
              
              <hr style={{ borderColor: '#444' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', margin: '15px 0' }}>
                <span>Total:</span>
                <span style={{ color: '#28a745' }}>${totalCarrito}</span>
              </div>

              <button
                onClick={procesarCompra}
                style={{ width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Finalizar Compra 🚀
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default Tienda;