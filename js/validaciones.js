/* =========================================================
   validaciones.js — Validación de formularios en el cliente
   Cada formulario define un "esquema": { idDelCampo: reglas }.
   Los mensajes se muestran en el elemento #idDelCampo-error.
   ========================================================= */
"use strict";

const Validaciones = (() => {
    const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    /** Devuelve true si el texto tiene formato de correo. */
    function esCorreoValido(valor) {
        return REGEX_CORREO.test(valor);
    }

    /** Devuelve true si el texto tiene 10 dígitos (admite espacios y guiones). */
    function esTelefonoValido(valor) {
        return /^\d{10}$/.test(valor.replace(/[\s-]/g, ""));
    }

    /** Lee el valor del campo (las contraseñas no se recortan). */
    function leerValor(campo) {
        if (campo.type === "checkbox") return campo.checked;
        return campo.type === "password" ? campo.value : campo.value.trim();
    }

    /** Aplica las reglas a un campo y devuelve el mensaje de error ("" si es válido). */
    function evaluar(campo, reglas, formulario) {
        const valor = leerValor(campo);
        const vacio = campo.type === "checkbox" ? !valor : valor === "";

        if (reglas.requerido && vacio) {
            return reglas.mensajeRequerido || "Este campo es obligatorio.";
        }
        if (vacio) return ""; // campo opcional sin contenido

        if (reglas.correo && !esCorreoValido(valor)) {
            return "Escribe un correo válido, por ejemplo nombre@empresa.com.";
        }
        if (reglas.telefono && !esTelefonoValido(valor)) {
            return "El teléfono debe tener 10 dígitos.";
        }
        if (reglas.minLongitud && valor.length < reglas.minLongitud) {
            return `Debe tener al menos ${reglas.minLongitud} caracteres.`;
        }
        if (reglas.contrasenaSegura && !(/[A-Za-z]/.test(valor) && /\d/.test(valor))) {
            return "Usa al menos una letra y un número.";
        }
        if (reglas.coincideCon) {
            const otro = formulario.querySelector(`#${reglas.coincideCon}`);
            if (otro && otro.value !== campo.value) return "Las contraseñas no coinciden.";
        }
        if (reglas.personalizada) {
            return reglas.personalizada(valor, campo) || "";
        }
        return "";
    }

    /** Muestra u oculta el mensaje de error de un campo. Devuelve true si es válido. */
    function mostrar(campo, mensaje) {
        const aviso = document.getElementById(`${campo.id}-error`);
        if (mensaje) {
            campo.classList.add("is-invalid");
            campo.setAttribute("aria-invalid", "true");
            if (aviso) aviso.textContent = mensaje;
        } else {
            campo.classList.remove("is-invalid");
            campo.removeAttribute("aria-invalid");
            if (aviso) aviso.textContent = "";
        }
        return !mensaje;
    }

    /** Valida un solo campo del esquema. */
    function validarCampo(formulario, esquema, id) {
        const campo = formulario.querySelector(`#${id}`);
        return mostrar(campo, evaluar(campo, esquema[id], formulario));
    }

    /** Valida todo el formulario; enfoca el primer campo con error. */
    function validar(formulario, esquema) {
        formulario.dataset.intentado = "si";
        let primerError = null;
        let correcto = true;

        Object.keys(esquema).forEach((id) => {
            if (!validarCampo(formulario, esquema, id)) {
                correcto = false;
                primerError = primerError || formulario.querySelector(`#${id}`);
            }
        });

        if (primerError) primerError.focus();
        return correcto;
    }

    /** Activa la validación en vivo (al escribir y al salir del campo). */
    function activar(formulario, esquema) {
        Object.keys(esquema).forEach((id) => {
            const campo = formulario.querySelector(`#${id}`);
            const evento = campo.type === "checkbox" || campo.tagName === "SELECT" ? "change" : "input";

            campo.addEventListener(evento, () => {
                if (formulario.dataset.intentado !== "si") return;
                validarCampo(formulario, esquema, id);
                // Si cambia una contraseña, revisa de nuevo su confirmación
                Object.keys(esquema).forEach((otroId) => {
                    const otro = formulario.querySelector(`#${otroId}`);
                    if (esquema[otroId].coincideCon === id && otro.value !== "") {
                        validarCampo(formulario, esquema, otroId);
                    }
                });
            });

            campo.addEventListener("blur", () => {
                if (campo.type !== "checkbox" && leerValor(campo) !== "") {
                    validarCampo(formulario, esquema, id);
                }
            });
        });
    }

    /** Quita todos los mensajes y estados de error del formulario. */
    function reiniciar(formulario) {
        delete formulario.dataset.intentado;
        formulario.querySelectorAll(".is-invalid").forEach((campo) => {
            campo.classList.remove("is-invalid");
            campo.removeAttribute("aria-invalid");
        });
        formulario.querySelectorAll(".invalid-feedback").forEach((aviso) => {
            aviso.textContent = "";
        });
    }

    return { activar, validar, validarCampo, reiniciar, esCorreoValido, esTelefonoValido };
})();
