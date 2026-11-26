import { useState, useRef } from "react";
import "./Cliente.css";

function Cliente({
  clientes = [],
  setClientes,
  distritos = [],
  onVolver,
}) {
  // =====================================================
  // DATOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState(""); // Cédula o RUC (id_cliente) con soporte para letras y guiones
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [fechaIngreso, setFechaIngreso] = useState(""); // Fecha de Ingreso
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [distrito, setDistrito] = useState("");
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
  const [filtroDistrito, setFiltroDistrito] = useState("TODOS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroDistrito("TODOS");
    setFiltroEstado("TODOS");
  };

  // =====================================================
  // REFERENCIAS
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const apellidoRef = useRef(null);
  const fechaNacimientoRef = useRef(null);
  const fechaIngresoRef = useRef(null);
  const telefonoRef = useRef(null);
  const correoRef = useRef(null);
  const direccionRef = useRef(null);
  const distritoRef = useRef(null);
  const estadoRef = useRef(null);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // =====================================================
  // CÁLCULOS DE FECHAS (EDAD MÍNIMA DE 5 AÑOS)
  // =====================================================
  const hoy = new Date();
  const hoyStr = hoy.toISOString().split("T")[0];

  // Calculamos la fecha máxima permitida para la fecha de nacimiento (hace exactamente 5 años)
  const fechaHace5Anios = new Date(hoy);
  fechaHace5Anios.setFullYear(hoy.getFullYear() - 5);
  const maxFechaNacimientoStr = fechaHace5Anios.toISOString().split("T")[0];

  // =====================================================
  // VALIDACIONES BÁSICAS Y AUXILIARES
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return clientes.some(
      (cli, index) =>
        index !== excluirIndice &&
        String(cli.codigo || cli.id_cliente || "").trim().toUpperCase() === String(valor || "").trim().toUpperCase()
    );
  };

  const distritoExiste = (valor) => {
    return distritos.some(
      (d) => String(d.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
  };

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // =====================================================
  // MANEJADORES DE INPUT Y VALIDACIÓN PASO A PASO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value.slice(0, 20); 
    setCodigo(valor);
    if (valor.length < 1) {
      setNombre("");
      setApellido("");
      setFechaNacimiento("");
      setFechaIngreso("");
      setTelefono("");
      setCorreo("");
      setDireccion("");
      setDistrito("");
      setEstado("Sí");
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "La Cédula / RUC es obligatoria.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `La Cédula / RUC "${codigo}" ya se encuentra registrada.`;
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
      setErrores((prev) => ({ ...prev, nombre: "El nombre es obligatorio." }));
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarApellidoParaMover = () => {
    if (!formularioActivo) return true;
    if (!apellido.trim()) {
      setErrores((prev) => ({ ...prev, apellido: "El apellido es obligatorio." }));
      setTimeout(() => apellidoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, apellido: "" }));
    return true;
  };

  const validarFechaNacimientoParaMover = () => {
    if (!formularioActivo) return true;
    if (!fechaNacimiento) {
      setErrores((prev) => ({ ...prev, fechaNacimiento: "La fecha de nacimiento es obligatoria." }));
      setTimeout(() => fechaNacimientoRef.current?.focus(), 0);
      return false;
    }

    const fechaIngresada = new Date(fechaNacimiento);
    const fechaLimite = new Date(fechaHace5Anios);
    fechaLimite.setHours(0, 0, 0, 0);
    fechaIngresada.setHours(0, 0, 0, 0);

    if (fechaIngresada > fechaLimite) {
      setErrores((prev) => ({ ...prev, fechaNacimiento: "El cliente debe tener al menos 5 años de edad." }));
      setTimeout(() => fechaNacimientoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, fechaNacimiento: "" }));
    return true;
  };

  const validarFechaIngresoParaMover = () => {
    if (!formularioActivo) return true;
    if (!fechaIngreso) {
      setErrores((prev) => ({ ...prev, fechaIngreso: "La fecha de ingreso es obligatoria." }));
      setTimeout(() => fechaIngresoRef.current?.focus(), 0);
      return false;
    }
    const fechaIng = new Date(fechaIngreso);
    const h = new Date();
    h.setHours(0, 0, 0, 0);

    if (fechaIng > h) {
      setErrores((prev) => ({ ...prev, fechaIngreso: "La fecha de ingreso no puede ser futura." }));
      setTimeout(() => fechaIngresoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, fechaIngreso: "" }));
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
    if (!correo.trim()) {
      setErrores((prev) => ({ ...prev, correo: "El correo es obligatorio." }));
      setTimeout(() => correoRef.current?.focus(), 0);
      return false;
    } else if (!validarEmail(correo)) {
      setErrores((prev) => ({ ...prev, correo: "Formato de correo inválido." }));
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

  const validarEstadoParaMover = () => {
    if (!formularioActivo) return true;
    if (!estado) {
      setErrores((prev) => ({ ...prev, estado: "Debe seleccionar el estado." }));
      setTimeout(() => estadoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, estado: "" }));
    return true;
  };

  // =====================================================
  // INTERCEPCIÓN DE CLICS EN CASCADA
  // =====================================================

  const manejarIntentoNombre = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover()) e.preventDefault(); };
  const manejarIntentoApellido = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover()) e.preventDefault(); };
  const manejarIntentoFechaNacimiento = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover()) e.preventDefault(); };
  const manejarIntentoFechaIngreso = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarFechaNacimientoParaMover()) e.preventDefault(); };
  const manejarIntentoTelefono = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaIngresoParaMover()) e.preventDefault(); };
  const manejarIntentoCorreo = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaIngresoParaMover() || !validarTelefonoParaMover()) e.preventDefault(); };
  const manejarIntentoDireccion = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaIngresoParaMover() || !validarTelefonoParaMover() || !validarCorreoParaMover()) e.preventDefault(); };
  const manejarIntentoDistrito = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaIngresoParaMover() || !validarTelefonoParaMover() || !validarCorreoParaMover() || !validarDireccionParaMover()) e.preventDefault(); };
  const manejarIntentoEstado = (e) => { if (!formularioActivo) return; if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaIngresoParaMover() || !validarTelefonoParaMover() || !validarCorreoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover()) e.preventDefault(); };

  const prevenirDesenfoque = (e) => {
    if (e.target.closest("button")) return;
    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "BUTTON", "TEXTAREA"].includes(e.target.tagName);
    if (!esControl) {
      const activo = document.activeElement;
      if (activo === codigoRef.current) validarCodigoParaMover();
      else if (activo === nombreRef.current) { if (validarCodigoParaMover()) validarNombreParaMover(); }
      else if (activo === apellidoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover()) validarApellidoParaMover(); }
      else if (activo === fechaNacimientoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover()) validarFechaNacimientoParaMover(); }
      else if (activo === fechaIngresoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarFechaNacimientoParaMover()) validarFechaIngresoParaMover(); }
      else if (activo === telefonoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarFechaNacimientoParaMover() && validarFechaIngresoParaMover()) validarTelefonoParaMover(); }
      else if (activo === correoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarFechaNacimientoParaMover() && validarFechaIngresoParaMover() && validarTelefonoParaMover()) validarCorreoParaMover(); }
      else if (activo === direccionRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarFechaNacimientoParaMover() && validarFechaIngresoParaMover() && validarTelefonoParaMover() && validarCorreoParaMover()) validarDireccionParaMover(); }
      else if (activo === distritoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarFechaNacimientoParaMover() && validarFechaIngresoParaMover() && validarTelefonoParaMover() && validarCorreoParaMover() && validarDireccionParaMover()) validarDistritoParaMover(); }
      else if (activo === estadoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarFechaNacimientoParaMover() && validarFechaIngresoParaMover() && validarTelefonoParaMover() && validarCorreoParaMover() && validarDireccionParaMover() && validarDistritoParaMover()) validarEstadoParaMover(); }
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
    setApellido("");
    setFechaNacimiento("");
    setFechaIngreso("");
    setTelefono("");
    setCorreo("");
    setDireccion("");
    setDistrito("");
    setEstado("Sí");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");
    setTimeout(() => codigoRef.current?.focus(), 100);
  };

  const validarTodosLosCampos = () => {
    return (
      validarCodigoParaMover() &&
      validarNombreParaMover() &&
      validarApellidoParaMover() &&
      validarFechaNacimientoParaMover() &&
      validarFechaIngresoParaMover() &&
      validarTelefonoParaMover() &&
      validarCorreoParaMover() &&
      validarDireccionParaMover() &&
      validarDistritoParaMover() &&
      validarEstadoParaMover()
    );
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const nuevoCliente = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fechaNacimiento,
      fechaIngreso,
      telefono: telefono.trim(),
      correo: correo.trim(),
      direccion: direccion.trim(),
      distrito,
      estado,
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoCliente),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al registrar el cliente.", "error");
        return;
      }

      setClientes((prev) => [...prev, datos.cliente || nuevoCliente]);
      mostrarMensaje("Cliente registrado correctamente.", "exito");

      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const cargarCliente = (indice) => {
    if (formularioActivo) {
      mostrarMensaje("Debe guardar o deshacer los cambios antes de seleccionar otro registro.", "error");
      return;
    }
    if (indice < 0 || indice >= clientes.length) return;

    const cli = clientes[indice];
    setCodigo(String(cli.codigo || cli.id_cliente || ""));
    setNombre(cli.nombre || "");
    setApellido(cli.apellido || "");
    setFechaNacimiento(cli.fechaNacimiento ? cli.fechaNacimiento.split("T")[0] : cli.fecha_nacimiento ? cli.fecha_nacimiento.split("T")[0] : "");
    setFechaIngreso(cli.fechaIngreso ? cli.fechaIngreso.split("T")[0] : cli.fecha_ingreso ? cli.fecha_ingreso.split("T")[0] : "");
    setTelefono(cli.telefono || "");
    setCorreo(cli.correo || "");
    setDireccion(cli.direccion || "");
    setDistrito(cli.distrito || cli.id_distrito || "");
    setEstado(cli.estado || "Sí");

    setCodigoOriginal(cli.codigo || cli.id_cliente || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      mostrarMensaje("Seleccione un cliente para editar.", "error");
      return;
    }
    setCodigoOriginal(clientes[indiceActual].codigo || clientes[indiceActual].id_cliente);
    setErrores({});
    setModo("editar");
    setTimeout(() => codigoRef.current?.focus(), 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const clienteActualizado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fechaNacimiento,
      fechaIngreso,
      telefono: telefono.trim(),
      correo: correo.trim(),
      direccion: direccion.trim(),
      distrito,
      estado,
    };

    try {
      const respuesta = await fetch(`http://localhost:5000/api/clientes/${codigoOriginal}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clienteActualizado),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al actualizar el cliente.", "error");
        return;
      }

      setClientes((prev) =>
        prev.map((cli, index) => (index === indiceActual ? (datos.cliente || clienteActualizado) : cli))
      );

      setCodigoOriginal(clienteActualizado.codigo);
      setModo("consulta");
      setErrores({});
      mostrarMensaje("Cliente actualizado correctamente.", "exito");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const deshacer = () => {
    setErrores({});
    if (modo === "editar" && indiceActual !== -1) {
      cargarCliente(indiceActual);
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

  const imprimir = () => window.print();

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm("Hay cambios sin guardar. ¿Desea salir?");
      if (!confirmar) return;
    }
    if (onVolver) onVolver();
  };

  // =====================================================
  // LÓGICA DE FILTRADO Y NAVEGACIÓN
  // =====================================================

  const obtenerNombreDistrito = (codigoDistrito) => {
    const dist = distritos.find(
      (d) => String(d.codigo).toUpperCase() === String(codigoDistrito).toUpperCase()
    );
    return dist ? `${dist.codigo} - ${dist.nombre}` : codigoDistrito;
  };

  const clientesFiltrados = clientes
    .map((cli, indiceOriginal) => ({ cli, indiceOriginal }))
    .filter(({ cli }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(cli.codigo || cli.id_cliente || "").toLowerCase().includes(busqueda) ||
        String(cli.nombre || "").toLowerCase().includes(busqueda) ||
        String(cli.apellido || "").toLowerCase().includes(busqueda);

      const coincideDistrito =
        filtroDistrito === "TODOS" || String(cli.distrito || cli.id_distrito || "").toUpperCase() === filtroDistrito.toUpperCase();

      const coincideEstado =
        filtroEstado === "TODOS" || String(cli.estado || "").toUpperCase() === filtroEstado.toUpperCase();

      return coincideBusqueda && coincideDistrito && coincideEstado;
    });

  const indicesFiltrados = clientesFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () => clientesFiltrados.length > 0 && cargarCliente(clientesFiltrados[0].indiceOriginal);
  const anterior = () => posicionActualFiltrada > 0 && cargarCliente(clientesFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () => posicionActualFiltrada >= 0 && posicionActualFiltrada < clientesFiltrados.length - 1 && cargarCliente(clientesFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () => clientesFiltrados.length > 0 && cargarCliente(clientesFiltrados[clientesFiltrados.length - 1].indiceOriginal);

  return (
    <div className="cliente-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Clientes y Proveedores - Clientes</p>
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
      <div className="cliente-formulario">
        <h2>Gestión de Clientes</h2>
        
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
            
            {/* 1. CÉDULA / RUC */}
            <div className="campo">
              <label htmlFor="cedula-cli">Cédula / RUC</label>
              <input
                id="cedula-cli"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                placeholder="Ej: 1234567 o 80001234-5"
                maxLength={20}
                disabled={!formularioActivo}
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && <small className="error">⚠ {errores.codigo}</small>}
              {formularioActivo && <div className="contador">{codigo.length}/20</div>}
            </div>

            {/* 2. NOMBRE */}
            <div className="campo">
              <label htmlFor="nombre-cli">Nombre</label>
              <input
                id="nombre-cli"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => { setNombre(e.target.value); setErrores((prev) => ({ ...prev, nombre: "" })); }}
                onBlur={validarNombreParaMover}
                onMouseDown={manejarIntentoNombre}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, apellidoRef)}
                placeholder="Nombre del cliente"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.nombre ? "campo-error" : ""}
              />
              {formularioActivo && errores.nombre && <small className="error">⚠ {errores.nombre}</small>}
              {formularioActivo && <div className="contador">{nombre.length}/100</div>}
            </div>

            {/* 3. APELLIDO */}
            <div className="campo">
              <label htmlFor="apellido-cli">Apellido</label>
              <input
                id="apellido-cli"
                ref={apellidoRef}
                type="text"
                value={apellido}
                onChange={(e) => { setApellido(e.target.value); setErrores((prev) => ({ ...prev, apellido: "" })); }}
                onBlur={validarApellidoParaMover}
                onMouseDown={manejarIntentoApellido}
                onKeyDown={(e) => manejarTecla(e, validarApellidoParaMover, fechaNacimientoRef)}
                placeholder="Apellido del cliente"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.apellido ? "campo-error" : ""}
              />
              {formularioActivo && errores.apellido && <small className="error">⚠ {errores.apellido}</small>}
              {formularioActivo && <div className="contador">{apellido.length}/100</div>}
            </div>

            {/* 4. FECHA DE NACIMIENTO (Restringida a mínimo 5 años atrás) */}
            <div className="campo">
              <label htmlFor="fnac-cli">Fecha de Nacimiento</label>
              <input
                id="fnac-cli"
                ref={fechaNacimientoRef}
                type="date"
                max={maxFechaNacimientoStr} 
                value={fechaNacimiento}
                onChange={(e) => { setFechaNacimiento(e.target.value); setErrores((prev) => ({ ...prev, fechaNacimiento: "" })); }}
                onBlur={validarFechaNacimientoParaMover}
                onMouseDown={manejarIntentoFechaNacimiento}
                onKeyDown={(e) => manejarTecla(e, validarFechaNacimientoParaMover, fechaIngresoRef)}
                disabled={!formularioActivo}
                className={errores.fechaNacimiento ? "campo-error" : ""}
              />
              {formularioActivo && errores.fechaNacimiento && <small className="error">⚠ {errores.fechaNacimiento}</small>}
            </div>

            {/* 5. FECHA DE INGRESO */}
            <div className="campo">
              <label htmlFor="fing-cli">Fecha de Ingreso</label>
              <input
                id="fing-cli"
                ref={fechaIngresoRef}
                type="date"
                max={hoyStr}
                value={fechaIngreso}
                onChange={(e) => { setFechaIngreso(e.target.value); setErrores((prev) => ({ ...prev, fechaIngreso: "" })); }}
                onBlur={validarFechaIngresoParaMover}
                onMouseDown={manejarIntentoFechaIngreso}
                onKeyDown={(e) => manejarTecla(e, validarFechaIngresoParaMover, telefonoRef)}
                disabled={!formularioActivo}
                className={errores.fechaIngreso ? "campo-error" : ""}
              />
              {formularioActivo && errores.fechaIngreso && <small className="error">⚠ {errores.fechaIngreso}</small>}
            </div>

            {/* 6. TELÉFONO */}
            <div className="campo">
              <label htmlFor="telefono-cli">Teléfono</label>
              <input
                id="telefono-cli"
                ref={telefonoRef}
                type="text"
                inputMode="tel"
                value={telefono}
                onChange={(e) => { setTelefono(e.target.value); setErrores((prev) => ({ ...prev, telefono: "" })); }}
                onBlur={validarTelefonoParaMover}
                onMouseDown={manejarIntentoTelefono}
                onKeyDown={(e) => manejarTecla(e, validarTelefonoParaMover, correoRef)}
                placeholder="Ej: 0981123456"
                maxLength={20}
                disabled={!formularioActivo}
                className={errores.telefono ? "campo-error" : ""}
              />
              {formularioActivo && errores.telefono && <small className="error">⚠ {errores.telefono}</small>}
              {formularioActivo && <div className="contador">{telefono.length}/20</div>}
            </div>

            {/* 7. CORREO */}
            <div className="campo">
              <label htmlFor="correo-cli">Correo Electrónico</label>
              <input
                id="correo-cli"
                ref={correoRef}
                type="email"
                value={correo}
                onChange={(e) => { setCorreo(e.target.value); setErrores((prev) => ({ ...prev, correo: "" })); }}
                onBlur={validarCorreoParaMover}
                onMouseDown={manejarIntentoCorreo}
                onKeyDown={(e) => manejarTecla(e, validarCorreoParaMover, direccionRef)}
                placeholder="cliente@correo.com"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.correo ? "campo-error" : ""}
              />
              {formularioActivo && errores.correo && <small className="error">⚠ {errores.correo}</small>}
              {formularioActivo && <div className="contador">{correo.length}/100</div>}
            </div>

            {/* 8. DIRECCIÓN */}
            <div className="campo">
              <label htmlFor="direccion-cli">Dirección</label>
              <input
                id="direccion-cli"
                ref={direccionRef}
                type="text"
                value={direccion}
                onChange={(e) => { setDireccion(e.target.value); setErrores((prev) => ({ ...prev, direccion: "" })); }}
                onBlur={validarDireccionParaMover}
                onMouseDown={manejarIntentoDireccion}
                onKeyDown={(e) => manejarTecla(e, validarDireccionParaMover, distritoRef)}
                placeholder="Dirección del cliente"
                maxLength={150}
                disabled={!formularioActivo}
                className={errores.direccion ? "campo-error" : ""}
              />
              {formularioActivo && errores.direccion && <small className="error">⚠ {errores.direccion}</small>}
              {formularioActivo && <div className="contador">{direccion.length}/150</div>}
            </div>

            {/* 9. DISTRITO */}
            <div className="campo">
              <label htmlFor="distrito-cli">Distrito</label>
              <select
                id="distrito-cli"
                ref={distritoRef}
                value={distrito}
                onChange={(e) => { setDistrito(e.target.value); setErrores((prev) => ({ ...prev, distrito: "" })); }}
                onBlur={validarDistritoParaMover}
                onMouseDown={manejarIntentoDistrito}
                onKeyDown={(e) => manejarTecla(e, validarDistritoParaMover, estadoRef)}
                disabled={!formularioActivo}
                className={errores.distrito ? "campo-error" : ""}
              >
                <option value="">{distritos.length === 0 ? "No hay distritos registrados" : "Seleccione un distrito"}</option>
                {distritos.map((dist) => (
                  <option key={dist.codigo} value={dist.codigo}>
                    {dist.codigo} - {dist.nombre}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.distrito && <small className="error">⚠ {errores.distrito}</small>}
            </div>

            {/* 10. ESTADO */}
            <div className="campo">
              <label htmlFor="estado-cli">Estado</label>
              <select
                id="estado-cli"
                ref={estadoRef}
                value={estado}
                onChange={(e) => { setEstado(e.target.value); setErrores((prev) => ({ ...prev, estado: "" })); }}
                onBlur={validarEstadoParaMover}
                onMouseDown={manejarIntentoEstado}
                onKeyDown={(e) => manejarTecla(e, validarEstadoParaMover, null)}
                disabled={!formularioActivo}
                className={errores.estado ? "campo-error" : ""}
              >
                <option value="Sí">Sí (Activo)</option>
                <option value="No">No (Inactivo)</option>
              </select>
              {formularioActivo && errores.estado && <small className="error">⚠ {errores.estado}</small>}
            </div>
          </div>
        </form>
      </div>

      {/* BOTONES DE OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button type="button" onClick={modo === "editar" ? actualizar : guardar} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button type="button" onClick={editar} disabled={indiceActual === -1 || formularioActivo}>
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO DE CLIENTES */}
      <div className="cliente-listado">
        <div className="listado-header">
          <div>
            <h2>Clientes Registrados</h2>
            <p className="descripcion-listado">Seleccione un registro para consultar sus datos.</p>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        {clientes.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Cliente</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Cédula/RUC, nombre o apellido"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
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
            <div className="filtro-grupo">
              <label>Estado</label>
              <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
                <option value="TODOS">Todos</option>
                <option value="Sí">Sí</option>
                <option value="No">No</option>
              </select>
            </div>
            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {/* TABLA DE REGISTROS */}
        {clientes.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay clientes registrados.</p>
            <small>Presione "Nuevo" para registrar el primer cliente.</small>
          </div>
        ) : clientesFiltrados.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
          </div>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cédula / RUC</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Fecha Nac.</th>
                  <th>Fecha Ingreso</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Dirección</th>
                  <th>Distrito</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map(({ cli, indiceOriginal }, index) => (
                  <tr
                    key={cli.codigo || cli.id_cliente || index}
                    onClick={() => cargarCliente(indiceOriginal)}
                    className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                  >
                    <td>{index + 1}</td>
                    <td>{cli.codigo || cli.id_cliente}</td>
                    <td>{cli.nombre}</td>
                    <td>{cli.apellido || "-"}</td>
                    <td>{cli.fechaNacimiento ? cli.fechaNacimiento.split("T")[0] : cli.fecha_nacimiento ? cli.fecha_nacimiento.split("T")[0] : "-"}</td>
                    <td>{cli.fechaIngreso ? cli.fechaIngreso.split("T")[0] : cli.fecha_ingreso ? cli.fecha_ingreso.split("T")[0] : "-"}</td>
                    <td>{cli.telefono}</td>
                    <td>{cli.correo}</td>
                    <td>{cli.direccion}</td>
                    <td>{obtenerNombreDistrito(cli.distrito || cli.id_distrito)}</td>
                    <td>{cli.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* NAVEGACIÓN */}
        <div className="botones-navegacion">
          <button type="button" onClick={primero} disabled={clientesFiltrados.length === 0 || posicionActualFiltrada === 0}>
            <span className="material-symbols-outlined">first_page</span> Primero
          </button>
          <button type="button" onClick={anterior} disabled={posicionActualFiltrada <= 0}>
            <span className="material-symbols-outlined">navigate_before</span> Anterior
          </button>
          <button type="button" onClick={siguiente} disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= clientesFiltrados.length - 1}>
            Siguiente <span className="material-symbols-outlined">navigate_next</span>
          </button>
          <button type="button" onClick={ultimo} disabled={clientesFiltrados.length === 0 || posicionActualFiltrada === clientesFiltrados.length - 1}>
            Último <span className="material-symbols-outlined">last_page</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cliente;