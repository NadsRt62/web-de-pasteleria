# La Pastelería — Prototipo front-end (Actividad 3B)

Prototipo web navegable y responsivo de **La Pastelería**, proveedor de pasteles por mayoreo para cafeterías, bodas y eventos. Es un prototipo **sin backend**: la sesión, los datos y los pedidos se simulan en el navegador.

**Materia:** Aplicaciones Web · Universidad Tecnológica de León · ITIID · Grupo LDSM 404  
**Equipo:** Código Rosa  
**Docente:** María de Jesús Sánchez Solís

## Integrantes y roles
| Integrante | Rol | Responsabilidades principales |
| --- | --- | --- |
| **Nadia Guadalupe Rodríguez Torres** | Coordinadora, Gestora de Repositorio y Front-End (Acceso) | Administración de GitHub (ramas, pull requests y GitHub Pages), vistas de `index.html`, `login.html` y `registro.html`, validaciones y datos simulados. |
| **Jéssica Odalis Jiménez Tejeda** | Diseñadora UX/UI y Front-End (Módulos) | Guía de estilo, `estilos/style.css` con variables `:root`, consistencia de navbar/footer y vistas de `consulta.html` y `captura.html`. |
| **Naomi Yiree García Romero** | Front-End (Dashboard), QA Responsivo y Documentación | Vista `dashboard.html`, tablero Kanban en Trello, validación W3C, pruebas responsivas con capturas, mapa de navegación y `README.md`. |

## Tecnologías
HTML5 · CSS3 · JavaScript (ES6) · Bootstrap 5.3 (CDN) · Font Awesome 6 · Google Fonts (Playfair Display y Poppins) · Git/GitHub

## Cómo ejecutarlo
1. Descarga o clona el repositorio.
2. Abre `index.html` en el navegador (doble clic). No requiere instalar nada, pero sí conexión a internet para cargar Bootstrap, los iconos y las fuentes desde su CDN.
3. Alternativa: publícalo con GitHub Pages (Settings → Pages → rama `main`, carpeta raíz).

### Roles y credenciales de demostración

El sistema maneja cuatro roles. En `login.html` hay un botón por rol que llena el formulario automáticamente.

| Rol | Correo | Contraseña | Qué puede hacer |
| --- | --- | --- | --- |
| Administrador (`admin`) | `admin@pasteleria.com` | `Pastel2026` | Ve y modifica todos los pedidos (cualquier estado, incluida la cancelación), administra el catálogo (alta, edición, baja, importación desde la API) y gestiona usuarios y empleados (crear, editar, activar/desactivar, eliminar). |
| Usuario / cliente (`usuario`) | `cliente@pasteleria.com` | `Cliente2026` | Consulta el catálogo, captura pedidos nuevos y ve solo los suyos; puede modificar o cancelar un pedido mientras esté «Pendiente». Se registra desde `registro.html`. |
| Empleado de cocina (`cocina`) | `cocina@pasteleria.com` | `Cocina2026` | Ve los pedidos por preparar (Pendiente → Listo para entrega) y cambia su estado de producción. No captura pedidos. |
| Empleado repartidor (`repartidor`) | `reparto@pasteleria.com` | `Reparto2026` | Ve los pedidos «Listo para entrega», «En ruta» y «Entregado» y actualiza su estado de entrega. No captura pedidos. |

Las credenciales están definidas en `js/datos.js`; no son contraseñas reales. Las cuentas nuevas creadas en `registro.html` siempre tienen el rol `usuario`; solo el administrador puede asignar los roles de empleado o administrador. La sesión se guarda en `sessionStorage` y los datos (usuarios, productos y pedidos) en `localStorage`. Para restablecer los datos de demostración, borra el almacenamiento local del sitio desde las herramientas de desarrollo.

## Estructura de carpetas

```
web_pasteleria/
├── index.html          Inicio (landing) + formulario de cotización
├── login.html          Inicio de sesión
├── registro.html       Registro de usuarios
├── dashboard.html      Resumen del panel
├── consulta.html       Catálogo con búsqueda y filtros
├── captura.html        Captura de nuevo pedido
├── estilos/style.css   Estilos propios (variables :root + personalización de Bootstrap)
├── js/
│   ├── datos.js        Datos simulados (usuarios por rol, productos, pedidos)
│   ├── validaciones.js Validación de formularios
│   └── main.js         Lógica de cada vista
├── imagenes/           Imágenes optimizadas (WebP)
└── docs/               Mapa de navegación y evidencias
```

## Mapa de navegación
![Mapa de navegación](docs/mapa-navegacion.png)
Flujo completo: **Inicio → Login/Registro → Dashboard → Catálogo / Nuevo pedido → Cerrar sesión → Inicio**. Las vistas internas (`dashboard`, `consulta`, `captura`) requieren sesión; si no la hay, redirigen a `login.html`.

## Guía de estilo
- **Paleta:** rosa claro `#F2CED5`, crema `#F2DCC9`, naranja `#D9593D`, rojo óxido `#A63429`, marrón oscuro `#590202`.
- **Tipografías:** Playfair Display (títulos) y Poppins (texto).
- **Componentes de Bootstrap usados:** rejilla, navbar colapsable, cards, formularios, botones, tablas responsivas, alerts, modales y tabs.

## Matriz de trazabilidad

| Requerimiento | Vista (archivo) | Componentes Bootstrap / JavaScript | Evidencia de verificación |
| --- | --- | --- | --- |
| RF-01 Registrar usuarios | `registro.html` | Formulario Bootstrap; validación en `js/validaciones.js` | Mensajes de error por campo, validación de contraseña y alerta de éxito al registrar |
| RF-02 Iniciar y cerrar sesión | `login.html` → `dashboard.html` | Formulario, botones demo por rol, redirección en `js/main.js` y modal `#modalCerrarSesion` | Las credenciales demo permiten el acceso; una incorrecta muestra error; al cerrar sesión vuelve a `index.html` |
| RF-03 Consultar catálogo | `consulta.html` | Tabla responsiva, buscador, filtro por categoría en `js/main.js`, modal `#modalProducto` y consumo de API JSON | El buscador y los filtros actualizan la tabla en tiempo real y el modal muestra el detalle |
| RF-04 Gestión de catálogo (Admin) y cotización | `consulta.html`, `index.html` (`#contacto`) | Modal CRUD `#modalProductoAdmin` (alta/edición/baja) y formulario de cotización `#formCotizacion` | El administrador agrega, edita o elimina productos; la cotización muestra alerta de confirmación |
| RF-05 Capturar pedidos por mayoreo | `captura.html` | Formulario `#formPedido`, botones +/−, contador de caracteres y resumen con cálculo automático | Calcula subtotal, descuento por volumen (10% / 15%) y agrega el pedido con folio al panel |
| RF-06 Gestión y resumen de pedidos | `dashboard.html` | Tarjetas de indicadores, tabs (`#tabsActividad`), tabla de pedidos y modal `#modalEditarPedido` | Los indicadores se calculan desde `js/datos.js` y cocina/repartidor actualizan estados del pedido |
| RF-07 Control de acceso y gestión de roles | `dashboard.html`, `consulta.html`, `captura.html` | Atributo `data-roles`, pestaña `#panel-usuarios`, modal `#modalUsuarioAdmin` y `sessionStorage` | Cada rol (admin, usuario, cocina, repartidor) ve menús y acciones distintas; cocina y repartidor no acceden a `captura.html` |
| RNF-02 Usabilidad | Todas las vistas | Navbar consistente, breadcrumbs, alertas `aria-live` y guía de estilo en `estilos/style.css` | Flujo navegable sin enlaces rotos y retroalimentación clara en cada acción |
| RNF-03 Responsividad | Todas las vistas | Sistema de rejilla Bootstrap, menú hamburguesa, `table-responsive` e imágenes adaptables | Capturas en `docs/evidencias-responsive/` a 360, 390, 768, 1024 y 1366 px más dispositivo móvil real |
| RNF-04 Accesibilidad básica | Todas las vistas | HTML5 semántico, `label` en campos, `alt` en imágenes y enlace «Saltar al contenido» | Validación en W3C sin errores graves y navegación funcional con teclado |


## Pruebas de responsividad (bitácora)

Las capturas de evidencia de cada resolución se encuentran en `docs/evidencias-responsive/`.

| Dispositivo | Tamaño (px) | Vistas probadas | Resultado | Observaciones |
| --- | --- | --- | --- | --- |
| Móvil compacto (Android) | 360 × 640 | Todas (6 vistas) | Aprobado | Menú hamburguesa funcional, formularios en una columna y sin scroll horizontal |
| Móvil estándar (iPhone) | 390 × 844 | Todas (6 vistas) | Aprobado | Tarjetas apiladas, tablas con desplazamiento propio (`table-responsive`) y botones táctiles adecuados |
| Tablet vertical | 768 × 1024 | Todas (6 vistas) | Aprobado | Rejilla en 2 columnas, navbar y dashboard reorganizados correctamente |
| Tablet horizontal / laptop pequeña | 1024 × 768 | Todas (6 vistas) | Aprobado | Navbar expandida y rejilla en 3 o más columnas sin desbordes |
| Laptop / escritorio | 1366 × 768 y 1920 × 1080 | Todas (6 vistas) | Aprobado | Contenido centrado con ancho máximo y buen aprovechamiento del espacio |
| Dispositivo móvil real | samsung galaxy s24 | Todas (6 vistas) | Aprobado | Navegación táctil, lectura de texto y contraste verificados en equipo físico |


## Declaración de uso de IA
Se utilizó un asistente de IA como apoyo para estructurar el prototipo, corregir errores de código y revisar la accesibilidad. Todas las integrantes del equipo revisaron el código y pueden explicar su funcionamiento.


## Limitaciones conocidas
- La sesión vive en `sessionStorage` (se pierde al cerrar la pestaña); usuarios, productos y pedidos viven en `localStorage` del navegador.
- Los roles se controlan solo en el navegador: es una simulación y no sustituye una autenticación real con backend.
- Las páginas de «Información legal» del pie de página son texto de ejemplo.
- Los precios y tiempos de entrega son datos simulados.
