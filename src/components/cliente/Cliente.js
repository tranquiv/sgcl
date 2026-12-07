import { useState, useRef } from "react";
import "./Cliente.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Cliente({
  clientes = [],
  setClientes,
  onVolver,
}) {
  // =====================================================
  // CÁLCULOS DE FECHAS
  // =====================================================
  const hoy = new Date();
  const hoyStr = hoy.toISOString().split("T")[0];

  const fechaHace5Anios = new Date(hoy);
  fechaHace5Anios.setFullYear(hoy.getFullYear() - 5);
  const maxFechaNacimientoStr = fechaHace5Anios.toISOString().split("T")[0];

  // =====================================================
  // DATOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [fechaIngreso, setFechaIngreso] = useState(hoyStr);
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  // =====================================================
  // FILTROS DE BÚSQUEDA
  // =====================================================
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const limpiarFiltros = () => {
    setBusquedaTexto("");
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
  const estadoRef = useRef(null);

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // =====================================================
  // VALIDACIONES BÁSICAS Y AUXILIARES
  // =====================================================
  const codigoExiste = (valor, excluirIndice = -1) => {
    return clientes.some(
      (cli, index) =>
        index !== excluirIndice &&
        String(cli.codigo || cli.id_cliente || "").trim().toUpperCase() ===
          String(valor || "").trim().toUpperCase()
    );
  };

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // =====================================================
  // MANEJADORES DE INPUT Y VALIDACIÓN
  // =====================================================
  const manejarCodigo = (e) => {
    const valor = e.target.value.slice(0, 20);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigo = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "La Cédula / RUC es obligatoria.";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `La Cédula / RUC "${codigo}" ya se encuentra registrada.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      return false;
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarNombre = () => {
    if (!formularioActivo) return true;
    if (!nombre.trim()) {
      setErrores((prev) => ({ ...prev, nombre: "El nombre es obligatorio." }));
      return false;
    }
    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarFechaNacimiento = () => {
    if (!formularioActivo || !fechaNacimiento) {
      setErrores((prev) => ({ ...prev, fechaNacimiento: "" }));
      return true;
    }
    const fechaIngresada = new Date(fechaNacimiento);
    const fechaLimite = new Date(fechaHace5Anios);
    fechaLimite.setHours(0, 0, 0, 0);
    fechaIngresada.setHours(0, 0, 0, 0);

    if (fechaIngresada > fechaLimite) {
      setErrores((prev) => ({
        ...prev,
        fechaNacimiento: "El cliente debe tener al menos 5 años de edad.",
      }));
      return false;
    }
    setErrores((prev) => ({ ...prev, fechaNacimiento: "" }));
    return true;
  };

  const validarFechaIngreso = () => {
    if (!formularioActivo || !fechaIngreso) {
      setErrores((prev) => ({ ...prev, fechaIngreso: "" }));
      return true;
    }
    const fechaIng = new Date(fechaIngreso);
    const h = new Date();
    h.setHours(0, 0, 0, 0);

    if (fechaIng > h) {
      setErrores((prev) => ({
        ...prev,
        fechaIngreso: "La fecha de ingreso no puede ser futura.",
      }));
      return false;
    }
    setErrores((prev) => ({ ...prev, fechaIngreso: "" }));
    return true;
  };

  const validarCorreo = () => {
    if (!formularioActivo || !correo.trim()) {
      setErrores((prev) => ({ ...prev, correo: "" }));
      return true;
    }
    if (!validarEmail(correo.trim())) {
      setErrores((prev) => ({
        ...prev,
        correo: "Formato de correo inválido.",
      }));
      return false;
    }
    setErrores((prev) => ({ ...prev, correo: "" }));
    return true;
  };

  const validarTodosLosCampos = () => {
    const okCodigo = validarCodigo();
    const okNombre = validarNombre();
    const okFechaNac = validarFechaNacimiento();
    const okFechaIng = validarFechaIngreso();
    const okCorreo = validarCorreo();

    if (!okCodigo) {
      setTimeout(() => codigoRef.current?.focus(), 0);
      return false;
    }
    if (!okNombre) {
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }
    if (!okFechaNac) {
      setTimeout(() => fechaNacimientoRef.current?.focus(), 0);
      return false;
    }
    if (!okFechaIng) {
      setTimeout(() => fechaIngresoRef.current?.focus(), 0);
      return false;
    }
    if (!okCorreo) {
      setTimeout(() => correoRef.current?.focus(), 0);
      return false;
    }
    return true;
  };

  const manejarTecla = (e, siguienteRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      setTimeout(() => siguienteRef?.current?.focus(), 0);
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
    setFechaIngreso(hoyStr);
    setTelefono("");
    setCorreo("");
    setDireccion("");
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

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const nuevoCliente = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fechaNacimiento: fechaNacimiento || null,
      fechaIngreso: fechaIngreso || hoyStr,
      telefono: telefono.trim(),
      correo: correo.trim(),
      direccion: direccion.trim(),
      estado,
    };

    try {
      const respuesta = await fetch(`${API_URL}/api/clientes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoCliente),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al registrar el cliente.",
          "error"
        );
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
      mostrarMensaje(
        "Debe guardar o deshacer los cambios antes de seleccionar otro registro.",
        "error"
      );
      return;
    }
    if (indice < 0 || indice >= clientes.length) return;

    const cli = clientes[indice];
    setCodigo(String(cli.codigo || cli.id_cliente || ""));
    setNombre(cli.nombre || "");
    setApellido(cli.apellido || "");
    setFechaNacimiento(
      cli.fechaNacimiento
        ? String(cli.fechaNacimiento).split("T")[0]
        : cli.fecha_nacimiento
        ? String(cli.fecha_nacimiento).split("T")[0]
        : ""
    );
    setFechaIngreso(
      cli.fechaIngreso
        ? String(cli.fechaIngreso).split("T")[0]
        : cli.fecha_ingreso
        ? String(cli.fecha_ingreso).split("T")[0]
        : ""
    );
    setTelefono(cli.telefono || "");
    setCorreo(cli.correo || "");
    setDireccion(cli.direccion || "");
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
    setCodigoOriginal(
      clientes[indiceActual].codigo || clientes[indiceActual].id_cliente
    );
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
      fechaNacimiento: fechaNacimiento || null,
      fechaIngreso: fechaIngreso || hoyStr,
      telefono: telefono.trim(),
      correo: correo.trim(),
      direccion: direccion.trim(),
      estado,
    };

    try {
      const respuesta = await fetch(
        `${API_URL}/api/clientes/${encodeURIComponent(codigoOriginal)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(clienteActualizado),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al actualizar el cliente.",
          "error"
        );
        return;
      }

      setClientes((prev) =>
        prev.map((cli, index) =>
          index === indiceActual ? datos.cliente || clienteActualizado : cli
        )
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

  const alternarEstadoFila = async (e, cli, indiceOriginal) => {
    e.stopPropagation();
    if (formularioActivo) {
      mostrarMensaje(
        "Guarde o cancele la edición actual antes de cambiar el estado.",
        "error"
      );
      return;
    }

    const codCli = cli.codigo || cli.id_cliente;
    const nuevoEstado = cli.estado === "No" ? "Sí" : "No";

    try {
      const respuesta = await fetch(
        `${API_URL}/api/clientes/${encodeURIComponent(codCli)}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || "No se pudo cambiar el estado del cliente.",
          "error"
        );
        return;
      }

      setClientes((prev) =>
        prev.map((item, idx) =>
          idx === indiceOriginal ? { ...item, estado: nuevoEstado } : item
        )
      );
      if (indiceActual === indiceOriginal) {
        setEstado(nuevoEstado);
      }
      mostrarMensaje(
        `Cliente ${codCli} marcado como ${nuevoEstado === "Sí" ? "Activo" : "Inactivo"}.`,
        "exito"
      );
    } catch (error) {
      console.error(error);
      mostrarMensaje("Error de conexión al cambiar estado.", "error");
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
      const confirmar = window.confirm(
        "Hay cambios sin guardar. ¿Desea salir?"
      );
      if (!confirmar) return;
    }
    if (onVolver) onVolver();
  };

  // =====================================================
  // LÓGICA DE FILTRADO Y NAVEGACIÓN
  // =====================================================
  const clientesFiltrados = clientes
    .map((cli, indiceOriginal) => ({ cli, indiceOriginal }))
    .filter(({ cli }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(cli.codigo || cli.id_cliente || "")
          .toLowerCase()
          .includes(busqueda) ||
        String(cli.nombre || "").toLowerCase().includes(busqueda) ||
        String(cli.apellido || "").toLowerCase().includes(busqueda) ||
        String(cli.telefono || "").toLowerCase().includes(busqueda);

      const coincideEstado =
        filtroEstado === "TODOS" ||
        String(cli.estado || "").toUpperCase() === filtroEstado.toUpperCase();

      return coincideBusqueda && coincideEstado;
    });

  const indicesFiltrados = clientesFiltrados.map(
    (item) => item.indiceOriginal
  );
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () =>
    clientesFiltrados.length > 0 &&
    cargarCliente(clientesFiltrados[0].indiceOriginal);
  const anterior = () =>
    posicionActualFiltrada > 0 &&
    cargarCliente(indicesFiltrados[posicionActualFiltrada - 1]);
  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < clientesFiltrados.length - 1 &&
    cargarCliente(indicesFiltrados[posicionActualFiltrada + 1]);
  const ultimo = () =>
    clientesFiltrados.length > 0 &&
    cargarCliente(
      clientesFiltrados[clientesFiltrados.length - 1].indiceOriginal
    );

  return (
    <div className="cliente-container">
      {/* FORMULARIO */}
      <div className="cliente-formulario">
        <h2>Gestión de Clientes</h2>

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
              <label htmlFor="cedula-cli">Cédula / RUC *</label>
              <input
                id="cedula-cli"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigo}
                onKeyDown={(e) => manejarTecla(e, nombreRef)}
                placeholder="Ej: 1234567 o 80001234-5"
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

            {/* 2. NOMBRE */}
            <div className="campo">
              <label htmlFor="nombre-cli">Nombre *</label>
              <input
                id="nombre-cli"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombre}
                onKeyDown={(e) => manejarTecla(e, apellidoRef)}
                placeholder="Nombre del cliente"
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

            {/* 3. APELLIDO */}
            <div className="campo">
              <label htmlFor="apellido-cli">Apellido</label>
              <input
                id="apellido-cli"
                ref={apellidoRef}
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                onKeyDown={(e) => manejarTecla(e, fechaNacimientoRef)}
                placeholder="Apellido del cliente"
                maxLength={100}
                disabled={!formularioActivo}
              />
              {formularioActivo && (
                <div className="contador">{apellido.length}/100</div>
              )}
            </div>

            {/* 4. FECHA DE NACIMIENTO */}
            <div className="campo">
              <label htmlFor="fnac-cli">Fecha de Nacimiento</label>
              <input
                id="fnac-cli"
                ref={fechaNacimientoRef}
                type="date"
                max={maxFechaNacimientoStr}
                value={fechaNacimiento}
                onChange={(e) => {
                  setFechaNacimiento(e.target.value);
                  setErrores((prev) => ({ ...prev, fechaNacimiento: "" }));
                }}
                onBlur={validarFechaNacimiento}
                onKeyDown={(e) => manejarTecla(e, fechaIngresoRef)}
                disabled={!formularioActivo}
                className={errores.fechaNacimiento ? "campo-error" : ""}
              />
              {formularioActivo && errores.fechaNacimiento && (
                <small className="error">⚠ {errores.fechaNacimiento}</small>
              )}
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
                onChange={(e) => {
                  setFechaIngreso(e.target.value);
                  setErrores((prev) => ({ ...prev, fechaIngreso: "" }));
                }}
                onBlur={validarFechaIngreso}
                onKeyDown={(e) => manejarTecla(e, telefonoRef)}
                disabled={!formularioActivo}
                className={errores.fechaIngreso ? "campo-error" : ""}
              />
              {formularioActivo && errores.fechaIngreso && (
                <small className="error">⚠ {errores.fechaIngreso}</small>
              )}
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
                onChange={(e) => setTelefono(e.target.value)}
                onKeyDown={(e) => manejarTecla(e, correoRef)}
                placeholder="Ej: 0981123456"
                maxLength={20}
                disabled={!formularioActivo}
              />
              {formularioActivo && (
                <div className="contador">{telefono.length}/20</div>
              )}
            </div>

            {/* 7. CORREO */}
            <div className="campo">
              <label htmlFor="correo-cli">Correo Electrónico</label>
              <input
                id="correo-cli"
                ref={correoRef}
                type="email"
                value={correo}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  setErrores((prev) => ({ ...prev, correo: "" }));
                }}
                onBlur={validarCorreo}
                onKeyDown={(e) => manejarTecla(e, direccionRef)}
                placeholder="cliente@correo.com"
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

            {/* 8. DIRECCIÓN */}
            <div className="campo">
              <label htmlFor="direccion-cli">Dirección</label>
              <input
                id="direccion-cli"
                ref={direccionRef}
                type="text"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                onKeyDown={(e) => manejarTecla(e, estadoRef)}
                placeholder="Dirección del cliente"
                maxLength={150}
                disabled={!formularioActivo}
              />
              {formularioActivo && (
                <div className="contador">{direccion.length}/150</div>
              )}
            </div>

            {/* 9. ESTADO */}
            <div className="campo">
              <label htmlFor="estado-cli">Estado</label>
              <select
                id="estado-cli"
                ref={estadoRef}
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                disabled={!formularioActivo}
              >
                <option value="Sí">Sí (Activo)</option>
                <option value="No">No (Inactivo)</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      {/* BOTONES DE OPERACIONES */}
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
            <h2>Clientes Registrados ({clientesFiltrados.length})</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar o editar sus datos.
            </p>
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
                placeholder="Cédula/RUC, nombre, apellido o teléfono"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>
            <div className="filtro-grupo">
              <label>Estado</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="Sí">Sí (Activo)</option>
                <option value="No">No (Inactivo)</option>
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
            <small>
              Presione "Nuevo" para registrar el primer cliente.
            </small>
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
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map(({ cli, indiceOriginal }, index) => (
                  <tr
                    key={cli.codigo || cli.id_cliente || index}
                    onClick={() => cargarCliente(indiceOriginal)}
                    className={
                      indiceActual === indiceOriginal ? "fila-seleccionada" : ""
                    }
                  >
                    <td>{index + 1}</td>
                    <td>{cli.codigo || cli.id_cliente}</td>
                    <td>{cli.nombre}</td>
                    <td>{cli.apellido || "-"}</td>
                    <td>
                      {cli.fechaNacimiento
                        ? String(cli.fechaNacimiento).split("T")[0]
                        : cli.fecha_nacimiento
                        ? String(cli.fecha_nacimiento).split("T")[0]
                        : "-"}
                    </td>
                    <td>
                      {cli.fechaIngreso
                        ? String(cli.fechaIngreso).split("T")[0]
                        : cli.fecha_ingreso
                        ? String(cli.fecha_ingreso).split("T")[0]
                        : "-"}
                    </td>
                    <td>{cli.telefono || "-"}</td>
                    <td>{cli.correo || "-"}</td>
                    <td>{cli.direccion || "-"}</td>
                    <td>{cli.estado || "Sí"}</td>
                    <td>
                      <button
                        type="button"
                        onClick={(e) =>
                          alternarEstadoFila(e, cli, indiceOriginal)
                        }
                      >
                        {cli.estado === "No" ? "Activar" : "Desactivar"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* NAVEGACIÓN */}
        <div className="botones-navegacion">
          <button
            type="button"
            onClick={primero}
            disabled={
              clientesFiltrados.length === 0 || posicionActualFiltrada === 0
            }
          >
            <span className="material-symbols-outlined">first_page</span> Primero
          </button>
          <button
            type="button"
            onClick={anterior}
            disabled={posicionActualFiltrada <= 0}
          >
            <span className="material-symbols-outlined">navigate_before</span>{" "}
            Anterior
          </button>
          <button
            type="button"
            onClick={siguiente}
            disabled={
              posicionActualFiltrada === -1 ||
              posicionActualFiltrada >= clientesFiltrados.length - 1
            }
          >
            Siguiente{" "}
            <span className="material-symbols-outlined">navigate_next</span>
          </button>
          <button
            type="button"
            onClick={ultimo}
            disabled={
              clientesFiltrados.length === 0 ||
              posicionActualFiltrada === clientesFiltrados.length - 1
            }
          >
            Último <span className="material-symbols-outlined">last_page</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cliente;