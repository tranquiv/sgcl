import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { imprimirReporte } from "../../utils/imprimirReporte";
import "./Cliente.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Cliente({
  clientes = [],
  setClientes,
  cuentasCobrar = [],
  onVerCuentasCliente,
  onVolver,
}) {
  const hoy = new Date();
  const hoyStr = hoy.toISOString().split("T")[0];

  const fechaHace5Anios = new Date(hoy);
  fechaHace5Anios.setFullYear(hoy.getFullYear() - 5);
  const maxFechaNacimientoStr = fechaHace5Anios.toISOString().split("T")[0];

  // Formulario (solo visible en modal cuando modo === "nuevo" | "editar")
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
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo" | "editar"
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState({});

  // Vista y filtros
  const [vista, setVista] = useState("tabla"); // "tabla" | "tarjetas" | "compacta"
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS"); // TODOS | Sí | No | DEUDAS
  const [ordenarPor, setOrdenarPor] = useState("nombre"); // nombre | codigo | ingreso

  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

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

  const formatoGs = (v) =>
    Number(v || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  // =====================================================
  // DEUDAS POR CLIENTE
  // =====================================================
  const mapaDeudas = useMemo(() => {
    const map = new Map();

    const acumular = (claveRaw, montoRaw) => {
      const clave = String(claveRaw || "").trim().toUpperCase();
      const monto = Math.max(0, Number(montoRaw || 0));
      if (!clave || monto <= 0) return;
      const actual = map.get(clave) || { saldo: 0, cuentas: 0 };
      actual.saldo += monto;
      actual.cuentas += 1;
      map.set(clave, actual);
    };

    if (Array.isArray(cuentasCobrar) && cuentasCobrar.length > 0) {
      cuentasCobrar.forEach((cta) => {
        const clave = cta.idCliente ?? cta.cliente ?? cta.codigoCliente;
        acumular(clave, cta.saldoPendiente);
      });
    } else {
      clientes.forEach((cli) => {
        const clave = cli.codigo || cli.id_cliente;
        const monto =
          cli.saldoPendiente ?? cli.saldoDeuda ?? cli.deudaPendiente ?? 0;
        acumular(clave, monto);
      });
    }

    return map;
  }, [cuentasCobrar, clientes]);

  const obtenerDeudaCliente = useCallback(
    (cli) => {
      const clave = String(cli?.codigo || cli?.id_cliente || "")
        .trim()
        .toUpperCase();
      const info = mapaDeudas.get(clave);
      if (info && info.saldo > 0) {
        return { tieneDeuda: true, saldo: info.saldo, cuentas: info.cuentas };
      }
      if (cli?.tieneDeuda === true) {
        return { tieneDeuda: true, saldo: 0, cuentas: 1 };
      }
      return { tieneDeuda: false, saldo: 0, cuentas: 0 };
    },
    [mapaDeudas]
  );

  useEffect(() => {
    if (!modalAbierto) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !guardando) {
        cerrarModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const resumen = useMemo(() => {
    let activos = 0;
    let inactivos = 0;
    let conDeuda = 0;
    let deudaTotal = 0;

    clientes.forEach((cli) => {
      if (cli.estado === "No") inactivos += 1;
      else activos += 1;

      const d = obtenerDeudaCliente(cli);
      if (d.tieneDeuda) {
        conDeuda += 1;
        deudaTotal += d.saldo;
      }
    });

    return {
      total: clientes.length,
      activos,
      inactivos,
      conDeuda,
      deudaTotal,
    };
  }, [clientes, obtenerDeudaCliente]);

  const codigoExiste = (valor, excluirIndice = -1) =>
    clientes.some(
      (cli, index) =>
        index !== excluirIndice &&
        String(cli.codigo || cli.id_cliente || "").trim().toUpperCase() ===
          String(valor || "").trim().toUpperCase()
    );

  const validarEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validarTodosLosCampos = () => {
    const nuevosErrores = {};

    if (!codigo.trim()) {
      nuevosErrores.codigo = "La Cédula / RUC es obligatoria.";
    } else if (codigoExiste(codigo, indiceActual)) {
      nuevosErrores.codigo = `La Cédula / RUC "${codigo}" ya está registrada.`;
    }

    if (!nombre.trim()) {
      nuevosErrores.nombre = "El nombre es obligatorio.";
    }

    if (fechaNacimiento) {
      const fNac = new Date(fechaNacimiento);
      const limite = new Date(fechaHace5Anios);
      fNac.setHours(0, 0, 0, 0);
      limite.setHours(0, 0, 0, 0);
      if (fNac > limite) {
        nuevosErrores.fechaNacimiento =
          "El cliente debe tener al menos 5 años de edad.";
      }
    }

    if (fechaIngreso) {
      const fIng = new Date(fechaIngreso);
      const h = new Date();
      fIng.setHours(0, 0, 0, 0);
      h.setHours(0, 0, 0, 0);
      if (fIng > h) {
        nuevosErrores.fechaIngreso =
          "La fecha de ingreso no puede ser futura.";
      }
    }

    if (correo.trim() && !validarEmail(correo.trim())) {
      nuevosErrores.correo = "Formato de correo inválido.";
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.codigo) {
      codigoRef.current?.focus();
      return false;
    }
    if (nuevosErrores.nombre) {
      nombreRef.current?.focus();
      return false;
    }
    if (nuevosErrores.fechaNacimiento) {
      fechaNacimientoRef.current?.focus();
      return false;
    }
    if (nuevosErrores.fechaIngreso) {
      fechaIngresoRef.current?.focus();
      return false;
    }
    if (nuevosErrores.correo) {
      correoRef.current?.focus();
      return false;
    }
    return true;
  };

  const manejarTecla = (e, siguienteRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      siguienteRef?.current?.focus();
    }
  };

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

  const abrirNuevoCliente = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");
    setModalAbierto(true);
    setTimeout(() => codigoRef.current?.focus(), 80);
  };

  const rellenarDesdeCliente = (cli, indice) => {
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
  };

  const seleccionarCliente = (indice) => {
    if (indice < 0 || indice >= clientes.length) return;
    if (indiceActual === indice) {
      setIndiceActual(-1);
      return;
    }
    rellenarDesdeCliente(clientes[indice], indice);
    setModo("consulta");
  };

  const abrirEditarCliente = (cli = null, indice = -1) => {
    const idx = indice >= 0 ? indice : indiceActual;
    const obj = cli || (idx >= 0 ? clientes[idx] : null);
    if (!obj) {
      mostrarMensaje("Seleccione un cliente para editar.", "error");
      return;
    }
    rellenarDesdeCliente(obj, idx);
    setModo("editar");
    setModalAbierto(true);
    setTimeout(() => nombreRef.current?.focus(), 80);
  };

  const cerrarModal = () => {
    if (guardando) return;
    setModalAbierto(false);
    setErrores({});
    setModo("consulta");
    if (indiceActual >= 0 && clientes[indiceActual]) {
      rellenarDesdeCliente(clientes[indiceActual], indiceActual);
    } else {
      limpiarFormulario();
    }
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const payload = {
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
      setGuardando(true);
      const res = await fetch(`${API_URL}/api/clientes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al registrar el cliente.",
          "error"
        );
        return;
      }

      const creado = datos.cliente || payload;
      setClientes((prev) => [...prev, creado]);
      setModalAbierto(false);
      setModo("consulta");
      limpiarFormulario();
      setIndiceActual(-1);
      mostrarMensaje("Cliente registrado correctamente.", "exito");
    } catch (err) {
      console.error(err);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();
    if (!validarTodosLosCampos()) return;

    const payload = {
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
      setGuardando(true);
      const res = await fetch(
        `${API_URL}/api/clientes/${encodeURIComponent(codigoOriginal)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "Error al actualizar el cliente.",
          "error"
        );
        return;
      }

      const actualizado = datos.cliente || payload;
      setClientes((prev) =>
        prev.map((cli, idx) => (idx === indiceActual ? actualizado : cli))
      );
      setCodigoOriginal(actualizado.codigo);
      setModalAbierto(false);
      setModo("consulta");
      mostrarMensaje("Cliente actualizado correctamente.", "exito");
    } catch (err) {
      console.error(err);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const alternarEstadoFila = async (e, cli, indiceOriginal) => {
    e.stopPropagation();
    const codCli = cli.codigo || cli.id_cliente;
    const nuevoEstado = cli.estado === "No" ? "Sí" : "No";

    try {
      const res = await fetch(
        `${API_URL}/api/clientes/${encodeURIComponent(codCli)}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(
          datos.mensaje || "No se pudo cambiar el estado.",
          "error"
        );
        return;
      }
      setClientes((prev) =>
        prev.map((item, idx) =>
          idx === indiceOriginal ? { ...item, estado: nuevoEstado } : item
        )
      );
      if (indiceActual === indiceOriginal) setEstado(nuevoEstado);
      mostrarMensaje(
        `Cliente ${codCli} marcado como ${
          nuevoEstado === "Sí" ? "Activo" : "Inactivo"
        }.`,
        "exito"
      );
    } catch (err) {
      console.error(err);
      mostrarMensaje("Error de conexión al cambiar estado.", "error");
    }
  };

  const clientesFiltrados = useMemo(() => {
    const q = busquedaTexto.trim().toLowerCase();
    const lista = clientes
      .map((cli, indiceOriginal) => ({
        cli,
        indiceOriginal,
        deuda: obtenerDeudaCliente(cli),
      }))
      .filter(({ cli, deuda }) => {
        const coincideTexto =
          !q ||
          String(cli.codigo || cli.id_cliente || "")
            .toLowerCase()
            .includes(q) ||
          String(cli.nombre || "").toLowerCase().includes(q) ||
          String(cli.apellido || "").toLowerCase().includes(q) ||
          String(cli.telefono || "").toLowerCase().includes(q) ||
          String(cli.correo || "").toLowerCase().includes(q);

        const coincideEstado =
          filtroEstado === "TODOS" ||
          (filtroEstado === "DEUDAS"
            ? deuda.tieneDeuda
            : String(cli.estado || "Sí").toLowerCase() ===
              filtroEstado.toLowerCase());

        return coincideTexto && coincideEstado;
      });

    return lista.sort((a, b) => {
      if (ordenarPor === "codigo") {
        return String(a.cli.codigo || a.cli.id_cliente || "").localeCompare(
          String(b.cli.codigo || b.cli.id_cliente || "")
        );
      }
      if (ordenarPor === "ingreso") {
        const fa = String(a.cli.fechaIngreso || a.cli.fecha_ingreso || "");
        const fb = String(b.cli.fechaIngreso || b.cli.fecha_ingreso || "");
        return fb.localeCompare(fa);
      }
      const na = `${a.cli.nombre || ""} ${a.cli.apellido || ""}`.trim();
      const nb = `${b.cli.nombre || ""} ${b.cli.apellido || ""}`.trim();
      return na.localeCompare(nb);
    });
  }, [clientes, busquedaTexto, filtroEstado, ordenarPor, obtenerDeudaCliente]);

  const clienteSeleccionado =
    indiceActual >= 0 ? clientes[indiceActual] : null;
  const deudaSeleccionado = clienteSeleccionado
    ? obtenerDeudaCliente(clienteSeleccionado)
    : null;

  const exportarCSV = () => {
    if (clientesFiltrados.length === 0) {
      mostrarMensaje("No hay clientes para exportar.", "error");
      return;
    }
    const headers = [
      "Cedula_RUC",
      "Nombre",
      "Apellido",
      "Fecha_Nacimiento",
      "Fecha_Ingreso",
      "Telefono",
      "Correo",
      "Direccion",
      "Estado",
      "Posee_Deuda",
      "Saldo_Deuda",
    ];
    const rows = clientesFiltrados.map(({ cli, deuda }) => {
      const fnac = cli.fechaNacimiento || cli.fecha_nacimiento || "";
      const fing = cli.fechaIngreso || cli.fecha_ingreso || "";
      return [
        `"${String(cli.codigo || cli.id_cliente || "").replace(/"/g, '""')}"`,
        `"${String(cli.nombre || "").replace(/"/g, '""')}"`,
        `"${String(cli.apellido || "").replace(/"/g, '""')}"`,
        String(fnac).split("T")[0],
        String(fing).split("T")[0],
        `"${String(cli.telefono || "").replace(/"/g, '""')}"`,
        `"${String(cli.correo || "").replace(/"/g, '""')}"`,
        `"${String(cli.direccion || "").replace(/"/g, '""')}"`,
        cli.estado || "Sí",
        deuda.tieneDeuda ? "Sí" : "No",
        deuda.saldo,
      ].join(";");
    });
    const blob = new Blob(["\uFEFF" + [headers.join(";"), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clientes_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const imprimir = () => {
    const filasHtml =
      clientesFiltrados.length === 0
        ? `<tr><td colspan="8" style="text-align:center;padding:12px;">Sin clientes para mostrar.</td></tr>`
        : clientesFiltrados
            .map(({ cli, deuda }, i) => {
              const estadoDeuda = deuda.tieneDeuda
                ? deuda.saldo > 0
                  ? `Deuda (${formatoGs(deuda.saldo)} Gs.)`
                  : "Con deuda"
                : "Al día";
              return `
                <tr>
                  <td>${i + 1}</td>
                  <td>${cli.codigo || cli.id_cliente || "-"}</td>
                  <td>${`${cli.nombre || ""} ${cli.apellido || ""}`.trim() || "-"}</td>
                  <td>${cli.telefono || "-"}</td>
                  <td>${cli.correo || "-"}</td>
                  <td>${cli.direccion || "-"}</td>
                  <td>${estadoDeuda}</td>
                  <td>${cli.estado === "No" ? "Inactivo" : "Activo"}</td>
                </tr>
              `;
            })
            .join("");

    imprimirReporte({
      titulo: "Directorio de Clientes",
      orientacion: "landscape",
      meta: [
        { label: "Fecha", value: new Date().toLocaleDateString("es-PY") },
        { label: "Filtro", value: filtroEstado },
        { label: "Orden", value: ordenarPor },
      ],
      resumen: [
        { label: "En lista", value: clientesFiltrados.length },
        { label: "Con deuda", value: resumen.conDeuda },
        { label: "Saldo deuda", value: `${formatoGs(resumen.deudaTotal)} Gs.` },
      ],
      cuerpoHtml: `
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Cédula / RUC</th>
              <th>Nombre y Apellido</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Dirección</th>
              <th>Situación</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>${filasHtml}</tbody>
        </table>
      `,
      firma: "Atención al Cliente",
      onPopupBloqueado: () =>
        mostrarMensaje(
          "El navegador bloqueó la ventana emergente al imprimir.",
          "error"
        ),
    });
  };

  return (
    <div className="cliente-container">
      <div className="cliente-panel">
        {/* ENCABEZADO */}
        <div className="cli-header">
          <div>
            <h2>Clientes</h2>
            <p>
              Directorio limpio · Abrí el formulario solo cuando necesites
              registrar o editar
            </p>
          </div>

          <div className="cli-header-actions">
            <button
              type="button"
              className="cli-btn-nuevo"
              onClick={abrirNuevoCliente}
            >
              <span className="material-symbols-outlined">person_add</span>
              <span>Registrar nuevo cliente</span>
            </button>

            <button type="button" className="cli-btn-ghost" onClick={exportarCSV}>
              <span className="material-symbols-outlined">download</span>
              <span>CSV</span>
            </button>

            <button type="button" className="cli-btn-ghost" onClick={imprimir}>
              <span className="material-symbols-outlined">print</span>
              <span>Imprimir</span>
            </button>

            {onVolver && (
              <button type="button" className="cli-btn-salir" onClick={onVolver}>
                <span className="material-symbols-outlined">logout</span>
                <span>Salir</span>
              </button>
            )}
          </div>
        </div>

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        {/* KPIs */}
        <div className="cli-kpis">
          <button
            type="button"
            className={`cli-kpi ${filtroEstado === "TODOS" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("TODOS")}
          >
            <span>Total</span>
            <strong>{resumen.total}</strong>
          </button>
          <button
            type="button"
            className={`cli-kpi ok ${filtroEstado === "Sí" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("Sí")}
          >
            <span>Activos</span>
            <strong>{resumen.activos}</strong>
          </button>
          <button
            type="button"
            className={`cli-kpi deuda ${
              filtroEstado === "DEUDAS" ? "activa" : ""
            }`}
            onClick={() => setFiltroEstado("DEUDAS")}
          >
            <span>Con deuda</span>
            <strong>{resumen.conDeuda}</strong>
          </button>
          <button
            type="button"
            className={`cli-kpi off ${filtroEstado === "No" ? "activa" : ""}`}
            onClick={() => setFiltroEstado("No")}
          >
            <span>Inactivos</span>
            <strong>{resumen.inactivos}</strong>
          </button>
        </div>

        {/* BARRA DE BÚSQUEDA + ORDEN + CAMBIO DE VISTA */}
        <div className="cli-toolbar">
          <div className="cli-search-box">
            <span className="material-symbols-outlined">search</span>
            <input
              type="text"
              value={busquedaTexto}
              placeholder="Buscar por CI/RUC, nombre, apellido, teléfono o correo..."
              onChange={(e) => setBusquedaTexto(e.target.value)}
            />
            {busquedaTexto && (
              <button
                type="button"
                className="cli-clear-btn"
                onClick={() => setBusquedaTexto("")}
                title="Limpiar búsqueda"
              >
                ×
              </button>
            )}
          </div>

          <div className="cli-toolbar-right">
            <select
              className="cli-select-orden"
              value={ordenarPor}
              onChange={(e) => setOrdenarPor(e.target.value)}
              aria-label="Ordenar clientes"
            >
              <option value="nombre">Orden: Nombre</option>
              <option value="codigo">Orden: CI / RUC</option>
              <option value="ingreso">Orden: Más recientes</option>
            </select>

            <div
              className="cli-view-switch"
              role="group"
              aria-label="Tipo de vista"
            >
              <button
                type="button"
                className={vista === "tabla" ? "activo" : ""}
                onClick={() => setVista("tabla")}
                title="Vista tabla"
              >
                <span className="material-symbols-outlined">table_rows</span>
                <span>Tabla</span>
              </button>
              <button
                type="button"
                className={vista === "tarjetas" ? "activo" : ""}
                onClick={() => setVista("tarjetas")}
                title="Vista tarjetas"
              >
                <span className="material-symbols-outlined">grid_view</span>
                <span>Tarjetas</span>
              </button>
              <button
                type="button"
                className={vista === "compacta" ? "activo" : ""}
                onClick={() => setVista("compacta")}
                title="Vista compacta"
              >
                <span className="material-symbols-outlined">density_small</span>
                <span>Compacta</span>
              </button>
            </div>
          </div>
        </div>

        {/* INSPECTOR RÁPIDO DEL CLIENTE SELECCIONADO */}
        {clienteSeleccionado && (
          <div className="cli-inspector">
            <div className="cli-inspector-info">
              <strong>
                {clienteSeleccionado.nombre} {clienteSeleccionado.apellido || ""}
              </strong>
              <span>
                CI/RUC:{" "}
                {clienteSeleccionado.codigo || clienteSeleccionado.id_cliente}
              </span>
              <span>Tel: {clienteSeleccionado.telefono || "-"}</span>
              <span>Correo: {clienteSeleccionado.correo || "-"}</span>
              {deudaSeleccionado?.tieneDeuda ? (
                <span className="cli-badge deuda">
                  {deudaSeleccionado.saldo > 0
                    ? `Deuda · ${formatoGs(deudaSeleccionado.saldo)} Gs.`
                    : "Con deuda"}
                </span>
              ) : (
                <span className="cli-badge al-dia">Al día</span>
              )}
            </div>
            <div className="cli-inspector-acciones">
              {deudaSeleccionado?.tieneDeuda &&
                typeof onVerCuentasCliente === "function" && (
                  <button
                    type="button"
                    className="cli-btn-ghost"
                    onClick={() =>
                      onVerCuentasCliente(
                        clienteSeleccionado.codigo ||
                          clienteSeleccionado.id_cliente
                      )
                    }
                  >
                    <span className="material-symbols-outlined">payments</span>
                    <span>Ver cuentas</span>
                  </button>
                )}
              <button
                type="button"
                className="cli-btn-ghost"
                onClick={() =>
                  abrirEditarCliente(clienteSeleccionado, indiceActual)
                }
              >
                <span className="material-symbols-outlined">edit</span>
                <span>Editar</span>
              </button>
              <button
                type="button"
                className="cli-btn-ghost"
                onClick={(e) =>
                  alternarEstadoFila(e, clienteSeleccionado, indiceActual)
                }
              >
                {clienteSeleccionado.estado === "No" ? "Activar" : "Desactivar"}
              </button>
            </div>
          </div>
        )}

        {/* CONTENIDO SEGÚN VISTA */}
        {clientesFiltrados.length === 0 ? (
          <div className="lista-vacia">
            <p>
              {clientes.length === 0
                ? "Todavía no hay clientes registrados."
                : "No hay clientes que coincidan con el filtro."}
            </p>
            {clientes.length === 0 && (
              <button
                type="button"
                className="cli-btn-nuevo"
                onClick={abrirNuevoCliente}
              >
                Registrar primer cliente
              </button>
            )}
          </div>
        ) : vista === "tarjetas" ? (
          <div className="cli-cards-grid">
            {clientesFiltrados.map(({ cli, indiceOriginal, deuda }) => {
              const inactivo = cli.estado === "No";
              const seleccionada = indiceActual === indiceOriginal;
              return (
                <div
                  key={cli.codigo || cli.id_cliente || indiceOriginal}
                  className={`cli-card ${seleccionada ? "seleccionada" : ""}`}
                  onClick={() => seleccionarCliente(indiceOriginal)}
                >
                  <div className="cli-card-top">
                    <span className="cli-code-pill">
                      {cli.codigo || cli.id_cliente}
                    </span>
                    <div className="cli-card-badges">
                      {deuda.tieneDeuda ? (
                        <span className="cli-badge deuda">
                          {deuda.saldo > 0
                            ? `${formatoGs(deuda.saldo)} Gs.`
                            : "Con deuda"}
                        </span>
                      ) : (
                        <span className="cli-badge al-dia">Al día</span>
                      )}
                      <span
                        className={`cli-badge ${
                          inactivo ? "inactivo" : "activo"
                        }`}
                      >
                        {inactivo ? "Inactivo" : "Activo"}
                      </span>
                    </div>
                  </div>
                  <h4>
                    {cli.nombre} {cli.apellido || ""}
                  </h4>
                  <div className="cli-card-meta">
                    <div>Tel: {cli.telefono || "-"}</div>
                    <div>Correo: {cli.correo || "-"}</div>
                    <div>Dir: {cli.direccion || "-"}</div>
                  </div>
                  <div
                    className="cli-card-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => abrirEditarCliente(cli, indiceOriginal)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={(e) => alternarEstadoFila(e, cli, indiceOriginal)}
                    >
                      {inactivo ? "Activar" : "Desactivar"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className={`tabla-contenedor ${
              vista === "compacta" ? "compacta" : ""
            }`}
          >
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>CI / RUC</th>
                  <th>Nombre y Apellido</th>
                  <th>Teléfono</th>
                  {vista === "tabla" && <th>Correo</th>}
                  {vista === "tabla" && <th>Dirección</th>}
                  <th>Deuda</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map(({ cli, indiceOriginal, deuda }, index) => {
                  const inactivo = cli.estado === "No";
                  return (
                    <tr
                      key={cli.codigo || cli.id_cliente || indiceOriginal}
                      onClick={() => seleccionarCliente(indiceOriginal)}
                      className={
                        indiceActual === indiceOriginal ? "fila-seleccionada" : ""
                      }
                    >
                      <td>{index + 1}</td>
                      <td>
                        <span className="cli-code-pill">
                          {cli.codigo || cli.id_cliente}
                        </span>
                      </td>
                      <td>
                        <strong>
                          {cli.nombre} {cli.apellido || ""}
                        </strong>
                      </td>
                      <td>{cli.telefono || "-"}</td>
                      {vista === "tabla" && <td>{cli.correo || "-"}</td>}
                      {vista === "tabla" && <td>{cli.direccion || "-"}</td>}
                      <td>
                        {deuda.tieneDeuda ? (
                          <span className="cli-badge deuda">
                            {deuda.saldo > 0
                              ? `${formatoGs(deuda.saldo)} Gs.`
                              : "Con deuda"}
                          </span>
                        ) : (
                          <span className="cli-badge al-dia">Al día</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`cli-badge ${
                            inactivo ? "inactivo" : "activo"
                          }`}
                        >
                          {inactivo ? "Inactivo" : "Activo"}
                        </span>
                      </td>
                      <td
                        className="cli-row-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="cli-btn-mini"
                          onClick={() => abrirEditarCliente(cli, indiceOriginal)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="cli-btn-mini"
                          onClick={(e) =>
                            alternarEstadoFila(e, cli, indiceOriginal)
                          }
                        >
                          {inactivo ? "Activar" : "Desactivar"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: SOLO APARECE AL REGISTRAR O EDITAR */}
      {modalAbierto && formularioActivo && (
        <div className="cli-modal-backdrop" onClick={cerrarModal}>
          <div className="cli-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cli-modal-head">
              <div>
                <h3>
                  {modo === "editar"
                    ? "Editar Cliente"
                    : "Registrar Nuevo Cliente"}
                </h3>
                <p>
                  {modo === "editar"
                    ? "Modificá los datos y guardá los cambios."
                    : "Completá los datos básicos para dar de alta."}
                </p>
              </div>
              <button
                type="button"
                className="cli-modal-close"
                onClick={cerrarModal}
                disabled={guardando}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={modo === "editar" ? actualizar : guardar}
              className="cli-modal-form"
            >
              <div className="campos-grid">
                <div className="campo">
                  <label htmlFor="cedula-cli">Cédula / RUC *</label>
                  <input
                    id="cedula-cli"
                    ref={codigoRef}
                    type="text"
                    value={codigo}
                    onChange={(e) => {
                      setCodigo(e.target.value.slice(0, 20));
                      setErrores((p) => ({ ...p, codigo: "" }));
                    }}
                    onKeyDown={(e) => manejarTecla(e, nombreRef)}
                    placeholder="Ej: 1234567 o 80001234-5"
                    maxLength={20}
                    className={errores.codigo ? "campo-error" : ""}
                  />
                  {errores.codigo && (
                    <small className="error">⚠ {errores.codigo}</small>
                  )}
                </div>

                <div className="campo">
                  <label htmlFor="nombre-cli">Nombre *</label>
                  <input
                    id="nombre-cli"
                    ref={nombreRef}
                    type="text"
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      setErrores((p) => ({ ...p, nombre: "" }));
                    }}
                    onKeyDown={(e) => manejarTecla(e, apellidoRef)}
                    placeholder="Nombre del cliente"
                    maxLength={100}
                    className={errores.nombre ? "campo-error" : ""}
                  />
                  {errores.nombre && (
                    <small className="error">⚠ {errores.nombre}</small>
                  )}
                </div>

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
                  />
                </div>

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
                      setErrores((p) => ({ ...p, fechaNacimiento: "" }));
                    }}
                    onKeyDown={(e) => manejarTecla(e, fechaIngresoRef)}
                    className={errores.fechaNacimiento ? "campo-error" : ""}
                  />
                  {errores.fechaNacimiento && (
                    <small className="error">⚠ {errores.fechaNacimiento}</small>
                  )}
                </div>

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
                      setErrores((p) => ({ ...p, fechaIngreso: "" }));
                    }}
                    onKeyDown={(e) => manejarTecla(e, telefonoRef)}
                    className={errores.fechaIngreso ? "campo-error" : ""}
                  />
                  {errores.fechaIngreso && (
                    <small className="error">⚠ {errores.fechaIngreso}</small>
                  )}
                </div>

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
                  />
                </div>

                <div className="campo">
                  <label htmlFor="correo-cli">Correo Electrónico</label>
                  <input
                    id="correo-cli"
                    ref={correoRef}
                    type="email"
                    value={correo}
                    onChange={(e) => {
                      setCorreo(e.target.value);
                      setErrores((p) => ({ ...p, correo: "" }));
                    }}
                    onKeyDown={(e) => manejarTecla(e, direccionRef)}
                    placeholder="cliente@correo.com"
                    maxLength={100}
                    className={errores.correo ? "campo-error" : ""}
                  />
                  {errores.correo && (
                    <small className="error">⚠ {errores.correo}</small>
                  )}
                </div>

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
                  />
                </div>

                <div className="campo">
                  <label htmlFor="estado-cli">Estado</label>
                  <select
                    id="estado-cli"
                    ref={estadoRef}
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                  >
                    <option value="Sí">Sí (Activo)</option>
                    <option value="No">No (Inactivo)</option>
                  </select>
                </div>
              </div>

              <div className="cli-modal-footer">
                <button
                  type="button"
                  className="cli-btn-ghost"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="cli-btn-nuevo"
                  disabled={guardando}
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>
                    {guardando
                      ? "Guardando..."
                      : modo === "editar"
                      ? "Guardar cambios"
                      : "Registrar cliente"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cliente;