/* =========================================================
   main.js — Lógica completa con sessionStorage, localStorage,
   4 roles (admin, usuario, cocina, repartidor), modificaciones
   y consumo de API JSON (TheMealDB).
   ========================================================= */
"use strict";

/* ---------------------------------------------------------
   Utilidades generales
   --------------------------------------------------------- */
function formatoMoneda(numero) {
    return Number(numero).toLocaleString("es-MX", { style: "currency", currency: "MXN" });
}

function formatoFecha(iso) {
    if (!iso) return "—";
    const [anio, mes, dia] = iso.split("-");
    return `${dia}/${mes}/${anio}`;
}

function aISO(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function sumarDias(fecha, dias) {
    const copia = new Date(fecha);
    copia.setDate(copia.getDate() + dias);
    return copia;
}

function normalizar(texto) {
    return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function crear(etiqueta, opciones = {}, hijos = []) {
    const nodo = document.createElement(etiqueta);
    if (opciones.clase) nodo.className = opciones.clase;
    if (opciones.texto !== undefined) nodo.textContent = opciones.texto;
    if (opciones.attrs) {
        Object.entries(opciones.attrs).forEach(([nombre, valor]) => nodo.setAttribute(nombre, valor));
    }
    hijos.forEach((hijo) => {
        if (hijo) nodo.append(hijo);
    });
    return nodo;
}

function mostrarAlerta(contenedor, tipo, mensaje) {
    if (!contenedor) return null;
    contenedor.replaceChildren();
    const alerta = crear(
        "div",
        { clase: `alert alert-${tipo} alert-dismissible fade show`, attrs: { role: "alert", tabindex: "-1" } },
        [
            crear("span", { texto: mensaje }),
            crear("button", {
                clase: "btn-close",
                attrs: { type: "button", "data-bs-dismiss": "alert", "aria-label": "Cerrar aviso" }
            })
        ]
    );
    contenedor.append(alerta);
    return alerta;
}

function calcularTotal(precio, cantidad) {
    const subtotal = precio * cantidad;
    const porcentaje = cantidad >= 500 ? 15 : cantidad >= 100 ? 10 : 0;
    const descuento = (subtotal * porcentaje) / 100;
    return { subtotal, porcentaje, descuento, total: subtotal - descuento };
}

function claseEstado(estado) {
    const clases = {
        "Pendiente": "estado-pendiente",
        "Confirmado": "estado-confirmado",
        "En producción": "estado-produccion",
        "Listo para entrega": "estado-confirmado",
        "En ruta": "estado-produccion",
        "Entregado": "estado-entregado",
        "Cancelado": "bg-secondary text-white"
    };
    return `estado ${clases[estado] || "estado-pendiente"}`;
}

function nombreRol(rol) {
    const mapa = {
        admin: "Administrador",
        usuario: "Cliente Mayorista",
        cocina: "Empleado de Cocina",
        repartidor: "Empleado Repartidor"
    };
    return mapa[rol] || rol;
}

/* ---------------------------------------------------------
   Capa de Persistencia en localStorage
   --------------------------------------------------------- */
const Almacen = {
    claves: {
        usuarios: "pasteleria_usuarios_v1",
        productos: "pasteleria_productos_v1",
        pedidos: "pasteleria_pedidos_v1"
    },

    inicializar() {
        if (!localStorage.getItem(this.claves.usuarios)) {
            localStorage.setItem(this.claves.usuarios, JSON.stringify(USUARIOS_INICIALES));
        }
        if (!localStorage.getItem(this.claves.productos)) {
            localStorage.setItem(this.claves.productos, JSON.stringify(PRODUCTOS_INICIALES));
        }
        if (!localStorage.getItem(this.claves.pedidos)) {
            localStorage.setItem(this.claves.pedidos, JSON.stringify(PEDIDOS_INICIALES));
        }
    },

    obtenerUsuarios() {
        return JSON.parse(localStorage.getItem(this.claves.usuarios)) || [];
    },
    guardarUsuarios(lista) {
        localStorage.setItem(this.claves.usuarios, JSON.stringify(lista));
    },

    obtenerProductos() {
        return JSON.parse(localStorage.getItem(this.claves.productos)) || [];
    },
    guardarProductos(lista) {
        localStorage.setItem(this.claves.productos, JSON.stringify(lista));
    },

    obtenerPedidos() {
        return JSON.parse(localStorage.getItem(this.claves.pedidos)) || [];
    },
    guardarPedidos(lista) {
        localStorage.setItem(this.claves.pedidos, JSON.stringify(lista));
    }
};

Almacen.inicializar();

function buscarProducto(id) {
    return Almacen.obtenerProductos().find((p) => p.id === id);
}

/* ---------------------------------------------------------
   Gestión de Sesión en sessionStorage
   --------------------------------------------------------- */
const Sesion = {
    clave: "pasteleriaSesion",

    iniciar(usuario) {
        sessionStorage.setItem(this.clave, JSON.stringify({
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            negocio: usuario.negocio,
            rol: usuario.rol
        }));
    },

    obtener() {
        try {
            return JSON.parse(sessionStorage.getItem(this.clave));
        } catch (e) {
            return null;
        }
    },

    activa() {
        return this.obtener() !== null;
    },

    cerrar() {
        sessionStorage.removeItem(this.clave);
    }
};

/* Protección de rutas internas */
if (document.body.hasAttribute("data-protegida") && !Sesion.activa()) {
    window.location.replace("login.html?aviso=sesion");
}

/* Roles que pueden crear pedidos nuevos (captura.html) */
const ROLES_CAPTURA = ["admin", "usuario"];

/* Muestra u oculta cualquier elemento con data-roles="rol1,rol2" según el rol activo */
function aplicarVisibilidadPorRol() {
    const sesion = Sesion.obtener();
    if (!sesion) return;
    document.querySelectorAll("[data-roles]").forEach((el) => {
        const permitidos = el.dataset.roles.split(",");
        el.classList.toggle("d-none", !permitidos.includes(sesion.rol));
    });
}

function iniciarCerrarSesion() {
    const botonConfirmar = document.getElementById("btnConfirmarSalida");
    if (!botonConfirmar) return;
    botonConfirmar.addEventListener("click", () => {
        Sesion.cerrar();
        window.location.href = "index.html";
    });
}

/* ---------------------------------------------------------
   Vista: Inicio
   --------------------------------------------------------- */
function iniciarInicio() {
    const formulario = document.getElementById("formCotizacion");
    const avisos = document.getElementById("alertaCotizacion");
    if (!formulario) return;

    const esquema = {
        correo_negocio: { requerido: true, correo: true },
        telefono_negocio: { telefono: true },
        unidades_estimadas: { requerido: true, mensajeRequerido: "Selecciona el rango de unidades." }
    };
    Validaciones.activar(formulario, esquema);

    formulario.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!Validaciones.validar(formulario, esquema)) return;
        const alerta = mostrarAlerta(avisos, "success", "¡Gracias! Recibimos tu solicitud de cotización. Un asesor te contactará pronto.");
        formulario.reset();
        Validaciones.reiniciar(formulario);
        if (alerta) alerta.focus();
    });
}

/* ---------------------------------------------------------
   Vista: Login (Soporte para 4 roles + botones rápidos)
   --------------------------------------------------------- */
function iniciarLogin() {
    const formulario = document.getElementById("formLogin");
    const avisos = document.getElementById("alertaLogin");
    const campoCorreo = document.getElementById("correo_login");
    const campoClave = document.getElementById("clave_login");

    const esquema = {
        correo_login: { requerido: true, correo: true },
        clave_login: { requerido: true }
    };
    Validaciones.activar(formulario, esquema);

    if (new URLSearchParams(window.location.search).get("aviso") === "sesion") {
        mostrarAlerta(avisos, "info", "Inicia sesión para acceder al panel según tu rol.");
    }

    document.querySelectorAll("[data-demo-rol]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const rolBuscado = btn.dataset.demoRol;
            const user = Almacen.obtenerUsuarios().find((u) => u.rol === rolBuscado);
            if (user) {
                campoCorreo.value = user.correo;
                campoClave.value = user.clave;
                Validaciones.reiniciar(formulario);
                avisos.replaceChildren();
            }
        });
    });

    formulario.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!Validaciones.validar(formulario, esquema)) return;

        const correo = campoCorreo.value.trim().toLowerCase();
        const clave = campoClave.value;
        const usuarios = Almacen.obtenerUsuarios();
        const encontrado = usuarios.find((u) => u.correo.toLowerCase() === correo && u.clave === clave);

        if (!encontrado) {
            mostrarAlerta(avisos, "danger", "Correo o contraseña incorrectos.").focus();
            return;
        }
        if (encontrado.activo === false) {
            mostrarAlerta(avisos, "warning", "Esta cuenta se encuentra desactivada. Contacta al administrador.").focus();
            return;
        }

        Sesion.iniciar(encontrado);
        window.location.href = "dashboard.html";
    });
}

/* ---------------------------------------------------------
   Vista: Registro (Guarda nuevo usuario en localStorage)
   --------------------------------------------------------- */
function iniciarRegistro() {
    const formulario = document.getElementById("formRegistro");
    const avisos = document.getElementById("alertaRegistro");

    const esquema = {
        nombre_reg: { requerido: true, minLongitud: 3 },
        email_reg: { requerido: true, correo: true },
        negocio_reg: { requerido: true, minLongitud: 2 },
        pass_reg: { requerido: true, minLongitud: 8, contrasenaSegura: true },
        pass2_reg: { requerido: true, coincideCon: "pass_reg" },
        terminos_reg: { requerido: true, mensajeRequerido: "Debes aceptar los términos para continuar." }
    };
    Validaciones.activar(formulario, esquema);

    formulario.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!Validaciones.validar(formulario, esquema)) return;

        const correo = document.getElementById("email_reg").value.trim().toLowerCase();
        const usuarios = Almacen.obtenerUsuarios();

        if (usuarios.some((u) => u.correo.toLowerCase() === correo)) {
            mostrarAlerta(avisos, "danger", "Este correo ya está registrado en el sistema.").focus();
            return;
        }

        const nuevoUsuario = {
            id: `USR-${String(usuarios.length + 1).padStart(2, "0")}`,
            nombre: document.getElementById("nombre_reg").value.trim(),
            correo,
            clave: document.getElementById("pass_reg").value,
            negocio: document.getElementById("negocio_reg").value.trim(),
            rol: "usuario",
            activo: true
        };

        usuarios.push(nuevoUsuario);
        Almacen.guardarUsuarios(usuarios);

        const alerta = mostrarAlerta(avisos, "success", "¡Cuenta registrada correctamente! Redirigiendo al login...");
        formulario.reset();
        Validaciones.reiniciar(formulario);
        if (alerta) alerta.focus();
        setTimeout(() => { window.location.href = "login.html"; }, 1800);
    });
}

/* ---------------------------------------------------------
   Vista: Dashboard (4 Roles + Modificación de Pedidos, Usuarios y Perfil)
   --------------------------------------------------------- */
function iniciarDashboard() {
    const sesion = Sesion.obtener();
    const rol = sesion.rol;

    document.getElementById("saludo").textContent = `Hola, ${sesion.nombre}`;
    const badgeRol = document.getElementById("badgeRolActivo");
    if (badgeRol) badgeRol.textContent = nombreRol(rol);

    const descripciones = {
        admin: "Control total: pedidos, catálogo, usuarios y empleados.",
        usuario: "Consulta el catálogo, realiza pedidos y da seguimiento a los tuyos.",
        cocina: "Pedidos por preparar. Actualiza su estado de producción.",
        repartidor: "Pedidos listos para entrega y en ruta. Actualiza su estado de entrega."
    };
    const etiquetasNivel = {
        admin: ["Total", "Pedidos en el sistema"],
        usuario: ["Nivel Oro", "Cliente mayorista"],
        cocina: ["Cocina", "Área de producción"],
        repartidor: ["Reparto", "Flotilla logística"]
    };
    document.getElementById("descripcionRol").textContent = descripciones[rol] || "";
    document.getElementById("statNivel").textContent = etiquetasNivel[rol][0];
    document.getElementById("statNivelEtiqueta").textContent = etiquetasNivel[rol][1];

    function renderizarDashboard() {
        const todosPedidos = Almacen.obtenerPedidos();
        let pedidosVisibles = todosPedidos;

        if (rol === "usuario") {
            pedidosVisibles = todosPedidos.filter((p) => p.clienteCorreo === sesion.correo);
        } else if (rol === "cocina") {
            pedidosVisibles = todosPedidos.filter((p) => ["Pendiente", "Confirmado", "En producción", "Listo para entrega"].includes(p.estado));
        } else if (rol === "repartidor") {
            pedidosVisibles = todosPedidos.filter((p) => ["Listo para entrega", "En ruta", "Entregado"].includes(p.estado));
        }

        const activos = pedidosVisibles.filter((p) => !["Entregado", "Cancelado"].includes(p.estado));
        document.getElementById("statActivos").textContent = activos.length;
        if (rol === "admin") document.getElementById("statNivel").textContent = todosPedidos.length;

        const montoTotal = pedidosVisibles.reduce((suma, p) => {
            const prod = buscarProducto(p.productoId);
            return prod && p.estado !== "Cancelado" ? suma + calcularTotal(prod.precio, p.cantidad).total : suma;
        }, 0);
        document.getElementById("statMonto").textContent = formatoMoneda(montoTotal);

        const proxima = activos.map((p) => p.entrega).sort()[0];
        document.getElementById("statEntrega").textContent = proxima ? formatoFecha(proxima) : "—";

        const cuerpo = document.getElementById("tablaPedidos");
        cuerpo.replaceChildren();

        [...pedidosVisibles].sort((a, b) => b.folio.localeCompare(a.folio)).forEach((pedido) => {
            const prod = buscarProducto(pedido.productoId);
            const celdaAcciones = crear("td", { clase: "text-nowrap" });

            const puedeEditar =
                rol === "admin" ||
                (rol === "usuario" && pedido.estado === "Pendiente") ||
                (rol === "cocina" && ["Pendiente", "Confirmado", "En producción"].includes(pedido.estado)) ||
                (rol === "repartidor" && ["Listo para entrega", "En ruta"].includes(pedido.estado));

            if (puedeEditar) {
                celdaAcciones.append(
                    crear("button", {
                        clase: "btn btn-outline-primary btn-sm me-1",
                        texto: "Modificar",
                        attrs: { type: "button", "data-editar-pedido": pedido.folio }
                    })
                );
            }

            if ((rol === "admin" || (rol === "usuario" && pedido.estado === "Pendiente")) && pedido.estado !== "Cancelado") {
                celdaAcciones.append(
                    crear("button", {
                        clase: "btn btn-outline-danger btn-sm",
                        texto: "Cancelar",
                        attrs: { type: "button", "data-cancelar-pedido": pedido.folio }
                    })
                );
            }

            cuerpo.append(
                crear("tr", {}, [
                    crear("th", { texto: pedido.folio, attrs: { scope: "row" } }),
                    crear("td", { texto: pedido.negocio }),
                    crear("td", { texto: prod ? prod.nombre : "Producto eliminado" }),
                    crear("td", { texto: `${pedido.cantidad} u.` }),
                    crear("td", { texto: formatoFecha(pedido.entrega) }),
                    crear("td", {}, [crear("span", { clase: claseEstado(pedido.estado), texto: pedido.estado })]),
                    celdaAcciones
                ])
            );
        });

        const lista = document.getElementById("listaTop");
        if (lista) {
            lista.replaceChildren();
            const unidades = {};
            todosPedidos.forEach((p) => {
                if (p.estado !== "Cancelado") {
                    unidades[p.productoId] = (unidades[p.productoId] || 0) + Number(p.cantidad);
                }
            });
            const ranking = Object.entries(unidades).sort((a, b) => b[1] - a[1]);
            const maximo = ranking.length ? ranking[0][1] : 1;

            ranking.forEach(([id, total]) => {
                const prod = buscarProducto(id);
                if (!prod) return;
                const relleno = crear("span");
                relleno.style.width = `${Math.round((total / maximo) * 100)}%`;
                lista.append(
                    crear("li", { clase: "mb-3" }, [
                        crear("div", { clase: "d-flex justify-content-between mb-1" }, [
                            crear("span", { clase: "fw-medium", texto: prod.nombre }),
                            crear("span", { texto: `${total} u.` })
                        ]),
                        crear("div", { clase: "barra", attrs: { role: "presentation" } }, [relleno])
                    ])
                );
            });
        }

        if (rol === "admin") {
            renderizarTablaUsuarios();
        }
    }

    function renderizarTablaUsuarios() {
        const tbodyUsuarios = document.getElementById("tablaUsuariosAdmin");
        if (!tbodyUsuarios) return;
        tbodyUsuarios.replaceChildren();

        Almacen.obtenerUsuarios().forEach((u) => {
            const esMismoAdmin = u.id === sesion.id;
            tbodyUsuarios.append(
                crear("tr", {}, [
                    crear("th", { texto: u.id, attrs: { scope: "row" } }),
                    crear("td", { texto: u.nombre }),
                    crear("td", { texto: u.correo }),
                    crear("td", { texto: u.negocio }),
                    crear("td", {}, [crear("span", { clase: "badge bg-dark", texto: nombreRol(u.rol) })]),
                    crear("td", {}, [
                        crear("span", {
                            clase: u.activo !== false ? "estado estado-entregado" : "estado estado-pendiente",
                            texto: u.activo !== false ? "Activo" : "Inactivo"
                        })
                    ]),
                    crear("td", { clase: "text-nowrap" }, [
                        crear("button", {
                            clase: "btn btn-outline-primary btn-sm me-1",
                            texto: "Editar",
                            attrs: { type: "button", "data-editar-usuario": u.id }
                        }),
                        !esMismoAdmin ? crear("button", {
                            clase: "btn btn-outline-danger btn-sm",
                            texto: "Eliminar",
                            attrs: { type: "button", "data-eliminar-usuario": u.id }
                        }) : null
                    ])
                ])
            );
        });
    }

    /* Modificación de Pedidos */
    const modalEditarPedidoEl = document.getElementById("modalEditarPedido");
    if (modalEditarPedidoEl) {
        const modalEditarPedido = new bootstrap.Modal(modalEditarPedidoEl);
        const formEditarPedido = document.getElementById("formEditarPedido");

        document.getElementById("tablaPedidos").addEventListener("click", (e) => {
            const btnEditar = e.target.closest("[data-editar-pedido]");
            const btnCancelar = e.target.closest("[data-cancelar-pedido]");

            if (btnEditar) {
                const folio = btnEditar.dataset.editarPedido;
                const pedido = Almacen.obtenerPedidos().find((p) => p.folio === folio);
                if (!pedido) return;

                document.getElementById("editPedidoFolio").value = pedido.folio;
                document.getElementById("editPedidoNegocio").value = pedido.negocio;
                document.getElementById("editPedidoCantidad").value = pedido.cantidad;
                document.getElementById("editPedidoEntrega").value = pedido.entrega;
                document.getElementById("editPedidoNotas").value = pedido.notas || "";

                const selectEstado = document.getElementById("editPedidoEstado");
                selectEstado.replaceChildren();

                let estadosPermitidos = [pedido.estado];
                if (rol === "admin") {
                    estadosPermitidos = ["Pendiente", "Confirmado", "En producción", "Listo para entrega", "En ruta", "Entregado", "Cancelado"];
                } else if (rol === "cocina") {
                    estadosPermitidos = ["Pendiente", "Confirmado", "En producción", "Listo para entrega"];
                } else if (rol === "repartidor") {
                    estadosPermitidos = ["Listo para entrega", "En ruta", "Entregado"];
                }

                estadosPermitidos.forEach((est) => {
                    const opt = crear("option", { texto: est, attrs: { value: est } });
                    if (est === pedido.estado) opt.selected = true;
                    selectEstado.append(opt);
                });

                document.getElementById("editPedidoNegocio").disabled = (rol !== "admin" && rol !== "usuario");
                document.getElementById("editPedidoCantidad").disabled = (rol !== "admin" && rol !== "usuario");
                document.getElementById("editPedidoEntrega").disabled = (rol !== "admin" && rol !== "usuario");
                selectEstado.disabled = (rol === "usuario");

                modalEditarPedido.show();
            }

            if (btnCancelar) {
                const folio = btnCancelar.dataset.cancelarPedido;
                const pedidos = Almacen.obtenerPedidos();
                const idx = pedidos.findIndex((p) => p.folio === folio);
                if (idx !== -1 && confirm(`¿Deseas cancelar el pedido ${folio}?`)) {
                    pedidos[idx].estado = "Cancelado";
                    Almacen.guardarPedidos(pedidos);
                    renderizarDashboard();
                }
            }
        });

        formEditarPedido.addEventListener("submit", (e) => {
            e.preventDefault();
            const folio = document.getElementById("editPedidoFolio").value;
            const pedidos = Almacen.obtenerPedidos();
            const idx = pedidos.findIndex((p) => p.folio === folio);
            if (idx === -1) return;

            if (rol === "admin" || rol === "usuario") {
                pedidos[idx].negocio = document.getElementById("editPedidoNegocio").value.trim();
                pedidos[idx].cantidad = Number(document.getElementById("editPedidoCantidad").value);
                pedidos[idx].entrega = document.getElementById("editPedidoEntrega").value;
            }
            if (rol !== "usuario") {
                pedidos[idx].estado = document.getElementById("editPedidoEstado").value;
            }
            pedidos[idx].notas = document.getElementById("editPedidoNotas").value.trim();

            Almacen.guardarPedidos(pedidos);
            modalEditarPedido.hide();
            renderizarDashboard();
        });
    }

    /* Modificación de Usuarios/Empleados (Admin) */
    const modalUsuarioEl = document.getElementById("modalUsuarioAdmin");
    if (modalUsuarioEl && rol === "admin") {
        const modalUsuario = new bootstrap.Modal(modalUsuarioEl);
        const formUsuario = document.getElementById("formUsuarioAdmin");

        document.getElementById("btnNuevoUsuarioAdmin")?.addEventListener("click", () => {
            formUsuario.reset();
            document.getElementById("userAdminId").value = "";
            document.getElementById("tituloModalUsuario").textContent = "Registrar Nuevo Usuario / Empleado";
            modalUsuario.show();
        });

        document.getElementById("tablaUsuariosAdmin")?.addEventListener("click", (e) => {
            const btnEdit = e.target.closest("[data-editar-usuario]");
            const btnDel = e.target.closest("[data-eliminar-usuario]");

            if (btnEdit) {
                const u = Almacen.obtenerUsuarios().find((x) => x.id === btnEdit.dataset.editarUsuario);
                if (!u) return;
                document.getElementById("tituloModalUsuario").textContent = `Modificar ${u.nombre}`;
                document.getElementById("userAdminId").value = u.id;
                document.getElementById("userAdminNombre").value = u.nombre;
                document.getElementById("userAdminCorreo").value = u.correo;
                document.getElementById("userAdminClave").value = u.clave;
                document.getElementById("userAdminNegocio").value = u.negocio;
                document.getElementById("userAdminRol").value = u.rol;
                document.getElementById("userAdminActivo").checked = (u.activo !== false);
                modalUsuario.show();
            }

            if (btnDel) {
                const id = btnDel.dataset.eliminarUsuario;
                if (confirm("¿Eliminar permanentemente este usuario/empleado?")) {
                    const filtrados = Almacen.obtenerUsuarios().filter((x) => x.id !== id);
                    Almacen.guardarUsuarios(filtrados);
                    renderizarTablaUsuarios();
                }
            }
        });

        formUsuario.addEventListener("submit", (e) => {
            e.preventDefault();
            const id = document.getElementById("userAdminId").value;
            const usuarios = Almacen.obtenerUsuarios();

            const datosForm = {
                nombre: document.getElementById("userAdminNombre").value.trim(),
                correo: document.getElementById("userAdminCorreo").value.trim().toLowerCase(),
                clave: document.getElementById("userAdminClave").value,
                negocio: document.getElementById("userAdminNegocio").value.trim(),
                rol: document.getElementById("userAdminRol").value,
                activo: document.getElementById("userAdminActivo").checked
            };

            if (id) {
                const idx = usuarios.findIndex((u) => u.id === id);
                if (idx !== -1) {
                    usuarios[idx] = { ...usuarios[idx], ...datosForm };
                    if (id === sesion.id) {
                        Sesion.iniciar(usuarios[idx]);
                        document.getElementById("saludo").textContent = `Hola, ${usuarios[idx].nombre}`;
                    }
                }
            } else {
                usuarios.push({
                    id: `USR-${String(usuarios.length + 1).padStart(2, "0")}`,
                    ...datosForm
                });
            }

            Almacen.guardarUsuarios(usuarios);
            modalUsuario.hide();
            renderizarTablaUsuarios();
        });
    }

    /* Modificación de Perfil Propio (Todos los roles) */
    const formMiPerfil = document.getElementById("formMiPerfil");
    if (formMiPerfil) {
        const usuarioActual = Almacen.obtenerUsuarios().find((u) => u.id === sesion.id);
        if (usuarioActual) {
            document.getElementById("perfilNombre").value = usuarioActual.nombre;
            document.getElementById("perfilNegocio").value = usuarioActual.negocio;
            document.getElementById("perfilClave").value = usuarioActual.clave;
        }

        formMiPerfil.addEventListener("submit", (e) => {
            e.preventDefault();
            const usuarios = Almacen.obtenerUsuarios();
            const idx = usuarios.findIndex((u) => u.id === sesion.id);
            if (idx === -1) return;

            usuarios[idx].nombre = document.getElementById("perfilNombre").value.trim();
            usuarios[idx].negocio = document.getElementById("perfilNegocio").value.trim();
            usuarios[idx].clave = document.getElementById("perfilClave").value;

            Almacen.guardarUsuarios(usuarios);
            Sesion.iniciar(usuarios[idx]);
            document.getElementById("saludo").textContent = `Hola, ${usuarios[idx].nombre}`;
            mostrarAlerta(document.getElementById("alertaPerfil"), "success", "Tus datos de perfil fueron actualizados correctamente.");
        });
    }

    renderizarDashboard();
}

/* ---------------------------------------------------------
   Vista: Consulta — Catálogo local + Consumo de API JSON (TheMealDB)
   --------------------------------------------------------- */
function iniciarConsulta() {
    const sesion = Sesion.obtener();
    const esAdmin = sesion && sesion.rol === "admin";

    const cuerpo = document.getElementById("tablaProductos");
    const buscador = document.getElementById("buscador");
    const filtroCategoria = document.getElementById("filtroCategoria");
    const contador = document.getElementById("contadorResultados");
    const botonLimpiar = document.getElementById("btnLimpiar");
    const modal = document.getElementById("modalProducto");

    document.querySelectorAll("[data-solo-admin]").forEach((el) => {
        el.classList.toggle("d-none", !esAdmin);
    });

    function actualizarSelectCategorias() {
        const seleccionPrevia = filtroCategoria.value;
        filtroCategoria.replaceChildren(crear("option", { texto: "Todas las categorías", attrs: { value: "" } }));
        [...new Set(Almacen.obtenerProductos().map((p) => p.categoria))].sort().forEach((cat) => {
            filtroCategoria.append(crear("option", { texto: cat, attrs: { value: cat } }));
        });
        filtroCategoria.value = seleccionPrevia;
    }

    function filaProducto(producto) {
        const acciones = crear("td", { clase: "text-nowrap" }, [
            crear("button", {
                clase: "btn btn-outline-primary btn-sm me-1",
                texto: "Ver detalle",
                attrs: { type: "button", "data-id": producto.id }
            })
        ]);

        if (esAdmin) {
            acciones.append(
                crear("button", {
                    clase: "btn btn-primary btn-sm me-1",
                    texto: "Editar",
                    attrs: { type: "button", "data-editar-prod": producto.id }
                }),
                crear("button", {
                    clase: "btn btn-outline-danger btn-sm",
                    texto: "Eliminar",
                    attrs: { type: "button", "data-eliminar-prod": producto.id }
                })
            );
        }

        return crear("tr", {}, [
            crear("th", { texto: producto.id, attrs: { scope: "row" } }),
            crear("td", { texto: producto.nombre }),
            crear("td", { texto: producto.categoria }),
            crear("td", { texto: `${producto.pedidoMinimo} u.` }),
            crear("td", { texto: formatoMoneda(producto.precio) }),
            acciones
        ]);
    }

    function mostrarProductos() {
        const productos = Almacen.obtenerProductos();
        const texto = normalizar(buscador.value.trim());
        const categoria = filtroCategoria.value;

        const resultados = productos.filter((p) => {
            const coincideCat = !categoria || p.categoria === categoria;
            const coincideTxt = !texto || normalizar(`${p.nombre} ${p.categoria}`).includes(texto);
            return coincideCat && coincideTxt;
        });

        cuerpo.replaceChildren();
        if (resultados.length === 0) {
            cuerpo.append(crear("tr", {}, [
                crear("td", { clase: "text-center py-4", texto: "No se encontraron productos.", attrs: { colspan: "6" } })
            ]));
        } else {
            resultados.forEach((p) => cuerpo.append(filaProducto(p)));
        }
        contador.textContent = `Mostrando ${resultados.length} de ${productos.length} productos`;
    }

    function abrirDetalle(id) {
        const producto = buscarProducto(id);
        if (!producto) return;

        document.getElementById("detalleTitulo").textContent = producto.nombre;
        document.getElementById("detalleDescripcion").textContent = producto.descripcion;
        document.getElementById("detalleCategoria").textContent = producto.categoria;
        document.getElementById("detalleMinimo").textContent = `${producto.pedidoMinimo} unidades`;
        document.getElementById("detalleAnticipacion").textContent = producto.anticipacion;
        document.getElementById("detallePrecio").textContent = `${formatoMoneda(producto.precio)} por unidad`;
        document.getElementById("detallePedir").href = `captura.html?producto=${encodeURIComponent(producto.id)}`;

        const imagen = document.getElementById("detalleImagen");
        imagen.replaceChildren();
        if (producto.imagen) {
            imagen.append(crear("img", { clase: "img-fluid rounded", attrs: { src: producto.imagen, alt: producto.nombre } }));
        } else {
            imagen.append(crear("div", { clase: "img-placeholder" }, [crear("i", { clase: "fas fa-cake-candles" })]));
        }

        bootstrap.Modal.getOrCreateInstance(modal).show();
    }

    const modalProdAdminEl = document.getElementById("modalProductoAdmin");
    if (modalProdAdminEl && esAdmin) {
        const modalProdAdmin = new bootstrap.Modal(modalProdAdminEl);
        const formProdAdmin = document.getElementById("formProductoAdmin");

        document.getElementById("btnNuevoProductoAdmin")?.addEventListener("click", () => {
            formProdAdmin.reset();
            document.getElementById("prodAdminId").value = "";
            document.getElementById("tituloModalProdAdmin").textContent = "Agregar Producto al Catálogo";
            modalProdAdmin.show();
        });

        formProdAdmin.addEventListener("submit", (e) => {
            e.preventDefault();
            const id = document.getElementById("prodAdminId").value;
            const productos = Almacen.obtenerProductos();

            const datosProd = {
                nombre: document.getElementById("prodAdminNombre").value.trim(),
                categoria: document.getElementById("prodAdminCategoria").value.trim(),
                pedidoMinimo: Number(document.getElementById("prodAdminMinimo").value),
                precio: Number(document.getElementById("prodAdminPrecio").value),
                anticipacion: document.getElementById("prodAdminAnticipacion").value.trim() || "3-5 días",
                anticipacionDias: 5,
                descripcion: document.getElementById("prodAdminDescripcion").value.trim()
            };

            if (id) {
                const idx = productos.findIndex((p) => p.id === id);
                if (idx !== -1) productos[idx] = { ...productos[idx], ...datosProd };
            } else {
                const nuevoId = String(productos.length + 1).padStart(3, "0");
                productos.push({ id: nuevoId, imagen: null, ...datosProd });
            }

            Almacen.guardarProductos(productos);
            actualizarSelectCategorias();
            mostrarProductos();
            modalProdAdmin.hide();
        });
    }

    document.getElementById("filtros").addEventListener("submit", (e) => e.preventDefault());
    buscador.addEventListener("input", mostrarProductos);
    filtroCategoria.addEventListener("change", mostrarProductos);
    botonLimpiar.addEventListener("click", () => {
        buscador.value = "";
        filtroCategoria.value = "";
        mostrarProductos();
    });

    cuerpo.addEventListener("click", (e) => {
        const btnDetalle = e.target.closest("button[data-id]");
        const btnEditar = e.target.closest("button[data-editar-prod]");
        const btnEliminar = e.target.closest("button[data-eliminar-prod]");

        if (btnDetalle) abrirDetalle(btnDetalle.dataset.id);

        if (btnEditar && esAdmin) {
            const prod = buscarProducto(btnEditar.dataset.editarProd);
            if (!prod) return;
            document.getElementById("tituloModalProdAdmin").textContent = `Editar ${prod.nombre}`;
            document.getElementById("prodAdminId").value = prod.id;
            document.getElementById("prodAdminNombre").value = prod.nombre;
            document.getElementById("prodAdminCategoria").value = prod.categoria;
            document.getElementById("prodAdminMinimo").value = prod.pedidoMinimo;
            document.getElementById("prodAdminPrecio").value = prod.precio;
            document.getElementById("prodAdminAnticipacion").value = prod.anticipacion;
            document.getElementById("prodAdminDescripcion").value = prod.descripcion;
            bootstrap.Modal.getOrCreateInstance(modalProdAdminEl).show();
        }

        if (btnEliminar && esAdmin) {
            const id = btnEliminar.dataset.eliminarProd;
            if (confirm("¿Eliminar este producto del catálogo?")) {
                Almacen.guardarProductos(Almacen.obtenerProductos().filter((p) => p.id !== id));
                actualizarSelectCategorias();
                mostrarProductos();
            }
        }
    });

    actualizarSelectCategorias();
    mostrarProductos();

    /* Consumo de API JSON Externa: TheMealDB (Postres / Desserts) */
    const contenedorApi = document.getElementById("gridApiPostres");
    const estadoApi = document.getElementById("estadoApiPostres");
    const btnRecargarApi = document.getElementById("btnConsultarApi");

    async function consultarApiPostres() {
        if (!contenedorApi) return;
        estadoApi.textContent = "Consultando API externa (TheMealDB JSON)...";
        contenedorApi.replaceChildren();

        try {
            const respuesta = await fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert");
            if (!respuesta.ok) throw new Error(`Error HTTP: ${respuesta.status}`);
            const datos = await respuesta.json();
            const recetas = (datos.meals || []).slice(0, 6);

            estadoApi.textContent = `API conectada: ${datos.meals.length} postres disponibles en formato JSON (mostrando 6 sugerencias).`;

            recetas.forEach((meal) => {
                const btnImportar = esAdmin
                    ? crear("button", {
                        clase: "btn btn-primary btn-sm w-100 mt-2",
                        texto: "Importar al catálogo",
                        attrs: { type: "button" }
                    })
                    : null;

                if (btnImportar) {
                    btnImportar.addEventListener("click", () => {
                        const productos = Almacen.obtenerProductos();
                        const nuevoId = String(productos.length + 1).padStart(3, "0");
                        productos.push({
                            id: nuevoId,
                            nombre: meal.strMeal,
                            categoria: "Internacional (API)",
                            pedidoMinimo: 50,
                            precio: 95,
                            anticipacion: "5-7 días",
                            anticipacionDias: 7,
                            imagen: meal.strMealThumb,
                            descripcion: `Especialidad internacional importada desde TheMealDB (ID API: ${meal.idMeal}).`
                        });
                        Almacen.guardarProductos(productos);
                        actualizarSelectCategorias();
                        mostrarProductos();
                        btnImportar.textContent = "¡Importado!";
                        btnImportar.disabled = true;
                    });
                }

                const col = crear("div", { clase: "col-sm-6 col-lg-4" }, [
                    crear("article", { clase: "card h-100 shadow-sm border-0" }, [
                        crear("img", {
                            clase: "card-img-top",
                            attrs: { src: meal.strMealThumb, alt: meal.strMeal, loading: "lazy", style: "height:180px;object-fit:cover;" }
                        }),
                        crear("div", { clase: "card-body d-flex flex-column" }, [
                            crear("span", { clase: "badge bg-secondary align-self-start mb-2", texto: `ID JSON: ${meal.idMeal}` }),
                            crear("h3", { clase: "h5 card-title", texto: meal.strMeal }),
                            crear("div", { clase: "mt-auto" }, [btnImportar])
                        ])
                    ])
                ]);
                contenedorApi.append(col);
            });
        } catch (error) {
            estadoApi.textContent = "No se pudo conectar con la API externa. Verifica tu conexión a internet.";
        }
    }

    if (btnRecargarApi) btnRecargarApi.addEventListener("click", consultarApiPostres);
    consultarApiPostres();
}

/* ---------------------------------------------------------
   Vista: Captura — Nuevo pedido guardado en localStorage
   --------------------------------------------------------- */
function iniciarCaptura() {
    const formulario = document.getElementById("formPedido");
    const avisos = document.getElementById("alertaPedido");
    const campos = {
        negocio: document.getElementById("negocio_ped"),
        correo: document.getElementById("correo_ped"),
        producto: document.getElementById("producto_ped"),
        cantidad: document.getElementById("cantidad_ped"),
        fecha: document.getElementById("fecha_ped"),
        notas: document.getElementById("notas_ped")
    };
    const contadorNotas = document.getElementById("contadorNotas");
    const sesion = Sesion.obtener();

    /* Cocina y repartidor no capturan pedidos nuevos */
    if (!sesion || !ROLES_CAPTURA.includes(sesion.rol)) {
        window.location.replace("dashboard.html");
        return;
    }

    Almacen.obtenerProductos().forEach((producto) => {
        campos.producto.append(crear("option", {
            texto: `${producto.nombre} — ${formatoMoneda(producto.precio)}`,
            attrs: { value: producto.id }
        }));
    });

    function productoActual() {
        return buscarProducto(campos.producto.value);
    }

    function fechaMinima() {
        const producto = productoActual();
        return aISO(sumarDias(new Date(), producto ? producto.anticipacionDias : 3));
    }

    const esquema = {
        negocio_ped: { requerido: true, minLongitud: 3 },
        correo_ped: { requerido: true, correo: true },
        telefono_ped: { telefono: true },
        producto_ped: { requerido: true, mensajeRequerido: "Selecciona un producto." },
        cantidad_ped: {
            requerido: true,
            personalizada: (valor) => {
                const cantidad = Number(valor);
                const producto = productoActual();
                if (!Number.isInteger(cantidad) || cantidad <= 0) return "Escribe una cantidad entera mayor a 0.";
                if (producto && cantidad < producto.pedidoMinimo) {
                    return `El pedido mínimo de este producto es de ${producto.pedidoMinimo} unidades.`;
                }
                if (cantidad > 5000) return "Para más de 5,000 unidades solicita una cotización especial.";
                return "";
            }
        },
        fecha_ped: {
            requerido: true,
            personalizada: (valor) => {
                const minima = fechaMinima();
                if (valor >= minima) return "";
                return `La fecha mínima de entrega es ${formatoFecha(minima)}.`;
            }
        }
    };
    Validaciones.activar(formulario, esquema);

    function actualizarResumen() {
        const producto = productoActual();
        const cantidad = Number(campos.cantidad.value) || 0;
        campos.fecha.min = fechaMinima();

        if (!producto) {
            document.getElementById("resProducto").textContent = "—";
            document.getElementById("resPrecio").textContent = "—";
        } else {
            campos.cantidad.min = producto.pedidoMinimo;
            document.getElementById("resProducto").textContent = producto.nombre;
            document.getElementById("resPrecio").textContent = formatoMoneda(producto.precio);
        }

        const calculo = calcularTotal(producto ? producto.precio : 0, cantidad);
        document.getElementById("resCantidad").textContent = `${cantidad} u.`;
        document.getElementById("resSubtotal").textContent = formatoMoneda(calculo.subtotal);
        document.getElementById("resDescuento").textContent =
            calculo.porcentaje ? `-${formatoMoneda(calculo.descuento)} (${calculo.porcentaje}%)` : "$0.00";
        document.getElementById("resTotal").textContent = formatoMoneda(calculo.total);
    }

    function prepararFormulario() {
        campos.correo.value = sesion ? sesion.correo : "";
        if (sesion && sesion.negocio) campos.negocio.value = sesion.negocio;
        actualizarResumen();
        contadorNotas.textContent = `${campos.notas.value.length}/200`;
    }

    campos.producto.addEventListener("change", () => {
        const producto = productoActual();
        if (producto && Number(campos.cantidad.value) < producto.pedidoMinimo) {
            campos.cantidad.value = producto.pedidoMinimo;
        }
        actualizarResumen();
    });

    campos.cantidad.addEventListener("input", actualizarResumen);
    campos.notas.addEventListener("input", () => {
        contadorNotas.textContent = `${campos.notas.value.length}/200`;
    });

    document.getElementById("btnMenos").addEventListener("click", () => {
        campos.cantidad.value = Math.max(0, (Number(campos.cantidad.value) || 0) - 10);
        campos.cantidad.dispatchEvent(new Event("input", { bubbles: true }));
    });
    document.getElementById("btnMas").addEventListener("click", () => {
        campos.cantidad.value = (Number(campos.cantidad.value) || 0) + 10;
        campos.cantidad.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const idPedido = new URLSearchParams(window.location.search).get("producto");
    if (idPedido && buscarProducto(idPedido)) {
        campos.producto.value = idPedido;
        campos.cantidad.value = buscarProducto(idPedido).pedidoMinimo;
    }
    prepararFormulario();

    formulario.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!Validaciones.validar(formulario, esquema)) return;

        const producto = productoActual();
        const cantidad = Number(campos.cantidad.value);
        const calculo = calcularTotal(producto.precio, cantidad);
        const pedidos = Almacen.obtenerPedidos();

        const nuevoPedido = {
            folio: `PED-${1000 + pedidos.length + 1}`,
            clienteCorreo: sesion.correo,
            negocio: campos.negocio.value.trim(),
            productoId: producto.id,
            cantidad,
            entrega: campos.fecha.value,
            estado: "Pendiente",
            notas: campos.notas.value.trim()
        };

        pedidos.push(nuevoPedido);
        Almacen.guardarPedidos(pedidos);

        const alerta = mostrarAlerta(
            avisos,
            "success",
            `Pedido ${nuevoPedido.folio} guardado correctamente. Total: ${formatoMoneda(calculo.total)}. `
        );
        alerta.querySelector("span").append(crear("a", {
            clase: "alert-link",
            texto: "Ver en mi resumen",
            attrs: { href: "dashboard.html" }
        }));

        formulario.reset();
        Validaciones.reiniciar(formulario);
        prepararFormulario();
        if (alerta) alerta.focus();
    });
}

/* ---------------------------------------------------------
   Arranque
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    if (document.body.hasAttribute("data-protegida") && !Sesion.activa()) return;
    iniciarCerrarSesion();
    aplicarVisibilidadPorRol();

    const vistas = {
        inicio: iniciarInicio,
        login: iniciarLogin,
        registro: iniciarRegistro,
        dashboard: iniciarDashboard,
        consulta: iniciarConsulta,
        captura: iniciarCaptura
    };
    const iniciar = vistas[document.body.dataset.pagina];
    if (iniciar) iniciar();
});