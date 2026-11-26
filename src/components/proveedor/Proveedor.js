import { useState, useRef, useEffect } from "react";
import "./Proveedor.css";

function Proveedor({
  proveedores = [],
  setProveedores,
  distritos = [],
  onVolver,
}) {
  // =====================================================
  // DATOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState(""); // RUC / id_proveedor
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [distrito, setDistrito] = useState("");
  const [fechaIngreso, setFechaIngreso] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // Mensaje del sistema (para reemplazar las alertas feas del navegador)
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000); // Se oculta automáticamente después de 4 segundos
  };

  // =====================================================
  // FILTROS DE BÚSQUEDA
  // =====================================================
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [filtroDistrito, setFiltroDistrito] = useState("TODOS");

  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroEstado("TODOS");
    setFiltroDistrito("TODOS");
  };

  // =====================================================
  // REFERENCIAS (Ordenadas según la nueva secuencia visual)
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const telefonoRef = useRef(null);
  const correoRef = useRef(null);
  const direccionRef = useRef(null);
  const distritoRef = useRef(null);
  const fechaIngresoRef = useRef(null);
  const estadoRef = useRef(null);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // Carga inicial desde la API de Node.js
  useEffect(() => {
    const obtenerProveedores = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/proveedores");
        if (res.ok) {
          const data = await res.json();
          setProveedores(data);
        }
      } catch (err) {
        console.error("Error al obtener proveedores:", err);
      }
    };
    obtenerProveedores();
  }, [setProveedores]);

  // =====================================================
  // VALIDACIONES BÁSICAS Y AUXILIARES
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return proveedores.some(
      (prov, index) =>
        index !== excluirIndice &&
        String(prov.codigo || prov.id_proveedor || "").toUpperCase().trim() === String(valor || "").toUpperCase().trim()
    );
  };

  const distritoExiste = (valor) => {
    return distritos.some(
      (d) => String(d.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
  };

  // =====================================================
  // MANEJADORES DE INPUT Y VALIDACIÓN PASO A PASO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value.toUpperCase().slice(0, 20);
    setCodigo(valor);
    if (valor.length < 1) {
      setNombre("");
      setTelefono("");
      setCorreo("");
      setDireccion("");
      setDistrito("");
      setFechaIngreso("");
      setEstado("Sí");
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El RUC del proveedor es obligatorio.";
    } else if (codigo.length > 20) {
      mensaje = "El RUC no puede superar los 20 caracteres.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `El RUC "${codigo}" ya se encuentra registrado.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      setTimeout(() => codigoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarNombreParaMover = () => {
    if (!formularioActivo) return true;
    if (!nombre.trim()) {
      setErrores((prev) => ({ ...prev, nombre: "El nombre o razón social es obligatorio." }));
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarTelefonoParaMover = () => {
    if (!formularioActivo) return true;
    if (!telefono.trim()) {
      setErrores((prev) => ({ ...prev, telefono: "El teléfono es obligatorio." }));
      setTimeout(() => telefonoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, telefono: "" }));
    return true;
  };

  const validarCorreoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!correo.trim()) {
      mensaje = "El correo electrónico es obligatorio.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      mensaje = "Ingrese un correo electrónico válido (ejemplo@dominio.com).";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, correo: mensaje }));
      setTimeout(() => correoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, correo: "" }));
    return true;
  };

  const validarDireccionParaMover = () => {
    if (!formularioActivo) return true;
    if (!direccion.trim()) {
      setErrores((prev) => ({ ...prev, direccion: "La dirección es obligatoria." }));
      setTimeout(() => direccionRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, direccion: "" }));
    return true;
  };

  const validarDistritoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!distrito) {
      mensaje = "Debe seleccionar un distrito.";
    } else if (!distritoExiste(distrito)) {
      mensaje = "El distrito seleccionado no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, distrito: mensaje }));
      setTimeout(() => distritoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, distrito: "" }));
    return true;
  };

  const validarFechaIngresoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    const hoyStr = new Date().toISOString().split("T")[0];

    if (!fechaIngreso) {
      mensaje = "La fecha de ingreso es obligatoria.";
    } else if (fechaIngreso > hoyStr) {
      mensaje = "No se permiten fechas futuras.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, fechaIngreso: mensaje }));
      setTimeout(() => fechaIngresoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, fechaIngreso: "" }));
    return true;
  };

  // =====================================================
  // CONTROL DE CLICS E INTERCEPCIÓN EN CASCADA
  // =====================================================

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover()) e.preventDefault();
  };

  const manejarIntentoTelefono = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover()) e.preventDefault();
  };

  const manejarIntentoCorreo = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarTelefonoParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoDireccion = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarTelefonoParaMover() || !validarCorreoParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoDistrito = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarTelefonoParaMover() || !validarCorreoParaMover() || !validarDireccionParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoFechaIngreso = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarTelefonoParaMover() || !validarCorreoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover()) {
      e.preventDefault();
    }
  };

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarTelefonoParaMover() || !validarCorreoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaIngresoParaMover()) {
      e.preventDefault();
    }
  };

  const prevenirDesenfoque = (e) => {
    if (e.target.closest("button")) return;

    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "BUTTON", "TEXTAREA"].includes(e.target.tagName);

    if (!esControl) {
      const activo = document.activeElement;
      if (activo === codigoRef.current) validarCodigoParaMover();
      else if (activo === nombreRef.current) { if (validarCodigoParaMover()) validarNombreParaMover(); }
      else if (activo === telefonoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover()) validarTelefonoParaMover(); }
      else if (activo === correoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarTelefonoParaMover()) validarCorreoParaMover(); }
      else if (activo === direccionRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarTelefonoParaMover() && validarCorreoParaMover()) validarDireccionParaMover(); }
      else if (activo === distritoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarTelefonoParaMover() && validarCorreoParaMover() && validarDireccionParaMover()) validarDistritoParaMover(); }
      else if (activo === fechaIngresoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarTelefonoParaMover() && validarCorreoParaMover() && validarDireccionParaMover() && validarDistritoParaMover()) validarFechaIngresoParaMover(); }
    }
  };

  const manejarTecla = (e, validador, siguienteRef) => {
    if (e.key === "Tab" || e.key === "Enter") {
      if (!validador()) {
        e.preventDefault();
      } else if (e.key === "Enter") {
        e.preventDefault();
        setTimeout(() => siguienteRef?.current?.focus(), 0);
      }
    }
  };

  // =====================================================
  // OPERACIONES CRUD Y ACCIONES
  // =====================================================

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setTelefono("");
    setCorreo("");
    setDireccion("");
    setDistrito("");
    setFechaIngreso("");
    setEstado("Sí");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const validarTodosLosCampos = () => {
    if (!validarCodigoParaMover()) return false;
    if (!validarNombreParaMover()) return false;
    if (!validarTelefonoParaMover()) return false;
    if (!validarCorreoParaMover()) return false;
    if (!validarDireccionParaMover()) return false;
    if (!validarDistritoParaMover()) return false;
    if (!validarFechaIngresoParaMover()) return false;
    return true;
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const nuevoProveedor = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      direccion: direccion.trim(),
      distrito,
      fechaIngreso,
      estado,
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/proveedores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoProveedor),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al registrar el proveedor.", "error");
        return;
      }

      const proveedorGuardado = datos.proveedor || nuevoProveedor;

      setProveedores((prev) => [...prev, proveedorGuardado]);
      mostrarMensaje("Proveedor registrado correctamente.", "exito");

      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const cargarProveedor = (indice) => {
    if (formularioActivo) {
      mostrarMensaje("Debe guardar o deshacer los cambios antes de seleccionar otro registro.", "error");
      return;
    }
    if (indice < 0 || indice >= proveedores.length) return;

    const prov = proveedores[indice];
    setCodigo(String(prov.codigo || prov.id_proveedor || ""));
    setNombre(prov.nombre || "");
    setTelefono(prov.telefono || "");
    setCorreo(prov.correo || "");
    setDireccion(prov.direccion || "");
    setDistrito(prov.distrito || prov.id_distrito || "");
    setFechaIngreso(prov.fechaIngreso ? prov.fechaIngreso.split("T")[0] : prov.fecha_ingreso ? prov.fecha_ingreso.split("T")[0] : "");
    setEstado(prov.estado || "Sí");

    setCodigoOriginal(prov.codigo || prov.id_proveedor || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un proveedor para editar.", "error");
      return;
    }

    setCodigoOriginal(proveedores[indiceActual].codigo || proveedores[indiceActual].id_proveedor);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const proveedorActualizado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      direccion: direccion.trim(),
      distrito,
      fechaIngreso,
      estado,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/proveedores/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(proveedorActualizado),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al actualizar el proveedor.", "error");
        return;
      }

      const proveedorModificado = datos.proveedor || proveedorActualizado;

      setProveedores((prev) =>
        prev.map((prov, index) =>
          index === indiceActual ? proveedorModificado : prov
        )
      );

      setCodigoOriginal(proveedorModificado.codigo);
      setModo("consulta");
      setErrores({});

      mostrarMensaje("Proveedor actualizado correctamente.", "exito");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const deshacer = () => {
    setErrores({});

    if (modo === "editar" && indiceActual !== -1) {
      cargarProveedor(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    mostrarMensaje("No hay cambios para deshacer.", "error");
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      mostrarMensaje("Debe seleccionar un proveedor de la lista.", "error");
      return;
    }

    const nuevoEstado = estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/proveedores/${codigoOriginal}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al cambiar el estado del proveedor.", "error");
        return;
      }

      setProveedores((prev) =>
        prev.map((prov, index) =>
          index === indiceActual ? { ...prov, estado: nuevoEstado } : prov
        )
      );

      setEstado(nuevoEstado);
      mostrarMensaje(
        nuevoEstado === "Sí"
          ? "Proveedor activado correctamente."
          : "Proveedor desactivado correctamente.",
        "exito"
      );
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const imprimir = () => {
    window.print();
  };

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );
      if (!confirmar) return;
    }

    if (onVolver) {
      onVolver();
    }
  };

  const obtenerNombreDistrito = (codigoDistrito) => {
    const distritoEncontrado = distritos.find(
      (d) => String(d.codigo).toUpperCase() === String(codigoDistrito).toUpperCase()
    );
    return distritoEncontrado
      ? `${distritoEncontrado.codigo} - ${distritoEncontrado.nombre}`
      : codigoDistrito;
  };

  // =====================================================
  // LÓGICA DE FILTRADO Y NAVEGACIÓN
  // =====================================================

  const proveedoresFiltrados = proveedores
    .map((prov, indiceOriginal) => ({ prov, indiceOriginal }))
    .filter(({ prov }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(prov.codigo || prov.id_proveedor || "").toLowerCase().includes(busqueda) ||
        String(prov.nombre || "").toLowerCase().includes(busqueda);

      const coincideEstado =
        filtroEstado === "TODOS" || String(prov.estado || "Sí") === filtroEstado;

      const coincideDistrito =
        filtroDistrito === "TODOS" || String(prov.distrito || prov.id_distrito || "").toUpperCase() === filtroDistrito.toUpperCase();

      return coincideBusqueda && coincideEstado && coincideDistrito;
    });

  const indicesFiltrados = proveedoresFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () =>
    proveedoresFiltrados.length > 0 && cargarProveedor(proveedoresFiltrados[0].indiceOriginal);
  const anterior = () =>
    posicionActualFiltrada > 0 && cargarProveedor(proveedoresFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < proveedoresFiltrados.length - 1 &&
    cargarProveedor(proveedoresFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () =>
    proveedoresFiltrados.length > 0 && cargarProveedor(proveedoresFiltrados[proveedoresFiltrados.length - 1].indiceOriginal);

  return (
    <div className="proveedor-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Gestión de Proveedores</p>
        </div>
        <div>
          <strong>FECHA</strong>
          <p>{fecha}</p>
        </div>
        <div>
          <strong>HORA</strong>
          <p>{hora}</p>
        </div>
      </div>

      {/* FORMULARIO */}
      <div className="proveedor-formulario">
        <h2>Gestión de Proveedores</h2>

        {/* 🌟 MENSAJE DEL SISTEMA INTEGRADO */}
        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        <form onSubmit={modo === "editar" ? actualizar : guardar}>
          <div className="campos-grid">
            
            {/* 1. RUC / ID PROVEEDOR */}
            <div className="campo">
              <label htmlFor="codigo-prov">RUC</label>
              <input
                id="codigo-prov"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                placeholder="Ej: 80012345-6"
                maxLength={20}
                disabled={!formularioActivo}
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && (
                <div className="contador">{codigo.length}/20</div>
              )}
            </div>

            {/* 2. NOMBRE / RAZÓN SOCIAL */}
            <div className="campo">
              <label htmlFor="nombre-prov">Nombre / Razón Social</label>
              <input
                id="nombre-prov"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombreParaMover}
                onMouseDown={manejarIntentoNombre}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, telefonoRef)}
                placeholder="Nombre o Razón Social"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.nombre ? "campo-error" : ""}
              />
              {formularioActivo && errores.nombre && (
                <small className="error">⚠ {errores.nombre}</small>
              )}
              {formularioActivo && (
                <div className="contador">{nombre.length}/100</div>
              )}
            </div>

            {/* 3. TELÉFONO */}
            <div className="campo">
              <label htmlFor="telefono-prov">Teléfono</label>
              <input
                id="telefono-prov"
                ref={telefonoRef}
                type="text"
                inputMode="tel"
                value={telefono}
                onChange={(e) => {
                  setTelefono(e.target.value);
                  setErrores((prev) => ({ ...prev, telefono: "" }));
                }}
                onBlur={validarTelefonoParaMover}
                onMouseDown={manejarIntentoTelefono}
                onKeyDown={(e) => manejarTecla(e, validarTelefonoParaMover, correoRef)}
                placeholder="Ej: 021123456"
                maxLength={20}
                disabled={!formularioActivo}
                className={errores.telefono ? "campo-error" : ""}
              />
              {formularioActivo && errores.telefono && (
                <small className="error">⚠ {errores.telefono}</small>
              )}
              {formularioActivo && (
                <div className="contador">{telefono.length}/20</div>
              )}
            </div>

            {/* 4. CORREO ELECTRÓNICO */}
            <div className="campo">
              <label htmlFor="correo-prov">Correo Electrónico</label>
              <input
                id="correo-prov"
                ref={correoRef}
                type="email"
                value={correo}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  setErrores((prev) => ({ ...prev, correo: "" }));
                }}
                onBlur={validarCorreoParaMover}
                onMouseDown={manejarIntentoCorreo}
                onKeyDown={(e) => manejarTecla(e, validarCorreoParaMover, direccionRef)}
                placeholder="ejemplo@proveedor.com"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.correo ? "campo-error" : ""}
              />
              {formularioActivo && errores.correo && (
                <small className="error">⚠ {errores.correo}</small>
              )}
              {formularioActivo && (
                <div className="contador">{correo.length}/100</div>
              )}
            </div>

            {/* 5. DIRECCIÓN */}
            <div className="campo">
              <label htmlFor="direccion-prov">Dirección</label>
              <input
                id="direccion-prov"
                ref={direccionRef}
                type="text"
                value={direccion}
                onChange={(e) => {
                  setDireccion(e.target.value);
                  setErrores((prev) => ({ ...prev, direccion: "" }));
                }}
                onBlur={validarDireccionParaMover}
                onMouseDown={manejarIntentoDireccion}
                onKeyDown={(e) => manejarTecla(e, validarDireccionParaMover, distritoRef)}
                placeholder="Dirección del proveedor"
                maxLength={150}
                disabled={!formularioActivo}
                className={errores.direccion ? "campo-error" : ""}
              />
              {formularioActivo && errores.direccion && (
                <small className="error">⚠ {errores.direccion}</small>
              )}
              {formularioActivo && (
                <div className="contador">{direccion.length}/150</div>
              )}
            </div>

            {/* 6. DISTRITO */}
            <div className="campo">
              <label htmlFor="distrito-prov">Distrito</label>
              <select
                id="distrito-prov"
                ref={distritoRef}
                value={distrito}
                onChange={(e) => {
                  setDistrito(e.target.value);
                  setErrores((prev) => ({ ...prev, distrito: "" }));
                }}
                onBlur={validarDistritoParaMover}
                onMouseDown={manejarIntentoDistrito}
                onKeyDown={(e) => manejarTecla(e, validarDistritoParaMover, fechaIngresoRef)}
                disabled={!formularioActivo}
                className={errores.distrito ? "campo-error" : ""}
              >
                <option value="">
                  {distritos.length === 0
                    ? "No hay distritos registrados"
                    : "Seleccione un distrito"}
                </option>
                {distritos.map((dist) => (
                  <option key={dist.codigo} value={dist.codigo}>
                    {dist.codigo} - {dist.nombre}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.distrito && (
                <small className="error">⚠ {errores.distrito}</small>
              )}
            </div>

            {/* 7. FECHA DE INGRESO */}
            <div className="campo">
              <label htmlFor="fecha-ingreso-prov">Fecha de Ingreso</label>
              <input
                id="fecha-ingreso-prov"
                ref={fechaIngresoRef}
                type="date"
                max={new Date().toISOString().split("T")[0]}
                value={fechaIngreso}
                onChange={(e) => {
                  setFechaIngreso(e.target.value);
                  setErrores((prev) => ({ ...prev, fechaIngreso: "" }));
                }}
                onBlur={validarFechaIngresoParaMover}
                onMouseDown={manejarIntentoFechaIngreso}
                onKeyDown={(e) => manejarTecla(e, validarFechaIngresoParaMover, estadoRef)}
                disabled={!formularioActivo}
                className={errores.fechaIngreso ? "campo-error" : ""}
              />
              {formularioActivo && errores.fechaIngreso && (
                <small className="error">⚠ {errores.fechaIngreso}</small>
              )}
            </div>

            {/* 8. ESTADO */}
            <div className="campo">
              <label htmlFor="estado-prov">Estado</label>
              <select
                id="estado-prov"
                ref={estadoRef}
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                onMouseDown={manejarIntentoEstado}
                disabled={!formularioActivo}
              >
                <option value="Sí">Sí (Activo)</option>
                <option value="No">No (Inactivo)</option>
              </select>
            </div>

          </div>
        </form>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button
          type="button"
          onClick={modo === "editar" ? actualizar : guardar}
          disabled={!formularioActivo}
        >
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button
          type="button"
          onClick={editar}
          disabled={indiceActual === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button
          type="button"
          onClick={activarDesactivar}
          disabled={indiceActual === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">toggle_on</span> Activar / Desactivar
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="proveedor-listado">
        <div className="listado-header">
          <div>
            <h2>Proveedores Registrados</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar sus datos.
            </p>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        {proveedores.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Proveedor</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="RUC o nombre"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>

            <div className="filtro-grupo">
              <label>Estado</label>
              <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
                <option value="TODOS">Todos</option>
                <option value="Sí">Activo (Sí)</option>
                <option value="No">Inactivo (No)</option>
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Distrito</label>
              <select value={filtroDistrito} onChange={(e) => setFiltroDistrito(e.target.value)}>
                <option value="TODOS">Todos los distritos</option>
                {distritos.map((d) => (
                  <option key={d.codigo} value={d.codigo}>
                    {d.codigo} - {d.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {proveedores.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay proveedores registrados.</p>
            <small>Presione "Nuevo" para registrar el primer proveedor.</small>
          </div>
        ) : proveedoresFiltrados.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
          </div>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>RUC</th>
                  <th>Nombre / Razón Social</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Dirección</th>
                  <th>Distrito</th>
                  <th>Fecha Ingreso</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {proveedoresFiltrados.map(({ prov, indiceOriginal }, index) => (
                  <tr
                    key={prov.codigo || prov.id_proveedor || index}
                    onClick={() => cargarProveedor(indiceOriginal)}
                    className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                  >
                    <td>{index + 1}</td>
                    <td>{prov.codigo || prov.id_proveedor}</td>
                    <td>{prov.nombre}</td>
                    <td>{prov.telefono}</td>
                    <td>{prov.correo}</td>
                    <td>{prov.direccion}</td>
                    <td>{obtenerNombreDistrito(prov.distrito || prov.id_distrito)}</td>
                    <td>{prov.fechaIngreso ? prov.fechaIngreso.split("T")[0] : prov.fecha_ingreso ? prov.fecha_ingreso.split("T")[0] : ""}</td>
                    <td>{prov.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* NAVEGACIÓN */}
        <div className="botones-navegacion">
          <button type="button" onClick={primero} disabled={proveedoresFiltrados.length === 0 || posicionActualFiltrada === 0}>
            <span className="material-symbols-outlined">first_page</span> Primero
          </button>
          <button type="button" onClick={anterior} disabled={posicionActualFiltrada <= 0}>
            <span className="material-symbols-outlined">navigate_before</span> Anterior
          </button>
          <button
            type="button"
            onClick={siguiente}
            disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= proveedoresFiltrados.length - 1}
          >
            Siguiente <span className="material-symbols-outlined">navigate_next</span>
          </button>
          <button
            type="button"
            onClick={ultimo}
            disabled={proveedoresFiltrados.length === 0 || posicionActualFiltrada === proveedoresFiltrados.length - 1}
          >
            Último <span className="material-symbols-outlined">last_page</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Proveedor;