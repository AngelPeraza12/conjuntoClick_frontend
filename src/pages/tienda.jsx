import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import axios from 'axios';
import Swal from 'sweetalert2';

const Tienda = ({ nuevasNotis }) => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [procesando, setProcesando] = useState(false); 
  const navigate = useNavigate(); 

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const cargarProductos = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/productos`);
      setProductos(response.data);
    } catch (error) {
      console.error('Error cargando productos:', error);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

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
        Swal.fire({
          icon: 'info',
          title: 'Stock límite',
          text: `Solo hay ${producto.stock} unidades disponibles.`,
          background: '#1e1e1e',
          color: '#fff',
          confirmButtonColor: '#6366f1'
        });
      }
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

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

  const eliminarDelCarrito = (id_producto) => {
    setCarrito(carrito.filter(item => item.id_producto !== id_producto));
  };

  const procesarCompra = async () => {
    if (procesando) return; 

    const datosSesion = JSON.parse(localStorage.getItem('usuario'));
    if (!datosSesion) {
      Swal.fire({ icon: 'error', title: 'Sesión requerida', text: 'Inicia sesión para comprar.', background: '#1e1e1e', color: '#fff' });
      return;
    }

    const idUsuarioValido = datosSesion.id_usuario || datosSesion.id;
    const datosPedido = {
      id_usuario: parseInt(idUsuarioValido, 10),
      total: totalCarrito,
      estado: 'pendiente'
    };

    setProcesando(true); 

    try {
      const responsePedido = await axios.post(`${API_URL}/api/pedidos`, datosPedido);
      if (responsePedido.status === 201 || responsePedido.status === 200) {
        const idPedidoGenerado = responsePedido.data.id; 
        
        const promesasCompra = carrito.map((item) => {
          return axios.post(`${API_URL}/api/detalles`, {
            id_pedido: idPedidoGenerado,
            id_producto: item.id_producto,
            cantidad: item.cantidad,
            precio_unitario: item.precio
          });
        });

        await Promise.all(promesasCompra);

        Swal.fire({
          icon: 'success',
          title: '¡Pedido Realizado!',
          text: `🎉 Compra exitosa. Orden N° #${idPedidoGenerado}`,
          background: '#1e1e1e',
          color: '#fff',
          confirmButtonColor: '#10b981'
        });

        setCarrito([]);
        cargarProductos(); 
      }
    } catch (error) {
      console.error(error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Error al procesar pedido.', background: '#1e1e1e', color: '#fff' });
    } finally {
      setProcesando(false); 
    }
  };

  const productosFiltrados = productos.filter((prod) =>
    prod.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const totalCarrito = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const manejarCerrarSesion = () => {
    Swal.fire({
      title: '¿Cerrar sesión?',
      text: "Saldrás de tu cuenta actual.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444', 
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
    <div className="tienda-layout-wrapper">
      
     <div className="tienda-navigation-bar">
        <div className="nav-left-group">
          <button onClick={() => navigate('/perfil')} className="btn-nav-dark">
            👤 Mi Perfil
          </button>
          
          <button onClick={() => navigate('/bandeja')} className="btn-nav-dark btn-notis-container">
            🔔 Bandeja
            {nuevasNotis > 0 && (
              <span className="badge-alert-count">{nuevasNotis}</span>
            )}
          </button>
        </div>

        <h1 className="tienda-main-title">
          Catálogo de la Tienda <span>ConjuntoClick</span> 🛒
        </h1>

        <button onClick={manejarCerrarSesion} className="btn-nav-danger">
          Cerrar Sesión 🚪
        </button>
      </div>

      {/* FILTRO DE BÚSQUEDA */}
      <div className="search-bar-container">
        <input
          type="text"
          placeholder="🔍 Buscar producto por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="tienda-search-input"
        />
      </div>

      {/* CONTENIDO EN DOS COLUMNAS */}
      <div className="tienda-grid-content">
        
        {/* COLUMNA PRODUCTOS */}
        <div className="productos-column">
          {productosFiltrados.length > 0 ? (
            productosFiltrados.map((prod) => (
              <div key={prod.id_producto} className="card-producto-premium">
                
                <div className="card-img-zone">
                  {prod.imagen_url ? (
                    <img src={prod.imagen_url} alt={prod.nombre} className="img-prod" />
                  ) : (
                    <div className="img-prod-fallback">📦 Sin imagen</div>
                  )}
                  <span className="tag-categoria">{prod.categoria || 'General'}</span>
                </div>

                <div className="card-info-zone">
                  <h3>{prod.nombre}</h3>
                  <p className="prod-description">{prod.descripcion}</p>
                  
                  <div className="prod-pricing-row">
                    <span className="prod-price">${prod.precio.toLocaleString()}</span>
                    <span className={`prod-stock-label ${prod.stock > 0 ? 'available' : 'empty'}`}>
                      {prod.stock > 0 ? `${prod.stock} unids.` : 'Agotado'}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => agregarAlCarrito(prod)}
                    disabled={prod.stock === 0}
                    className={`btn-action-cart ${prod.stock > 0 ? 'enabled' : 'disabled'}`}
                  >
                    {prod.stock > 0 ? 'Agregar al carrito 🛒' : 'Agotado 🚫'}
                  </button>
                </div>

              </div>
            ))
          ) : (
            <div className="empty-catalog-message">
              <p>No hay productos que coincidan con tu búsqueda.</p>
            </div>
          )}
        </div>

        {/* COLUMNA CARRITO */}
        <div className="carrito-sticky-column">
          <h2 className="carrito-title">Tu Pedido <span>({carrito.reduce((sum, item) => sum + item.cantidad, 0)})</span></h2>
          <div className="custom-hr" />
          
          {carrito.length === 0 ? (
            <div className="cart-empty-state">
              <p>El carrito está vacío.</p>
              <span>Agrega productos para armar tu orden.</span>
            </div>
          ) : (
            <>
              <div className="cart-scrollable-items">
                {carrito.map((item) => (
                  <div key={item.id_producto} className="cart-row-item">
                    <div className="cart-item-details">
                      <h4>{item.nombre}</h4>
                      <span>${item.precio.toLocaleString()} x {item.cantidad}</span>
                    </div>
                    
                    <div className="cart-item-controls">
                      <div className="btn-qty-group">
                        <button onClick={() => cambiarCantidad(item.id_producto, 'restar')}>-</button>
                        <span className="qty-number">{item.cantidad}</span>
                        <button onClick={() => cambiarCantidad(item.id_producto, 'sumar')}>+</button>
                      </div>
                      <button onClick={() => eliminarDelCarrito(item.id_producto)} className="btn-trash">
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="custom-hr" />
              <div className="cart-total-summary">
                <span>Total a pagar:</span>
                <span className="final-price">${totalCarrito.toLocaleString()}</span>
              </div>

              <button
                onClick={procesarCompra}
                disabled={procesando}
                className="btn-checkout-submit"
              >
                {procesando ? 'Procesando... 🔄' : 'Finalizar Compra 🚀'}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default Tienda;