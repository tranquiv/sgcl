import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import "./MovimientoInventario.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const esMovimientoAutomatico = (mov) => {
  if (!mov) return false;
  const motivo = String(mov.motivo || "").trim().toLowerCase();
  const codigo = String(mov.codigo || "").trim().toUpperCase();
  return (
    /^(venta |compra |anulación |anulacion |reversa |cancelación |cancelacion |reactivación |reactivacion |ajuste\/repos|stock inicial)/.test(
      motivo
    ) || /^(ENT|SAL|AJU)\d{10,}$/.test(codigo)
  );
};

function MovimientoInventario({
  movimientos = [],
  setMovimientos,
  productos = [],
  usuarios = [],
  empleados = [],
  usuarioActual = null,
  recargarProductos,
  onVolver,
}) {
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo" | "editar"
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [codigo, setCodigo] = useState("");
  const [producto, setProducto] = useState("");
  const [tipoMovimiento, setTipoMovimiento] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [motivo, setMotivo] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [fechaMovimiento, setFechaMovimiento] = useState("");

  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null); // null | { tipo: "salir" }
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("TODOS");
  const [filtroProducto, setFiltroProducto] = useState("TODOS");

  const codigoRef = useRef(null);
  const productoRef = useRef(null);
  const tipoRef = useRef(null);
  const cantidadRef = useRef(null);
  const motivoRef = useRef(null);
  const empleadoRef = useRef(null);
  const mensajeTimerRef = useRef(null);

  const fechaHoy = useMemo(() => new Date().toLocaleDateString("es-PY"), []);
  const formularioActivo = modo === "nuevo" || modo === "editar";

  const operadorActivo = useMemo(() => {
    if (usuarioActual) {
      return {
        id: String(
          usuarioActual.idUsuario ??
            usuarioActual.codigo ??
            usuarioActual.usuario ??
            ""
        ),
        nombre: usuarioActual.nombre || usuarioActual.usuario || "Operador SGCL",
      };
    }
    const activo = usuarios.find((u) => u.estado !== "No");
    return {
      id: String(activo?.idUsuario ?? activo?.codigo ?? activo?.usuario ?? ""),
      nombre: activo?.nombre || activo?.usuario || "Operador SGCL",
    };
  }, [usuarioActual, usuarios]);

  const responsables = useMemo(() => {
    const fuente =
      Array.isArray(empleados) && empleados.length > 0 ? empleados : usuarios;
    return (fuente || []).map((item) => {
      const id = String(
        item.codigo ?? item.idUsuario ?? item.id_usuario ?? item.usuario ?? ""
      );
      const nombre = `${item.nombre || item.usuario || ""} ${
        item.apellido || ""
      }`.trim();
      return { id, etiqueta: id ? `${id} - ${nombre}` : nombre };
    });
  }, [empleados, usuarios]);

  const mostrarMensaje = useCallback((texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    mensajeTimerRef.current = setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 3800);
  }, []);

  useEffect(() => () => clearTimeout(mensajeTimerRef.current), []);

  useEffect(() => {
    if (!confirmModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !guardando) setConfirmModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmModal, guardando]);

  const obtenerFechaHora = () => {
    const ahora = new Date();
    return `${ahora.toLocaleDateString("es-PY")} ${ahora.toLocaleTimeString(
      "es-PY",
      { hour: "2-digit", minute: "2-digit" }
    )}`;
  };

  const limpiarFormulario = () => {
    setCodigo("");
    setProducto("");
    setTipoMovimiento("");
    setCantidad("");
    setMotivo("");
    setEmpleado("");
    setFechaMovimiento("");
    setCodigoOriginal("");
    setErrores({});
  };

  const seleccionarFila = (indice) => {
    const mov = movimientos[indice];
    if (!mov) return;
    setIndiceSeleccionado(indice);
    setErrores({});
    if (modo === "editar") {
      setModo("consulta");
    }
  };

  const existeCodigo = (valor, indiceExcluir = -1) =>
    movimientos.some(
      (item, index) =>
        index !== indiceExcluir &&
        String(item.codigo || "").toUpperCase().trim() ===
          String(valor || "").toUpperCase().trim()
    );

  const productoSeleccionado = useMemo(
    () =>
      productos.find(
        (item) =>
          String(item.codigo) === String(producto) && item.estado !== "No"
      ) || null,
    [productos, producto]
  );

  const stockActual = productoSeleccionado
    ? Number(productoSeleccionado.stock ?? 0)
    : null;
  const cantNum = Number(cantidad);
  const cantidadValida =
    cantidad !== "" && Number.isInteger(cantNum) && cantNum > 0;

  const stockProyectado = useMemo(() => {
    if (stockActual === null || !cantidadValida || !tipoMovimiento) return null;
    if (tipoMovimiento === "ENTRADA") return stockActual + cantNum;
    if (tipoMovimiento === "SALIDA") return stockActual - cantNum;
    return cantNum;
  }, [stockActual, cantidadValida, tipoMovimiento, cantNum]);

  const manejarTecla = (e, siguienteRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      requestAnimationFrame(() => siguienteRef?.current?.focus());
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    const codigoLimpio = codigo.trim().toUpperCase();

    if (!codigoLimpio) {
      nuevosErrores.codigo = "El código es obligatorio.";
    } else if (
      existeCodigo(codigoLimpio, modo === "editar" ? indiceSeleccionado : -1)
    ) {
      nuevosErrores.codigo = `El código "${codigoLimpio}" ya existe.`;
    }
    if (!productoSeleccionado) {
      nuevosErrores.producto = "Seleccione un producto activo.";
    }
    if (!tipoMovimiento) {
      nuevosErrores.tipoMovimiento = "Seleccione un tipo.";
    }
    if (!cantidadValida) {
      nuevosErrores.cantidad = "Ingrese un entero mayor a 0.";
    } else if (
      tipoMovimiento === "SALIDA" &&
      stockActual !== null &&
      cantNum > stockActual
    ) {
      nuevosErrores.cantidad = `Stock insuficiente (disp: ${stockActual}).`;
    }
    if (!motivo.trim()) {
      nuevosErrores.motivo = "El motivo es obligatorio.";
    }

    const respValido =
      responsables.length === 0
        ? Boolean(empleado.trim())
        : responsables.some(
            (r) => r.id.toUpperCase() === String(empleado).toUpperCase()
          );
    if (!empleado.trim() || !respValido) {
      nuevosErrores.empleado = "Seleccione un responsable válido.";
    }

    setErrores(nuevosErrores);
    const refs = [
      ["codigo", codigoRef],
      ["producto", productoRef],
      ["tipoMovimiento", tipoRef],
      ["cantidad", cantidadRef],
      ["motivo", motivoRef],
      ["empleado", empleadoRef],
    ];
    for (const [campo, ref] of refs) {
      if (nuevosErrores[campo]) {
        requestAnimationFrame(() => ref.current?.focus());
        return false;
      }
    }
    return true;
  };

  const guardarMovimiento = async (e) => {
    if (e) e.preventDefault();
    if (!validarFormulario()) return;

    const payload = {
      codigo: codigo.trim().toUpperCase(),
      producto,
      tipoMovimiento,
      cantidad: Number(cantidad),
      motivo: motivo.trim(),
      idUsuario: empleado.trim(),
      empleado: empleado.trim(),
    };

    const esEdicion = modo === "editar";
    const url = esEdicion
      ? `${API_URL}/api/movimientos-inventario/${encodeURIComponent(codigoOriginal)}`
      : `${API_URL}/api/movimientos-inventario`;

    try {
      setGuardando(true);
      const respuesta = await fetch(url, {
        method: esEdicion ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "No se pudo guardar.",
          "error"
        );
        return;
      }

      const movApi = datos.movimiento || payload;
      const normalizado = {
        codigo: movApi.codigo || payload.codigo,
        producto: movApi.producto || payload.producto,
        tipoMovimiento: movApi.tipoMovimiento || payload.tipoMovimiento,
        cantidad: Number(movApi.cantidad ?? payload.cantidad),
        motivo: movApi.motivo || payload.motivo,
        idUsuario: movApi.idUsuario ?? payload.idUsuario,
        empleado: movApi.idUsuario ?? movApi.empleado ?? payload.empleado,
        fechaMovimiento: movApi.fechaMovimiento || obtenerFechaHora(),
      };

      if (typeof setMovimientos === "function") {
        setMovimientos((prev) =>
          esEdicion && indiceSeleccionado >= 0
            ? prev.map((item, idx) =>
                idx === indiceSeleccionado ? normalizado : item
              )
            : [normalizado, ...prev]
        );
      }
      if (typeof recargarProductos === "function") {
        await recargarProductos();
      }

      mostrarMensaje(
        esEdicion ? "Movimiento actualizado." : "Movimiento registrado.",
        "exito"
      );
      limpiarFormulario();
      setIndiceSeleccionado(-1);
      setModo("consulta");
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const nuevoMovimiento = () => {
    limpiarFormulario();
    setIndiceSeleccionado(-1);
    if (operadorActivo.id) setEmpleado(operadorActivo.id);
    setFechaMovimiento(obtenerFechaHora());
    setModo("nuevo");
    requestAnimationFrame(() => codigoRef.current?.focus());
  };

  const movimientoSeleccionado =
    indiceSeleccionado >= 0 ? movimientos[indiceSeleccionado] : null;
  const seleccionadoEsAuto = esMovimientoAutomatico(movimientoSeleccionado);

  const editarMovimiento = () => {
    if (!movimientoSeleccionado) {
      mostrarMensaje("Seleccione un movimiento para editar.", "error");
      return;
    }
    if (seleccionadoEsAuto) {
      mostrarMensaje("Los movimientos automáticos son de solo lectura.", "error");
      return;
    }
    setCodigo(movimientoSeleccionado.codigo || "");
    setCodigoOriginal(movimientoSeleccionado.codigo || "");
    setProducto(movimientoSeleccionado.producto || "");
    setTipoMovimiento(movimientoSeleccionado.tipoMovimiento || "");
    setCantidad(String(movimientoSeleccionado.cantidad ?? ""));
    setMotivo(movimientoSeleccionado.motivo || "");
    setEmpleado(
      movimientoSeleccionado.idUsuario ?? movimientoSeleccionado.empleado ?? ""
    );
    setFechaMovimiento(movimientoSeleccionado.fechaMovimiento || "");
    setErrores({});
    setModo("editar");
    requestAnimationFrame(() => codigoRef.current?.focus());
  };

  const cancelarFormulario = () => {
    limpiarFormulario();
    setModo("consulta");
  };

  const solicitarSalida = () => {
    if (formularioActivo) {
      setConfirmModal({ tipo: "salir" });
      return;
    }
    if (onVolver) onVolver();
  };

  const productoNombre = useCallback(
    (codigoProducto) => {
      const encontrado = productos.find((item) => item.codigo === codigoProducto);
      return encontrado
        ? `${encontrado.codigo} - ${encontrado.nombre}`
        : codigoProducto;
    },
    [productos]
  );

  const responsableNombre = useCallback(
    (mov) => {
      const codigoResp = mov?.idUsuario ?? mov?.empleado ?? "";
      if (mov?.nombreUsuario) {
        return codigoResp
          ? `${codigoResp} - ${mov.nombreUsuario}`
          : mov.nombreUsuario;
      }
      const encontrado = responsables.find(
        (r) => r.id.toUpperCase() === String(codigoResp || "").toUpperCase()
      );
      return encontrado ? encontrado.etiqueta : codigoResp || "Sistema";
    },
    [responsables]
  );

  const kpis = useMemo(
    () =>
      movimientos.reduce(
        (acc, m) => {
          acc.total += 1;
          if (m.tipoMovimiento === "ENTRADA") acc.entradas += 1;
          else if (m.tipoMovimiento === "SALIDA") acc.salidas += 1;
          else if (m.tipoMovimiento === "AJUSTE") acc.ajustes += 1;
          return acc;
        },
        { total: 0, entradas: 0, salidas: 0, ajustes: 0 }
      ),
    [movimientos]
  );

  const movimientosFiltrados = useMemo(() => {
    const q = busquedaTexto.trim().toLowerCase();
    return movimientos
      .map((item, indiceOriginal) => ({ item, indiceOriginal }))
      .filter(({ item }) => {
        const coincideTexto =
          !q ||
          String(item.codigo || "").toLowerCase().includes(q) ||
          String(item.motivo || "").toLowerCase().includes(q) ||
          productoNombre(item.producto).toLowerCase().includes(q) ||
          String(item.idUsuario ?? item.empleado ?? "")
            .toLowerCase()
            .includes(q);
        const coincideTipo =
          filtroTipo === "TODOS" || item.tipoMovimiento === filtroTipo;
        const coincideProd =
          filtroProducto === "TODOS" || item.producto === filtroProducto;
        return coincideTexto && coincideTipo && coincideProd;
      });
  }, [movimientos, busquedaTexto, filtroTipo, filtroProducto, productoNombre]);

  return (
    <div className="movimiento-inventario-container">
      <div className="movimiento-formulario">
        <div className="mov-header-bar">
          <div>
            <h2>Movimientos de Inventario</h2>
            <p className="mov-subtitle">
              {operadorActivo.nombre} · {fechaHoy}
            </p>
          </div>

          <div className="vc-header-actions">
            {formularioActivo ? (
              <>
                <button
                  type="button"
                  className="vc-btn-secondary"
                  onClick={cancelarFormulario}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="vc-btn-guardar"
                  onClick={guardarMovimiento}
                  disabled={guardando}
                >
                  {guardando ? "Guardando..." : "Guardar"}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="vc-btn-guardar"
                  onClick={nuevoMovimiento}
                >
                  <span className="material-symbols-outlined">add_circle</span>
                  <span>Nuevo</span>
                </button>
                {movimientoSeleccionado && !seleccionadoEsAuto && (
                  <button
                    type="button"
                    className="vc-btn-secondary"
                    onClick={editarMovimiento}
                  >
                    <span className="material-symbols-outlined">edit</span>
                    <span>Editar</span>
                  </button>
                )}
                <button
                  type="button"
                  className="vc-btn-secondary"
                  onClick={() => window.print()}
                >
                  <span className="material-symbols-outlined">print</span>
                  <span>Imprimir</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="vc-btn-danger"
              onClick={solicitarSalida}
              disabled={guardando}
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Salir</span>
            </button>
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

        {formularioActivo && (
          <form onSubmit={guardarMovimiento} className="campos-grid">
            <div className="campo">
              <label htmlFor="codigo-mov">Código *</label>
              <input
                ref={codigoRef}
                id="codigo-mov"
                type="text"
                value={codigo}
                maxLength={15}
                placeholder="Ej: MOV0000001"
                onKeyDown={(e) => manejarTecla(e, productoRef)}
                onChange={(e) => {
                  setCodigo(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, 15)
                  );
                  setErrores((prev) => ({ ...prev, codigo: "" }));
                }}
                className={errores.codigo ? "campo-error" : ""}
              />
              {errores.codigo && (
                <small className="error">{errores.codigo}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="producto-mov">Producto *</label>
              <select
                ref={productoRef}
                id="producto-mov"
                value={producto}
                onKeyDown={(e) => manejarTecla(e, tipoRef)}
                onChange={(e) => {
                  setProducto(e.target.value);
                  setErrores((prev) => ({ ...prev, producto: "" }));
                }}
                className={errores.producto ? "campo-error" : ""}
              >
                <option value="">Seleccione un producto</option>
                {productos
                  .filter((item) => item.estado !== "No")
                  .map((item) => (
                    <option key={item.codigo} value={item.codigo}>
                      {item.codigo} - {item.nombre} (Stock:{" "}
                      {Number(item.stock || 0)})
                    </option>
                  ))}
              </select>
              {errores.producto && (
                <small className="error">{errores.producto}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="tipo-mov">Tipo *</label>
              <select
                ref={tipoRef}
                id="tipo-mov"
                value={tipoMovimiento}
                onKeyDown={(e) => manejarTecla(e, cantidadRef)}
                onChange={(e) => {
                  setTipoMovimiento(e.target.value);
                  setErrores((prev) => ({ ...prev, tipoMovimiento: "" }));
                }}
                className={errores.tipoMovimiento ? "campo-error" : ""}
              >
                <option value="">Seleccione un tipo</option>
                <option value="ENTRADA">ENTRADA</option>
                <option value="SALIDA">SALIDA</option>
                <option value="AJUSTE">AJUSTE</option>
              </select>
              {errores.tipoMovimiento && (
                <small className="error">{errores.tipoMovimiento}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="cantidad-mov">Cantidad *</label>
              <input
                ref={cantidadRef}
                id="cantidad-mov"
                type="number"
                min="1"
                step="1"
                value={cantidad}
                onKeyDown={(e) => manejarTecla(e, motivoRef)}
                onChange={(e) => {
                  setCantidad(e.target.value);
                  setErrores((prev) => ({ ...prev, cantidad: "" }));
                }}
                className={errores.cantidad ? "campo-error" : ""}
              />
              {errores.cantidad && (
                <small className="error">{errores.cantidad}</small>
              )}
              {stockActual !== null && (
                <small className="mensaje">
                  Stock: <strong>{stockActual}</strong>
                  {stockProyectado !== null && (
                    <>
                      {" "}
                      →{" "}
                      <strong
                        className={
                          stockProyectado < 0 ? "error" : "mov-stock-ok"
                        }
                      >
                        {stockProyectado}
                      </strong>
                    </>
                  )}
                </small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="motivo-mov">Motivo *</label>
              <input
                ref={motivoRef}
                id="motivo-mov"
                type="text"
                value={motivo}
                maxLength={255}
                placeholder="Motivo del movimiento"
                onKeyDown={(e) => manejarTecla(e, empleadoRef)}
                onChange={(e) => {
                  setMotivo(e.target.value);
                  setErrores((prev) => ({ ...prev, motivo: "" }));
                }}
                className={errores.motivo ? "campo-error" : ""}
              />
              {errores.motivo && (
                <small className="error">{errores.motivo}</small>
              )}
            </div>

            <div className="campo">
              <label htmlFor="empleado-mov">Responsable *</label>
              <select
                ref={empleadoRef}
                id="empleado-mov"
                value={empleado}
                onChange={(e) => {
                  setEmpleado(e.target.value);
                  setErrores((prev) => ({ ...prev, empleado: "" }));
                }}
                className={errores.empleado ? "campo-error" : ""}
              >
                <option value="">Seleccione un responsable</option>
                {responsables.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.etiqueta}
                  </option>
                ))}
              </select>
              {errores.empleado && (
                <small className="error">{errores.empleado}</small>
              )}
            </div>

            <div className="campo">
              <label>Fecha</label>
              <input type="text" value={fechaMovimiento} disabled />
            </div>
          </form>
        )}
      </div>

      <div className="movimiento-listado">
        <div className="mov-kpis">
          <button
            type="button"
            className={`mov-kpi ${filtroTipo === "TODOS" ? "activa" : ""}`}
            onClick={() => setFiltroTipo("TODOS")}
          >
            <span>Total</span>
            <strong>{kpis.total}</strong>
          </button>
          <button
            type="button"
            className={`mov-kpi entrada ${
              filtroTipo === "ENTRADA" ? "activa" : ""
            }`}
            onClick={() => setFiltroTipo("ENTRADA")}
          >
            <span>Entradas</span>
            <strong>{kpis.entradas}</strong>
          </button>
          <button
            type="button"
            className={`mov-kpi salida ${
              filtroTipo === "SALIDA" ? "activa" : ""
            }`}
            onClick={() => setFiltroTipo("SALIDA")}
          >
            <span>Salidas</span>
            <strong>{kpis.salidas}</strong>
          </button>
          <button
            type="button"
            className={`mov-kpi ajuste ${
              filtroTipo === "AJUSTE" ? "activa" : ""
            }`}
            onClick={() => setFiltroTipo("AJUSTE")}
          >
            <span>Ajustes</span>
            <strong>{kpis.ajustes}</strong>
          </button>
        </div>

        <div className="filtros-tabla">
          <input
            type="text"
            value={busquedaTexto}
            placeholder="Buscar por código, motivo o producto..."
            onChange={(e) => setBusquedaTexto(e.target.value)}
          />
          <select
            value={filtroProducto}
            onChange={(e) => setFiltroProducto(e.target.value)}
          >
            <option value="TODOS">Todos los productos</option>
            {productos.map((p) => (
              <option key={p.codigo} value={p.codigo}>
                {p.codigo} - {p.nombre}
              </option>
            ))}
          </select>
        </div>

        {movimientosFiltrados.length === 0 ? (
          <p className="sin-registros">
            No hay movimientos que coincidan con los filtros.
          </p>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th className="col-codigo">Código</th>
                  <th className="col-origen">Origen</th>
                  <th>Producto</th>
                  <th className="col-tipo">Tipo</th>
                  <th className="col-cant">Cantidad</th>
                  <th>Motivo</th>
                  <th>Responsable</th>
                  <th className="col-fecha">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {movimientosFiltrados.map(({ item, indiceOriginal }) => {
                  const esAuto = esMovimientoAutomatico(item);
                  return (
                    <tr
                      key={`${item.codigo}-${indiceOriginal}`}
                      className={
                        indiceSeleccionado === indiceOriginal
                          ? "fila-seleccionada"
                          : ""
                      }
                      onClick={() => seleccionarFila(indiceOriginal)}
                    >
                      <td className="col-codigo">{item.codigo}</td>
                      <td className="col-origen">
                        <span
                          className={`origen-badge ${
                            esAuto ? "origen-auto" : "origen-manual"
                          }`}
                        >
                          {esAuto ? "AUTO" : "MANUAL"}
                        </span>
                      </td>
                      <td>{productoNombre(item.producto)}</td>
                      <td className="col-tipo">
                        <span
                          className={`tipo-${String(
                            item.tipoMovimiento || ""
                          ).toLowerCase()}`}
                        >
                          {item.tipoMovimiento}
                        </span>
                      </td>
                      <td className="col-cant">{item.cantidad}</td>
                      <td className="col-motivo" title={item.motivo}>
                        {item.motivo}
                      </td>
                      <td>{responsableNombre(item)}</td>
                      <td className="col-fecha">{item.fechaMovimiento}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {confirmModal && (
        <div
          className="mov-modal-backdrop"
          onClick={() => setConfirmModal(null)}
        >
          <div className="mov-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="mov-modal-header">
              <div>
                <h3>Salir sin guardar</h3>
                <p>Tenés cambios sin guardar. ¿Querés salir y descartarlos?</p>
              </div>
              <button
                type="button"
                className="mov-modal-close"
                onClick={() => setConfirmModal(null)}
              >
                ×
              </button>
            </div>
            <div className="mov-modal-footer">
              <button
                type="button"
                className="mov-btn-secondary"
                onClick={() => setConfirmModal(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="mov-btn-danger"
                onClick={() => {
                  setConfirmModal(null);
                  if (onVolver) onVolver();
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MovimientoInventario;