# La Pastelería — Prototipo front-end (Actividad 3B)

Prototipo web navegable y responsivo de **La Pastelería**, proveedor de pasteles por mayoreo para cafeterías, bodas y eventos. Es un prototipo **sin backend**: la sesión, los datos y los pedidos se simulan en el navegador.

**Materia:** Aplicaciones Web · Universidad Tecnológica de León · ITIID

## Integrantes y roles

| Integrante | Rol |
| --- | --- |
| _(nombre)_ | 1. Coordinador y gestor del repositorio |
| _(nombre)_ | 2. Diseñador UX/UI |
| _(nombre)_ | 3. Desarrollador Front-End 1 (acceso) |
| _(nombre)_ | 4. Desarrollador Front-End 2 (módulos) |
| _(nombre)_ | 5. QA responsivo y documentación |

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

> Ajusta los RF y RNF para que coincidan con los del documento de la Actividad 3.

| Requerimiento | Vista (archivo) | Componentes Bootstrap / JavaScript | Evidencia de verificación |
| --- | --- | --- | --- |
| RF-01 Registrar usuarios | `registro.html` | Formulario Bootstrap; validación en `js/validaciones.js` | Mensajes de error por campo y alerta de éxito |
| RF-02 Iniciar sesión | `login.html` → `dashboard.html` | Formulario, validación y redirección simulada | Las cuentas de demo de cada rol permiten el acceso; una incorrecta muestra error |
| RF-08 Control de acceso por roles (admin, usuario, cocina, repartidor) | `dashboard.html`, `consulta.html`, `captura.html` | Atributo `data-roles`, `Sesion` en `js/main.js`, pestañas y modales de Bootstrap | Cada rol ve menús, pedidos y acciones distintos; cocina y repartidor no acceden a `captura.html` |
| RF-03 Consultar catálogo | `consulta.html` | Tabla responsiva, buscador y filtro en `js/main.js`, modal de detalle | El filtro actualiza los resultados de los datos simulados |
| RF-04 Solicitar cotización de mayoreo | `index.html` (`#contacto`) | Formulario con validación, alerta de éxito | Alerta de confirmación tras enviar datos válidos |
| RF-05 Capturar pedidos | `captura.html` | Formulario, contador +/−, resumen con descuento por volumen | El pedido aparece en el resumen del panel con su folio |
| RF-06 Ver resumen de pedidos | `dashboard.html` | Tarjetas de indicadores, tabs, tabla de pedidos | Indicadores calculados desde los datos simulados |
| RF-07 Cerrar sesión | Todas las vistas internas | Modal de confirmación | Al confirmar regresa a `index.html` y el panel vuelve a pedir login |
| RNF-03 Responsividad | Todas las vistas | Rejilla, navbar colapsable, `table-responsive`, `img-fluid` | Capturas a 360, 768 y 1366 px |
| RNF-04 Accesibilidad básica | Todas las vistas | Etiquetas asociadas, navegación por teclado, contraste, enlace «Saltar al contenido» | Revisión manual y validador W3C |

## Pruebas de responsividad (bitácora)

Guarda las capturas en `docs/evidencias-responsive/` y completa la tabla.

| Dispositivo | Tamaño (px) | Vistas probadas | Resultado | Observaciones |
| --- | --- | --- | --- | --- |
| Móvil compacto (Android) | 360 × 640 | | | |
| Móvil estándar (iPhone) | 390 × 844 | | | |
| Tablet vertical | 768 × 1024 | | | |
| Tablet horizontal / laptop pequeña | 1024 × 768 | | | |
| Laptop / escritorio | 1366 × 768 y 1920 × 1080 | | | |
| Dispositivo móvil real | _(modelo)_ | | | |

## Declaración de uso de IA

Se utilizó un asistente de IA (Claude, de Anthropic) como apoyo para estructurar el prototipo, generar código base y revisar la accesibilidad. El equipo revisó el código y puede explicar su funcionamiento.

_(Edita o elimina este apartado según lo que haya hecho realmente tu equipo.)_

## Limitaciones conocidas

- La sesión vive en `sessionStorage` (se pierde al cerrar la pestaña); usuarios, productos y pedidos viven en `localStorage` del navegador.
- Los roles se controlan solo en el navegador: es una simulación y no sustituye una autenticación real con backend.
- Las páginas de «Información legal» del pie de página son texto de ejemplo.
- Los precios y tiempos de entrega son datos simulados.
