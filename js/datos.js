/* =========================================================
   datos.js — Datos iniciales del sistema (4 Roles)
   ========================================================= */
"use strict";

/* Credenciales iniciales para los 4 roles */
const USUARIOS_INICIALES = [
    {
        id: "USR-01",
        nombre: "Administrador General",
        correo: "admin@pasteleria.com",
        clave: "Pastel2026",
        negocio: "La Pastelería Matriz",
        rol: "admin",
        activo: true
    },
    {
        id: "USR-02",
        nombre: "Laura Méndez",
        correo: "cliente@pasteleria.com",
        clave: "Cliente2026",
        negocio: "Café Aurora",
        rol: "usuario",
        activo: true
    },
    {
        id: "USR-03",
        nombre: "Chef Carlos Ruiz",
        correo: "cocina@pasteleria.com",
        clave: "Cocina2026",
        negocio: "Área de Producción",
        rol: "cocina",
        activo: true
    },
    {
        id: "USR-04",
        nombre: "Diego Torres",
        correo: "reparto@pasteleria.com",
        clave: "Reparto2026",
        negocio: "Flotilla Logística",
        rol: "repartidor",
        activo: true
    }
];

/* Catálogo base de productos por mayoreo */
const PRODUCTOS_INICIALES = [
    {
        id: "001",
        nombre: "Pastel de Boda Clásico",
        categoria: "Bodas",
        pedidoMinimo: 50,
        precio: 89,
        anticipacion: "5-7 días",
        anticipacionDias: 7,
        imagen: "imagenes/boda-clasico.webp",
        descripcion: "Pastel de vainilla de cinco pisos con crema de mantequilla suiza y hoja de oro comestible."
    },
    {
        id: "002",
        nombre: "Sinfonía de Chocolate",
        categoria: "Especialidad",
        pedidoMinimo: 100,
        precio: 65,
        anticipacion: "5-7 días",
        anticipacionDias: 7,
        imagen: null,
        descripcion: "Pastel de chocolate oscuro en capas, relleno de ganache y cubierto con virutas de cacao."
    },
    {
        id: "003",
        nombre: "Rosca Canelada Tradicional",
        categoria: "Panadería",
        pedidoMinimo: 30,
        precio: 45,
        anticipacion: "2-3 días",
        anticipacionDias: 3,
        imagen: null,
        descripcion: "Rosca artesanal de masa suave con canela y azúcar, horneada el mismo día de la entrega."
    },
    {
        id: "004",
        nombre: "Delicia Floral",
        categoria: "Especialidad",
        pedidoMinimo: 75,
        precio: 79,
        anticipacion: "7-10 días",
        anticipacionDias: 10,
        imagen: "imagenes/delicia-floral.webp",
        descripcion: "Pastel de limón con crema de flor de saúco y decoraciones florales comestibles."
    },
    {
        id: "005",
        nombre: "Cupcakes de Vainilla",
        categoria: "Cupcakes",
        pedidoMinimo: 100,
        precio: 25,
        anticipacion: "3-5 días",
        anticipacionDias: 5,
        imagen: "imagenes/cupcakes-vainilla.webp",
        descripcion: "Esponjosos cupcakes de vainilla cubiertos con buttercream de frambuesa tradicional."
    },
    {
        id: "006",
        nombre: "Pastel Personalizado",
        categoria: "Personalizados",
        pedidoMinimo: 50,
        precio: 120,
        anticipacion: "10-14 días",
        anticipacionDias: 14,
        imagen: "imagenes/pastel-personalizado.webp",
        descripcion: "Diseño a la medida con tu logotipo, colores y sabores. Incluye boceto previo para aprobación."
    }
];

/* Pedidos iniciales */
const PEDIDOS_INICIALES = [
    { folio: "PED-1001", clienteCorreo: "cliente@pasteleria.com", negocio: "Café Aurora", productoId: "005", cantidad: 200, entrega: "2026-12-10", estado: "En producción", notas: "Sin nueces" },
    { folio: "PED-1002", clienteCorreo: "cliente@pasteleria.com", negocio: "Salón Los Arcos", productoId: "001", cantidad: 60, entrega: "2026-12-18", estado: "Listo para entrega", notas: "Entregar en recepción" },
    { folio: "PED-1003", clienteCorreo: "cliente@pasteleria.com", negocio: "Hotel Plaza Real", productoId: "004", cantidad: 80, entrega: "2026-12-22", estado: "Pendiente", notas: "" },
    { folio: "PED-1004", clienteCorreo: "cliente@pasteleria.com", negocio: "Panadería San José", productoId: "003", cantidad: 40, entrega: "2026-11-28", estado: "Entregado", notas: "Recibido conforme" },
    { folio: "PED-1005", clienteCorreo: "cliente@pasteleria.com", negocio: "Eventos Bella Vista", productoId: "002", cantidad: 120, entrega: "2026-12-08", estado: "En ruta", notas: "Unidad refrigerada #2" }
];