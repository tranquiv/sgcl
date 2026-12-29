import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import "./ReposicionStock.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function formatoGs(valor) {
  return Number(valor || 0).toLocaleString("es-PY", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function ReposicionStock({
  productos = [],
  setProductos,
  recargarProductos,
  usuarioActual = null,
  onVolver,
}) {
  const [busquedaProd, setBusquedaProd] = useState("");
  const [codigoProducto, setCodigoProducto] = useState("");
  const [cantidadComprada, setCantidadComprada] = useState("");
  const [precioCompraNuevo, setPrecioCompraNuevo] = useState("");
  const [precioVentaNuevo, setPrecioVentaNuevo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState({});
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });
  const [historialSesion, setHistorialSesion] = useState([]);

  const cantidadRef = useRef(null);
  const precioCompraRef = useRef(null);
  const precioVentaRef = useRef(null);
  const mensajeTimerRef = useRef(null);

  const mostrarMensaje = useCallback((texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    mensajeTimerRef.current = setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    };
  }, []);

  const productosCriticos = useMemo(
    () =>
      productos.filter(
        (p) =>
          p.estado !== "No" &&
          Number(p.stock ?? 0) <= Number(p.stockMinimo ?? 0)
      ),
    [productos]
  );

  const productosDisponibles = useMemo(() => {
    const q = busquedaProd.trim().toLowerCase();
    if (!q) return productos;
    return productos.filter((p) => {
      const cod = String(p.codigo || "").toLowerCase();
      const nom = String(p.nombre || "").toLowerCase();
      return cod.includes(q) || nom.includes(q);
    });
  }, [productos, busquedaProd]);

  const productoSeleccionado = useMemo(
    () =>
      productos.find(
        (p) => String(p.codigo || "").toUpperCase() === codigoProducto
      ) || null,
    [productos, codigoProducto]
  );

  const stockActual = productoSeleccionado
    ? Number(productoSeleccionado.stock || 0)
    : 0;
  const stockMinimoActual = productoSeleccionado
    ? Number(productoSeleccionado.stockMinimo || 0)
    : 0;

  const cantTrim = String(cantidadComprada).trim();
  const cantNum = Number(cantTrim);
  const cantidadValida =
    /^\d+$/.test(cantTrim) && Number.isInteger(cantNum) && cantNum > 0;
  const nuevoStockCalculado = cantidadValida
    ? stockActual + cantNum
    : stockActual;

  const margenInfo = useMemo(() => {
    const pv = Number(precioVentaNuevo);
    if (!precioVentaNuevo || Number.isNaN(pv) || pv <= 0) return null;
    if (precioCompraNuevo === "" || Number.isNaN(Number(precioCompraNuevo))) {
      return null;
    }
    const pc = Number(precioCompraNuevo);
    const diff = pv - pc;
    const pct = pc > 0 ? ((diff / pc) * 100).toFixed(1) : null;
    return { diff, pct, negativo: diff < 0 };
  }, [precioCompraNuevo, precioVentaNuevo]);

  const seleccionarProducto = (cod) => {
    const limpio = String(cod || "").toUpperCase();
    setCodigoProducto(limpio);
    setCantidadComprada("");
    setErrores({});

    const prod = productos.find(
      (p) => String(p.codigo || "").toUpperCase() === limpio
    );

    if (prod) {
      setPrecioCompraNuevo(
        prod.precioCompra !== undefined && prod.precioCompra !== null
          ? String(prod.precioCompra)
          : ""
      );
      setPrecioVentaNuevo(
        prod.precio !== undefined && prod.precio !== null
          ? String(prod.precio)
          : ""
      );
      requestAnimationFrame(() => cantidadRef.current?.focus());
    } else {
      setPrecioCompraNuevo("");
      setPrecioVentaNuevo("");
    }
  };

  const limpiar = () => {
    setBusquedaProd("");
    setCodigoProducto("");
    setCantidadComprada("");
    setPrecioCompraNuevo("");
    setPrecioVentaNuevo("");
    setErrores({});
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    if (!productoSeleccionado) {
      nuevosErrores.producto = "Seleccione un producto para reponer.";
    }

    if (!cantidadValida) {
      nuevosErrores.cantidad =
        "Ingrese una cantidad comprada entera mayor a 0.";
    }

    if (
      precioCompraNuevo !== "" &&
      (Number.isNaN(Number(precioCompraNuevo)) || Number(precioCompraNuevo) < 0)
    ) {
      nuevosErrores.precioCompra =
        "El precio de compra debe ser mayor o igual a 0.";
    }

    if (
      precioVentaNuevo === "" ||
      Number.isNaN(Number(precioVentaNuevo)) ||
      Number(precioVentaNuevo) <= 0
    ) {
      nuevosErrores.precioVenta = "Ingrese un precio de venta mayor a 0.";
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.cantidad) {
      requestAnimationFrame(() => cantidadRef.current?.focus());
      return false;
    }
    if (nuevosErrores.precioCompra) {
      requestAnimationFrame(() => precioCompraRef.current?.focus());
      return false;
    }
    if (nuevosErrores.precioVenta) {
      requestAnimationFrame(() => precioVentaRef.current?.focus());
      return false;
    }

    return Object.keys(nuevosErrores).length === 0;
  };

  const confirmarReposicion = async (e) => {
    if (e) e.preventDefault();
    if (!validarFormulario() || !productoSeleccionado) return;

    const prodBase = productoSeleccionado;
    const payload = {
      codigo: prodBase.codigo,
      nombre: prodBase.nombre,
      descripcion: prodBase.descripcion || prodBase.nombre,
      precioCompra:
        precioCompraNuevo !== "" ? Number(precioCompraNuevo) : null,
      precio: Number(precioVentaNuevo),
      stock: nuevoStockCalculado,
      stockMinimo: Number(prodBase.stockMinimo || 0),
      categoria: prodBase.categoria,
      estado: prodBase.estado || "Sí",
    };

    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/productos/${encodeURIComponent(prodBase.codigo)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        mostrarMensaje(
          datos.mensaje || datos.error || "No se pudo actualizar el stock.",
          "error"
        );
        return;
      }

      if (typeof recargarProductos === "function") {
        await recargarProductos();
      } else if (typeof setProductos === "function") {
        const actualizado = datos.producto || payload;
        setProductos((prev) =>
          prev.map((p) =>
            String(p.codigo).toUpperCase() ===
            String(prodBase.codigo).toUpperCase()
              ? actualizado
              : p
          )
        );
      }

      setHistorialSesion((prev) => [
        {
          id: `${prodBase.codigo}-${Date.now()}`,
          codigo: prodBase.codigo,
          nombre: prodBase.nombre,
          sumado: cantNum,
          stockFinal: nuevoStockCalculado,
          precioVenta: Number(precioVentaNuevo),
          operador:
            usuarioActual?.nombre || usuarioActual?.usuario || "Admin",
          hora: new Date().toLocaleTimeString("es-PY", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev,
      ]);

      mostrarMensaje(
        `Stock de "${prodBase.nombre}" actualizado a ${nuevoStockCalculado} unidades (+${cantNum}).`,
        "exito"
      );
      limpiar();
    } catch (error) {
      console.error("Error al registrar reposición:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="producto-container">
      <div className="producto-formulario">
        <h2>Reposición de Stock y Precios</h2>

        {productosCriticos.length > 0 && (
          <div className="repo-criticos-box">
            <strong>
              Stock bajo o crítico ({productosCriticos.length}):
            </strong>
            <div className="repo-criticos-chips">
              {productosCriticos.slice(0, 8).map((p) => (
                <button
                  key={p.codigo}
                  type="button"
                  className={`repo-chip ${
                    codigoProducto === String(p.codigo).toUpperCase()
                      ? "activo"
                      : ""
                  }`}
                  onClick={() => seleccionarProducto(p.codigo)}
                >
                  {p.nombre} ({Number(p.stock || 0)}/{Number(p.stockMinimo || 0)})
                </button>
              ))}
            </div>
          </div>
        )}

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        <form onSubmit={confirmarReposicion}>
          <div className="campos-grid">
            {/* BUSCADOR RÁPIDO */}
            <div className="campo">
              <label htmlFor="buscar-repo">Buscar Producto</label>
              <input
                id="buscar-repo"
                type="text"
                placeholder="Filtrar por código o nombre..."
                value={busquedaProd}
                onChange={(e) => setBusquedaProd(e.target.value)}
              />
            </div>

            {/* SELECT DE PRODUCTO */}
            <div className="campo">
              <label htmlFor="sel-producto-repo">Producto *</label>
              <select
                id="sel-producto-repo"
                value={codigoProducto}
                onChange={(e) => seleccionarProducto(e.target.value)}
                className={errores.producto ? "campo-error" : ""}
              >
                <option value="">
                  {productosDisponibles.length === 0
                    ? "No hay productos coincidentes"
                    : "Seleccione un producto"}
                </option>
                {productosDisponibles.map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.codigo} - {p.nombre} (Stock: {Number(p.stock || 0)})
                  </option>
                ))}
              </select>
              {errores.producto && (
                <small className="error">⚠ {errores.producto}</small>
              )}
            </div>

            {/* STOCK ACTUAL */}
            <div className="campo">
              <label>Stock Actual (Mín: {stockMinimoActual})</label>
              <input
                type="text"
                value={productoSeleccionado ? `${stockActual} unid.` : "-"}
                disabled
              />
            </div>

            {/* CANTIDAD COMPRADA */}
            <div className="campo">
              <label htmlFor="cant-repo">Cantidad Comprada *</label>
              <input
                id="cant-repo"
                ref={cantidadRef}
                type="number"
                min="1"
                step="1"
                placeholder="Ej: 20"
                value={cantidadComprada}
                disabled={!productoSeleccionado}
                onChange={(e) => {
                  setCantidadComprada(e.target.value);
                  setErrores((prev) => ({ ...prev, cantidad: "" }));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    precioCompraRef.current?.focus();
                  }
                }}
                className={errores.cantidad ? "campo-error" : ""}
              />
              {errores.cantidad && (
                <small className="error">⚠ {errores.cantidad}</small>
              )}
            </div>

            {/* NUEVO STOCK RESULTANTE */}
            <div className="campo">
              <label>Nuevo Stock Resultante</label>
              <input
                type="text"
                value={
                  productoSeleccionado
                    ? `${nuevoStockCalculado} unid.`
                    : "-"
                }
                disabled
              />
            </div>

            {/* PRECIO DE COMPRA */}
            <div className="campo">
              <label htmlFor="pc-repo">
                Precio de Compra (Gs.){" "}
                {productoSeleccionado
                  ? `(Actual: ${formatoGs(productoSeleccionado.precioCompra)})`
                  : ""}
              </label>
              <input
                id="pc-repo"
                ref={precioCompraRef}
                type="number"
                min="0"
                step="0.01"
                placeholder="Dejar igual si no varía"
                value={precioCompraNuevo}
                disabled={!productoSeleccionado}
                onChange={(e) => {
                  setPrecioCompraNuevo(e.target.value);
                  setErrores((prev) => ({ ...prev, precioCompra: "" }));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    precioVentaRef.current?.focus();
                  }
                }}
                className={errores.precioCompra ? "campo-error" : ""}
              />
              {errores.precioCompra && (
                <small className="error">⚠ {errores.precioCompra}</small>
              )}
            </div>

            {/* PRECIO DE VENTA */}
            <div className="campo">
              <label htmlFor="pv-repo">
                Precio de Venta (Gs.) *{" "}
                {productoSeleccionado
                  ? `(Actual: ${formatoGs(productoSeleccionado.precio)})`
                  : ""}
              </label>
              <input
                id="pv-repo"
                ref={precioVentaRef}
                type="number"
                min="0"
                step="0.01"
                placeholder="Ej: 16000"
                value={precioVentaNuevo}
                disabled={!productoSeleccionado}
                onChange={(e) => {
                  setPrecioVentaNuevo(e.target.value);
                  setErrores((prev) => ({ ...prev, precioVenta: "" }));
                }}
                className={errores.precioVenta ? "campo-error" : ""}
              />
              {errores.precioVenta && (
                <small className="error">⚠ {errores.precioVenta}</small>
              )}
              {margenInfo && (
                <small
                  className={margenInfo.negativo ? "error" : "repo-margen-ok"}
                >
                  {margenInfo.negativo ? "⚠ Margen negativo: " : "Margen: "}
                  {formatoGs(margenInfo.diff)} Gs.
                  {margenInfo.pct !== null ? ` (${margenInfo.pct}%)` : ""}
                </small>
              )}
            </div>
          </div>
        </form>
      </div>

      <div className="botones-operacion">
        <button
          type="button"
          onClick={confirmarReposicion}
          disabled={!productoSeleccionado || guardando}
        >
          <span className="material-symbols-outlined">add_box</span>
          <span>{guardando ? "Guardando..." : "Sumar al Stock"}</span>
        </button>

        <button
          type="button"
          onClick={limpiar}
          disabled={
            guardando ||
            (!codigoProducto && !busquedaProd && !cantidadComprada)
          }
        >
          <span className="material-symbols-outlined">undo</span>
          <span>Limpiar</span>
        </button>

        {onVolver && (
          <button type="button" className="btn-salir" onClick={onVolver}>
            <span className="material-symbols-outlined">logout</span>
            <span>Salir</span>
          </button>
        )}
      </div>

      {historialSesion.length > 0 && (
        <div className="producto-listado">
          <div className="listado-header">
            <h2>Reposiciones de esta sesión</h2>
          </div>
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Sumado</th>
                  <th>Stock Final</th>
                  <th>P. Venta</th>
                  <th>Operador</th>
                </tr>
              </thead>
              <tbody>
                {historialSesion.map((item) => (
                  <tr key={item.id}>
                    <td>{item.hora}</td>
                    <td>{item.codigo}</td>
                    <td>{item.nombre}</td>
                    <td>+{item.sumado}</td>
                    <td>{item.stockFinal}</td>
                    <td>{formatoGs(item.precioVenta)} Gs.</td>
                    <td>{item.operador}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReposicionStock;