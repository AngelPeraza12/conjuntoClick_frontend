🏢 Presentación del Proyecto: ConjuntoClick
📝 ¿Qué es ConjuntoClick?
ConjuntoClick es una plataforma web modular diseñada para optimizar la comunicación, convivencia y comercio interno dentro de conjuntos residenciales. Permite a los residentes realizar compras en la tienda interna en tiempo real, mientras que los tenderos o administradores cuentan con un panel de control avanzado para gestionar pedidos, despachar mercancía, automatizar el control de inventarios y enviar notificaciones instantáneas sobre el estado de las solicitudes.

💻 Arquitectura Tecnológica (Stack MERN / PERN adaptado)
Nuestra aplicación utiliza un desacoplamiento completo entre el cliente y el servidor mediante una arquitectura de API RESTful, distribuida de la siguiente manera:

🎨 1. Frontend (Capas de Interfaz y Usuario)
React (Vite): Librería principal para la construcción de una interfaz de usuario reactiva, rápida y basada en componentes reutilizables. Vite se utiliza como empaquetador para optimizar los tiempos de recarga en desarrollo y el rendimiento en producción.

Tailwind CSS: Framework de CSS utilizado para el diseño visual, garantizando una interfaz moderna, limpia, responsiva (adaptable a móviles y computadoras) y con un esquema de colores oscuro (dark mode) de alta fidelidad.

React Router DOM: Gestor de enrutamiento dinámico en el cliente que permite navegar entre las pantallas (Login, Tienda, Perfil, Bandeja de Notificaciones) sin recargar el navegador.

Axios: Cliente HTTP encargado de realizar las peticiones asíncronas hacia los endpoints de nuestro servidor Backend.

SweetAlert2: Librería de alertas interactivas estéticas para confirmar acciones críticas al usuario (ej. "¡Pedido Despachado!" o "Stock Actualizado").

⚙️ 2. Backend (Capa de Lógica de Negocio y API)
Node.js: Entorno de ejecución para JavaScript en el servidor, caracterizado por su modelo de E/S sin bloqueo y orientado a eventos.

Express.js: Framework minimalista sobre Node.js utilizado para el montaje y la estructuración de la API REST, gestionando middlewares, enrutamiento limpio y respuestas JSON.

Nodemon: Herramienta de desarrollo que automatiza el reinicio del servidor cada vez que se detectan cambios en el código fuente.

Swagger  (Documentación): Integrado mediante comentarios estructurados en las rutas para la auto-generación de la documentación técnica y pruebas de los endpoints de la API.

🗄️ 3. Base de Datos y Persistencia
MySQL: Sistema de gestión de bases de datos relacionales (RDBMS) encargado de salvaguardar con integridad referencial la información de los usuarios, productos, pedidos, detalles y el historial persistente de notificaciones.

mysql2 (Módulo Node): Driver de conexión nativo utilizado para ejecutar consultas SQL y procedimientos mediante promesas asíncronas de manera segura y eficiente.

🚀 Funcionalidades Clave Expuestas en la Aplicación
Ecosistema de Tienda Virtual: El residente visualiza artículos y realiza compras reduciendo automáticamente las existencias.

Control de Inventario Blindado: Sincronización automática de stock en la base de datos (disminuye al comprar, se reincorpora íntegramente si el pedido se cancela).

Panel del Tendero Interactivo: Selects dinámicos integrados para cambiar el estado del pedido (Pendiente, Atendido, Despachado, Cancelado) en un solo clic.

Bandeja de Entrada Persistente: Historial de alertas en el perfil del usuario que lee de forma directa los cambios de estado en la base de datos e indica visualmente cuáles mensajes no han sido leídos mediante componentes animados.