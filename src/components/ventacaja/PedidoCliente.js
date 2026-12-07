import { useState, useEffect, useRef } from "react";
import "./PedidoCliente.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function obtenerHoyLocalISO() {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, "0");
  const d = String(ahora.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function convertirFechaAInputISO(fechaValor) {
  const hoy = obtenerHoyLocalISO();
  if (!fechaValor) return hoy;
  const texto = String(fechaValor).trim();

  if (/^\d{4}-\d{2}-\d{2}/.test(texto)) {
    return texto.slice(0, 10);
  }

  const matchLat = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (matchLat) {
    return `${matchLat[3]}-${matchLat[2]}-${matchLat[1]}`;
  }

  return hoy;
}

function PedidoCliente({
  pedidosCliente = [],
  setPedidosCliente,
  onRecargarPedidos,
  clientes = [],
  empleados = [],
  productos = [],
  onVolver,
}) {
  const hoyISO = obtenerHoyLocalISO();

  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo" | "editar"
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);

  // Campos de cabecera (alineados con pedido_cliente)
  const [codigo, setCodigo] = useState("");
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [fechaPedido, setFechaPedido] = useState(hoyISO);
  const [cliente, setCliente] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [estado, setEstado] = useState("REGISTRADO");
  const [observacion, setObservacion] = useState("");

  // Detalle de productos solicitados por el cliente
  const [detalles, setDetalles] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState("");
  const [cantidadDetalle, setCantidadDetalle] = useState("");
  const [precioDetalle, setPrecioDetalle] = useState("");

  // Validaciones y alertas del sistema
  const [errores, setErrores] = useState({});
  const [mensajeSistema, setMensajeSistema] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const codigoRef = useRef(null);
  const fechaPedidoRef = useRef(null);
  const clienteRef = useRef(null);
  const empleadoRef = useRef(null);
  const estadoRef = useRef(null);
  const observacionRef = useRef(null);
  const productoRef = useRef(null);
  const cantidadRef = useRef(null);
  const precioRef = useRef(null);
  const bloqueandoFocoRef = useRef(false);
  const timerMensajeRef = useRef(null);

  const formularioActivo = modo === "nuevo" || modo === "editar";

  const mostrarMensaje = (texto, tipo = "info") => {
    if (timerMensajeRef.current) {
      clearTimeout(timerMensajeRef.current);
    }
    setMensajeSistema({ texto, tipo });
    timerMensajeRef.current = setTimeout(() => {
      setMensajeSistema(null);
    }, 4000);
  };

  useEffect(() => {
    return () => {
      if (timerMensajeRef.current) {
        clearTimeout(timerMensajeRef.current);
      }
    };
  }, []);

  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  const totalPedido = detalles.reduce(
    (acc, item) => acc + Number(item.subtotal || 0),
    0
  );

  // =====================================================
  // CONTROL DE FOCO Y VALIDACIÓN CAMPO A CAMPO
  // =====================================================
  const enfocarSinChoque = (ref) => {
    if (!ref?.current) return;
    bloqueandoFocoRef.current = true;
    ref.current.focus();
    setTimeout(() => {
      bloqueandoFocoRef.current = false;
    }, 120);
  };

  const validarCodigo = () => {
    const val = String(codigo || "").trim().toUpperCase();
    if (!val) {
      setErrores((prev) => ({ ...prev, codigo: "Ingrese el código del pedido." }));
      return false;
    }
    if (!/^[A-Z0-9_-]{1,10}$/.test(val)) {
      setErrores((prev) => ({
        ...prev,
        codigo: "Use de 1 a 10 caracteres alfanuméricos.",
      }));
      return false;
    }
    const duplicado = pedidosCliente.some(
      (p, idx) =>
        String(p.codigo || "").trim().toUpperCase() === val &&
        (modo === "nuevo" || idx !== indiceSeleccionado)
    );
    if (duplicado) {
      setErrores((prev) => ({
        ...prev,
        codigo: `El código "${val}" ya está registrado.`,
      }));
      return false;
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarFechaPedido = (valor = fechaPedido) => {
    const val = String(valor || "").trim();
    const hoy = obtenerHoyLocalISO();

    if (!val) {
      setErrores((prev) => ({
        ...prev,
        fechaPedido: "Ingrese la fecha del pedido.",
      }));
      return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      setErrores((prev) => ({
        ...prev,
        fechaPedido: "Formato de fecha inválido.",
      }));
      return false;
    }

    if (val > hoy) {
      setErrores((prev) => ({
        ...prev,
        fechaPedido: `No se permiten fechas futuras (máximo hoy: ${hoy}).`,
      }));
      return false;
    }

    setErrores((prev) => ({ ...prev, fechaPedido: "" }));
    return true;
  };

  const validarCliente = () => {
    if (!String(cliente || "").trim()) {
      setErrores((prev) => ({ ...prev, cliente: "Seleccione un cliente." }));
      return false;
    }
    setErrores((prev) => ({ ...prev, cliente: "" }));
    return true;
  };

  const validarEmpleado = () => {
    if (!String(empleado || "").trim()) {
      setErrores((prev) => ({ ...prev, empleado: "Seleccione un empleado." }));
      return false;
    }
    setErrores((prev) => ({ ...prev, empleado: "" }));
    return true;
  };

  const validarEstado = () => {
    if (!String(estado || "").trim()) {
      setErrores((prev) => ({ ...prev, estado: "Seleccione un estado." }));
      return false;
    }
    setErrores((prev) => ({ ...prev, estado: "" }));
    return true;
  };

  const manejarIntentoCambio = (e, validadorAnterior) => {
    if (!formularioActivo) return;
    if (bloqueandoFocoRef.current) {
      e.preventDefault();
      return;
    }
    if (typeof validadorAnterior === "function" && !validadorAnterior()) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const manejarTecla = (e, validadorActual, siguienteRef) => {
    if (!formularioActivo) return;
    if (e.key === "Enter" || e.key === "Tab") {
      if (typeof validadorActual === "function" && !validadorActual()) {
        e.preventDefault();
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        setTimeout(() => siguienteRef?.current?.focus(), 0);
      }
    }
  };

  // =====================================================
  // DETALLE DE PRODUCTOS DEL PEDIDO
  // =====================================================
  const seleccionarProductoDetalle = (codProd) => {
    setProductoDetalle(codProd);
    setErrores((prev) => ({ ...prev, producto: "", precio: "" }));
    const prodObj = productos.find((p) => String(p.codigo) === String(codProd));
    if (prodObj) {
      const precioSugerido = Number(prodObj.precio ?? prodObj.precioVenta ?? 0);
      setPrecioDetalle(precioSugerido > 0 ? String(precioSugerido) : "");
    } else {
      setPrecioDetalle("");
    }
  };

  const agregarDetalle = () => {
    if (!formularioActivo) return;

    if (!productoDetalle) {
      setErrores((prev) => ({ ...prev, producto: "Seleccione un producto." }));
      enfocarSinChoque(productoRef);
      return;
    }

    const cant = Number(cantidadDetalle);
    if (!cantidadDetalle || !Number.isInteger(cant) || cant <= 0) {
      setErrores((prev) => ({
        ...prev,
        cantidad: "Ingrese una cantidad entera mayor a 0.",
      }));
      enfocarSinChoque(cantidadRef);
      return;
    }

    const prodObj = productos.find(
      (p) => String(p.codigo) === String(productoDetalle)
    );
    if (!prodObj) {
      mostrarMensaje("Producto no encontrado en el catálogo.", "error");
      return;
    }

    const precioUnit =
      precioDetalle !== "" && Number(precioDetalle) >= 0
        ? Number(precioDetalle)
        : Number(prodObj.precio ?? prodObj.precioVenta ?? 0);

    if (precioUnit <= 0) {
      setErrores((prev) => ({
        ...prev,
        precio: "Ingrese un precio unitario mayor a 0.",
      }));
      enfocarSinChoque(precioRef);
      return;
    }

    const existeIdx = detalles.findIndex(
      (d) => String(d.producto) === String(prodObj.codigo)
    );
    let nuevaLista;

    if (existeIdx >= 0) {
      nuevaLista = detalles.map((d, idx) => {
        if (idx !== existeIdx) return d;
        const nuevaCant = Number(d.cantidad || 0) + cant;
        return {
          ...d,
          cantidad: nuevaCant,
          precioUnitario: precioUnit,
          subtotal: Number((nuevaCant * precioUnit).toFixed(2)),
        };
      });
    } else {
      nuevaLista = [
        ...detalles,
        {
          idDetalle: `${codigo || "PED"}-${Date.now()}-${detalles.length + 1}`,
          producto: prodObj.codigo,
          nombreProducto: prodObj.nombre || prodObj.codigo,
          cantidad: cant,
          precioUnitario: precioUnit,
          subtotal: Number((cant * precioUnit).toFixed(2)),
        },
      ];
    }

    setDetalles(nuevaLista);
    setProductoDetalle("");
    setCantidadDetalle("");
    setPrecioDetalle("");
    setErrores((prev) => ({
      ...prev,
      producto: "",
      cantidad: "",
      precio: "",
      detalles: "",
    }));
    enfocarSinChoque(productoRef);
  };

  const eliminarDetalle = (indexEliminar) => {
    if (!formularioActivo) return;
    setDetalles((prev) => prev.filter((_, idx) => idx !== indexEliminar));
  };

  // =====================================================
  // OPERACIONES CRUD Y NAVEGACIÓN
  // =====================================================
  const limpiarFormulario = () => {
    setCodigo("");
    setCodigoOriginal("");
    setFechaPedido(obtenerHoyLocalISO());
    setCliente("");
    setEmpleado("");
    setEstado("REGISTRADO");
    setObservacion("");
    setDetalles([]);
    setProductoDetalle("");
    setCantidadDetalle("");
    setPrecioDetalle("");
    setErrores({});
  };

  const cargarPedido = (indice) => {
    if (formularioActivo) {
      mostrarMensaje(
        "Guarde o deshaga el pedido actual antes de cambiar de registro.",
        "error"
      );
      return;
    }
    if (indice < 0 || indice >= pedidosCliente.length) return;

    const ped = pedidosCliente[indice];
    setIndiceSeleccionado(indice);
    setCodigo(ped.codigo || "");
    setCodigoOriginal(ped.codigo || "");
    setFechaPedido(convertirFechaAInputISO(ped.fechaPedidoISO || ped.fechaPedido));
    setCliente(ped.cliente || "");
    setEmpleado(ped.empleado || "");
    setEstado(ped.estado || "REGISTRADO");
    setObservacion(ped.observacion || "");
    setDetalles(
      Array.isArray(ped.detalles)
        ? ped.detalles.map((d, idx) => ({
            idDetalle: d.idDetalle || `${ped.codigo}-${idx}`,
            producto: d.producto || "",
            nombreProducto: d.nombreProducto || d.producto || "",
            cantidad: Number(d.cantidad || 0),
            precioUnitario: Number(d.precioUnitario || 0),
            subtotal: Number(
              d.subtotal ?? Number(d.cantidad || 0) * Number(d.precioUnitario || 0)
            ),
          }))
        : []
    );
    setErrores({});
    setModo("consulta");
  };

  const nuevoPedido = () => {
    limpiarFormulario();
    setIndiceSeleccionado(-1);
    setModo("nuevo");
    setTimeout(() => codigoRef.current?.focus(), 80);
  };

  const editarPedido = () => {
    if (indiceSeleccionado < 0 || !pedidosCliente[indiceSeleccionado]) {
      mostrarMensaje("Seleccione un pedido de la grilla para editar.", "error");
      return;
    }
    const actual = pedidosCliente[indiceSeleccionado];
    if (String(actual.estado || "").toUpperCase() === "ATENDIDO") {
      mostrarMensaje(
        "Este pedido ya fue ATENDIDO en una venta; no se recomienda modificarlo.",
        "error"
      );
      return;
    }
    setModo("editar");
    setErrores({});
    setTimeout(() => fechaPedidoRef.current?.focus(), 80);
  };

  const deshacer = () => {
    setErrores({});
    if (modo === "editar" && indiceSeleccionado >= 0) {
      cargarPedido(indiceSeleccionado);
    } else {
      limpiarFormulario();
      setIndiceSeleccionado(-1);
      setModo("consulta");
    }
    mostrarMensaje("Cambios descartados.", "info");
  };

  const validarFormularioCompleto = () => {
    if (!validarCodigo()) {
      enfocarSinChoque(codigoRef);
      return false;
    }
    if (!validarFechaPedido(fechaPedido)) {
      enfocarSinChoque(fechaPedidoRef);
      return false;
    }
    if (!validarCliente()) {
      enfocarSinChoque(clienteRef);
      return false;
    }
    if (!validarEmpleado()) {
      enfocarSinChoque(empleadoRef);
      return false;
    }
    if (!validarEstado()) {
      enfocarSinChoque(estadoRef);
      return false;
    }
    if (detalles.length === 0) {
      setErrores((prev) => ({
        ...prev,
        detalles: "Agregue al menos un producto al pedido del cliente.",
      }));
      mostrarMensaje("Agregue al menos un producto al pedido.", "error");
      enfocarSinChoque(productoRef);
      return false;
    }
    return true;
  };

  const guardarPedido = async (e) => {
    if (e) e.preventDefault();
    if (!formularioActivo || guardando) return;
    if (!validarFormularioCompleto()) return;

    const payload = {
      codigo: String(codigo).trim().toUpperCase(),
      fechaPedido: String(fechaPedido).trim(),
      cliente: String(cliente).trim(),
      empleado: String(empleado).trim(),
      estado: String(estado).trim().toUpperCase(),
      observacion: String(observacion || "").trim(),
      detalles: detalles.map((d) => ({
        producto: d.producto,
        cantidad: Number(d.cantidad),
        precioUnitario: Number(d.precioUnitario),
      })),
    };

    setGuardando(true);
    try {
      const esEdicion = modo === "editar" && codigoOriginal;
      const url = esEdicion
        ? `${API_URL}/api/pedidos-cliente/${encodeURIComponent(codigoOriginal)}`
        : `${API_URL}/api/pedidos-cliente`;
      const method = esEdicion ? "PUT" : "POST";

      const resp = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await resp.json();
      if (!resp.ok) {
        mostrarMensaje(data.mensaje || "No se pudo guardar el pedido.", "error");
        return;
      }

      if (typeof onRecargarPedidos === "function") {
        await onRecargarPedidos();
      } else if (typeof setPedidosCliente === "function" && data.pedido) {
        setPedidosCliente((prev) => {
          if (esEdicion) {
            return prev.map((item) =>
              String(item.codigo) === String(codigoOriginal) ? data.pedido : item
            );
          }
          return [data.pedido, ...prev];
        });
      }

      mostrarMensaje(
        data.mensaje ||
          (esEdicion
            ? "Pedido de cliente actualizado correctamente."
            : "Pedido de cliente registrado correctamente."),
        "exito"
      );
      setCodigoOriginal(payload.codigo);
      setModo("consulta");
    } catch (error) {
      console.error("Error al guardar pedido de cliente:", error);
      mostrarMensaje("Error de conexión con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const irAnterior = () => {
    if (pedidosCliente.length === 0) return;
    const siguiente =
      indiceSeleccionado <= 0 ? pedidosCliente.length - 1 : indiceSeleccionado - 1;
    cargarPedido(siguiente);
  };

  const irSiguiente = () => {
    if (pedidosCliente.length === 0) return;
    const siguiente =
      indiceSeleccionado >= pedidosCliente.length - 1 ? 0 : indiceSeleccionado + 1;
    cargarPedido(siguiente);
  };

  const salir = () => {
    if (formularioActivo) {
      mostrarMensaje(
        "Guarde o deshaga los cambios antes de salir del módulo.",
        "error"
      );
      return;
    }
    if (typeof onVolver === "function") {
      onVolver();
    }
  };

  const obtenerNombreCliente = (codCli) => {
    const cli = clientes.find((c) => String(c.codigo) === String(codCli));
    if (!cli) return codCli || "-";
    return `${cli.nombre || ""} ${cli.apellido || ""}`.trim() || cli.codigo;
  };

  const obtenerNombreEmpleado = (codEmp) => {
    const emp = empleados.find((e) => String(e.codigo) === String(codEmp));
    if (!emp) return codEmp || "-";
    return `${emp.nombre || ""} ${emp.apellido || ""}`.trim() || emp.codigo;
  };

  return (
    <div className="modulo-contenedor">
      {/* CABECERA */}
      <div className="modulo-cabecera">
        <div>
          <h2>Pedidos de Clientes</h2>
          <p className="modulo-subtitulo">
            Registro previo de solicitudes de productos antes de emitir la venta
          </p>
        </div>

        <div className="barra-acciones no-print">
          <button
            type="button"
            className="btn-accion"
            disabled={formularioActivo || pedidosCliente.length <= 1}
            onClick={irAnterior}
            title="Pedido anterior"
          >
            <span className="material-symbols-outlined">chevron_left</span>
            <span>Anterior</span>
          </button>

          <button
            type="button"
            className="btn-accion"
            disabled={formularioActivo || pedidosCliente.length <= 1}
            onClick={irSiguiente}
            title="Pedido siguiente"
          >
            <span className="material-symbols-outlined">chevron_right</span>
            <span>Siguiente</span>
          </button>

          <button
            type="button"
            className="btn-accion primario"
            disabled={formularioActivo}
            onClick={nuevoPedido}
          >
            <span className="material-symbols-outlined">add</span>
            <span>Nuevo</span>
          </button>

          <button
            type="button"
            className="btn-accion"
            disabled={formularioActivo || indiceSeleccionado < 0}
            onClick={editarPedido}
          >
            <span className="material-symbols-outlined">edit</span>
            <span>Editar</span>
          </button>

          <button
            type="button"
            className="btn-accion primario"
            disabled={!formularioActivo || guardando}
            onClick={guardarPedido}
          >
            <span className="material-symbols-outlined">save</span>
            <span>{guardando ? "Guardando..." : "Guardar"}</span>
          </button>

          <button
            type="button"
            className="btn-accion"
            disabled={!formularioActivo}
            onClick={deshacer}
          >
            <span className="material-symbols-outlined">undo</span>
            <span>Deshacer</span>
          </button>

          <button
            type="button"
            className="btn-accion"
            disabled={formularioActivo}
            onClick={() => window.print()}
          >
            <span className="material-symbols-outlined">print</span>
            <span>Imprimir</span>
          </button>

          <button type="button" className="btn-accion" onClick={salir}>
            <span className="material-symbols-outlined">close</span>
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* ALERTA DEL SISTEMA */}
      {mensajeSistema && (
        <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
          <span className="material-symbols-outlined">
            {mensajeSistema.tipo === "exito"
              ? "check_circle"
              : mensajeSistema.tipo === "error"
              ? "error"
              : "info"}
          </span>
          <span>{mensajeSistema.texto}</span>
        </div>
      )}

      {/* FORMULARIO DE CABECERA */}
      <form className="formulario-card" onSubmit={guardarPedido}>
        <div className="grilla-campos">
          <div className="campo-grupo">
            <label htmlFor="pedcli-codigo">Código Pedido *</label>
            <input
              id="pedcli-codigo"
              ref={codigoRef}
              type="text"
              maxLength={10}
              value={codigo}
              disabled={!formularioActivo}
              placeholder="Ej: PED001"
              className={errores.codigo ? "campo-error" : ""}
              onChange={(e) => {
                setCodigo(e.target.value.toUpperCase());
                setErrores((prev) => ({ ...prev, codigo: "" }));
              }}
              onBlur={validarCodigo}
              onKeyDown={(e) => manejarTecla(e, validarCodigo, fechaPedidoRef)}
            />
            {errores.codigo && <span className="texto-error">{errores.codigo}</span>}
          </div>

          <div className="campo-grupo">
            <label htmlFor="pedcli-fecha">Fecha del Pedido *</label>
            <input
              id="pedcli-fecha"
              ref={fechaPedidoRef}
              type="date"
              max={hoyISO}
              value={fechaPedido}
              disabled={!formularioActivo}
              className={errores.fechaPedido ? "campo-error" : ""}
              onMouseDown={(e) => manejarIntentoCambio(e, validarCodigo)}
              onChange={(e) => {
                const val = e.target.value;
                setFechaPedido(val);
                validarFechaPedido(val);
              }}
              onBlur={() => validarFechaPedido(fechaPedido)}
              onKeyDown={(e) =>
                manejarTecla(e, () => validarFechaPedido(fechaPedido), clienteRef)
              }
            />
            {errores.fechaPedido && (
              <span className="texto-error">{errores.fechaPedido}</span>
            )}
          </div>

          <div className="campo-grupo">
            <label htmlFor="pedcli-cliente">Cliente *</label>
            <select
              id="pedcli-cliente"
              ref={clienteRef}
              value={cliente}
              disabled={!formularioActivo}
              className={errores.cliente ? "campo-error" : ""}
              onMouseDown={(e) =>
                manejarIntentoCambio(e, () => validarFechaPedido(fechaPedido))
              }
              onChange={(e) => {
                setCliente(e.target.value);
                setErrores((prev) => ({ ...prev, cliente: "" }));
              }}
              onBlur={validarCliente}
              onKeyDown={(e) => manejarTecla(e, validarCliente, empleadoRef)}
            >
              <option value="">Seleccione un cliente</option>
              {clientes.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.codigo} - {c.nombre} {c.apellido || ""}
                </option>
              ))}
            </select>
            {errores.cliente && (
              <span className="texto-error">{errores.cliente}</span>
            )}
          </div>

          <div className="campo-grupo">
            <label htmlFor="pedcli-empleado">Empleado Responsable *</label>
            <select
              id="pedcli-empleado"
              ref={empleadoRef}
              value={empleado}
              disabled={!formularioActivo}
              className={errores.empleado ? "campo-error" : ""}
              onMouseDown={(e) => manejarIntentoCambio(e, validarCliente)}
              onChange={(e) => {
                setEmpleado(e.target.value);
                setErrores((prev) => ({ ...prev, empleado: "" }));
              }}
              onBlur={validarEmpleado}
              onKeyDown={(e) => manejarTecla(e, validarEmpleado, estadoRef)}
            >
              <option value="">Seleccione un empleado</option>
              {empleados.map((emp) => (
                <option key={emp.codigo} value={emp.codigo}>
                  {emp.codigo} - {emp.nombre} {emp.apellido || ""}
                </option>
              ))}
            </select>
            {errores.empleado && (
              <span className="texto-error">{errores.empleado}</span>
            )}
          </div>

          <div className="campo-grupo">
            <label htmlFor="pedcli-estado">Estado *</label>
            <select
              id="pedcli-estado"
              ref={estadoRef}
              value={estado}
              disabled={!formularioActivo}
              className={errores.estado ? "campo-error" : ""}
              onMouseDown={(e) => manejarIntentoCambio(e, validarEmpleado)}
              onChange={(e) => {
                setEstado(e.target.value);
                setErrores((prev) => ({ ...prev, estado: "" }));
              }}
              onBlur={validarEstado}
              onKeyDown={(e) => manejarTecla(e, validarEstado, observacionRef)}
            >
              <option value="REGISTRADO">REGISTRADO</option>
              <option value="PARCIAL">PARCIAL</option>
              <option value="ATENDIDO">ATENDIDO</option>
              <option value="CANCELADO">CANCELADO</option>
            </select>
            {errores.estado && (
              <span className="texto-error">{errores.estado}</span>
            )}
          </div>

          <div className="campo-grupo campo-ancho-doble">
            <label htmlFor="pedcli-observacion">Observación</label>
            <input
              id="pedcli-observacion"
              ref={observacionRef}
              type="text"
              maxLength={150}
              value={observacion}
              disabled={!formularioActivo}
              placeholder="Ej: Retira en tienda el viernes / Encargo escolar"
              onMouseDown={(e) => manejarIntentoCambio(e, validarEstado)}
              onChange={(e) => setObservacion(e.target.value)}
            />
          </div>
        </div>

        {/* DETALLE DE PRODUCTOS SOLICITADOS */}
        <div className="seccion-detalle">
          <h3>Productos Solicitados por el Cliente</h3>

          {formularioActivo && (
            <div className="fila-agregar-detalle">
              <div className="campo-grupo">
                <label htmlFor="pedcli-producto">Producto</label>
                <select
                  id="pedcli-producto"
                  ref={productoRef}
                  value={productoDetalle}
                  className={errores.producto ? "campo-error" : ""}
                  onChange={(e) => seleccionarProductoDetalle(e.target.value)}
                >
                  <option value="">Seleccione un producto</option>
                  {productos.map((p) => (
                    <option key={p.codigo} value={p.codigo}>
                      {p.codigo} - {p.nombre} (Stock: {Number(p.stock ?? 0)})
                    </option>
                  ))}
                </select>
                {errores.producto && (
                  <span className="texto-error">{errores.producto}</span>
                )}
              </div>

              <div className="campo-grupo">
                <label htmlFor="pedcli-cantidad">Cantidad</label>
                <input
                  id="pedcli-cantidad"
                  ref={cantidadRef}
                  type="number"
                  min={1}
                  step={1}
                  value={cantidadDetalle}
                  className={errores.cantidad ? "campo-error" : ""}
                  onChange={(e) => {
                    setCantidadDetalle(e.target.value);
                    setErrores((prev) => ({ ...prev, cantidad: "" }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      agregarDetalle();
                    }
                  }}
                />
                {errores.cantidad && (
                  <span className="texto-error">{errores.cantidad}</span>
                )}
              </div>

              <div className="campo-grupo">
                <label htmlFor="pedcli-precio">Precio Unit. Ref. (Gs.)</label>
                <input
                  id="pedcli-precio"
                  ref={precioRef}
                  type="number"
                  min={0}
                  step="any"
                  value={precioDetalle}
                  className={errores.precio ? "campo-error" : ""}
                  onChange={(e) => {
                    setPrecioDetalle(e.target.value);
                    setErrores((prev) => ({ ...prev, precio: "" }));
                  }}
                />
                {errores.precio && (
                  <span className="texto-error">{errores.precio}</span>
                )}
              </div>

              <div className="campo-grupo alineacion-boton">
                <button
                  type="button"
                  className="btn-accion primario"
                  onClick={agregarDetalle}
                >
                  <span className="material-symbols-outlined">add_shopping_cart</span>
                  <span>Agregar Ítem</span>
                </button>
              </div>
            </div>
          )}

          {errores.detalles && (
            <span className="texto-error">{errores.detalles}</span>
          )}

          <div className="tabla-contenedor">
            <table className="tabla-datos">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Cantidad Pedida</th>
                  <th>Precio Unit. (Gs.)</th>
                  <th>Subtotal (Gs.)</th>
                  {formularioActivo && <th>Acción</th>}
                </tr>
              </thead>
              <tbody>
                {detalles.length === 0 ? (
                  <tr>
                    <td colSpan={formularioActivo ? 6 : 5} className="fila-vacia">
                      No hay productos agregados a este pedido.
                    </td>
                  </tr>
                ) : (
                  detalles.map((item, idx) => (
                    <tr key={item.idDetalle || `${item.producto}-${idx}`}>
                      <td>{item.producto}</td>
                      <td>{item.nombreProducto}</td>
                      <td>{Number(item.cantidad || 0)}</td>
                      <td>{formatoGs(item.precioUnitario)}</td>
                      <td>{formatoGs(item.subtotal)}</td>
                      {formularioActivo && (
                        <td>
                          <button
                            type="button"
                            className="btn-accion peligro"
                            onClick={() => eliminarDetalle(idx)}
                          >
                            <span className="material-symbols-outlined">delete</span>
                            <span>Quitar</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4}>
                    <strong>Total estimado del pedido:</strong>
                  </td>
                  <td colSpan={formularioActivo ? 2 : 1}>
                    <strong>{formatoGs(totalPedido)} Gs.</strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </form>

      {/* LISTADO DE PEDIDOS DE CLIENTES */}
      <div className="panel-listado">
        <h3>Pedidos Registrados ({pedidosCliente.length})</h3>
        <div className="tabla-contenedor">
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>Código</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Empleado</th>
                <th>Total Est. (Gs.)</th>
                <th>Estado</th>
                <th>Observación</th>
              </tr>
            </thead>
            <tbody>
              {pedidosCliente.length === 0 ? (
                <tr>
                  <td colSpan={7} className="fila-vacia">
                    Aún no hay pedidos de clientes registrados.
                  </td>
                </tr>
              ) : (
                pedidosCliente.map((ped, idx) => {
                  const totalFila =
                    ped.totalPedido ??
                    (Array.isArray(ped.detalles)
                      ? ped.detalles.reduce(
                          (acc, d) => acc + Number(d.subtotal || 0),
                          0
                        )
                      : 0);

                  return (
                    <tr
                      key={ped.codigo || idx}
                      className={idx === indiceSeleccionado ? "fila-seleccionada" : ""}
                      onClick={() => cargarPedido(idx)}
                    >
                      <td>
                        <strong>{ped.codigo}</strong>
                      </td>
                      <td>{ped.fechaPedido || "-"}</td>
                      <td>{ped.nombreCliente || obtenerNombreCliente(ped.cliente)}</td>
                      <td>
                        {ped.nombreEmpleado || obtenerNombreEmpleado(ped.empleado)}
                      </td>
                      <td>{formatoGs(totalFila)}</td>
                      <td>
                        <span className="badge-estado">{ped.estado || "REGISTRADO"}</span>
                      </td>
                      <td>{ped.observacion || "-"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default PedidoCliente;