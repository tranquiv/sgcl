import { useState, useMemo, useRef } from "react";
import "./ReposicionStock.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function ReposicionStock({
  productos = [],
  setProductos,
  recargarProductos,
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

  const cantidadRef = useRef(null);
  const precioCompraRef = useRef(null);
  const precioVentaRef = useRef(null);

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  const productosDisponibles = useMemo(() => {
    const q = busquedaProd.trim().toLowerCase();
    return productos.filter((p) => {
      if (!q) return true;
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
  const cantNum = Number(cantidadComprada);
  const cantidadValida =
    /^\d+$/.test(String(cantidadComprada).trim()) &&
    Number.isInteger(cantNum) &&
    cantNum > 0;
  const nuevoStockCalculado = cantidadValida
    ? stockActual + cantNum
    : stockActual;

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
      setTimeout(() => cantidadRef.current?.focus(), 50);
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
      setTimeout(() => cantidadRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.precioCompra) {
      setTimeout(() => precioCompraRef.current?.focus(), 0);
      return false;
    }
    if (nuevosErrores.precioVenta) {
      setTimeout(() => precioVentaRef.current?.focus(), 0);
      return false;
    }

    return Object.keys(nuevosErrores).length === 0;
  };

  const confirmarReposicion = async (e) => {
    if (e) e.preventDefault();
    if (!validarFormulario() || !productoSeleccionado) return;

    const payload = {
      codigo: productoSeleccionado.codigo,
      nombre: productoSeleccionado.nombre,
      descripcion: productoSeleccionado.descripcion || productoSeleccionado.nombre,
      precioCompra:
        precioCompraNuevo !== "" ? Number(precioCompraNuevo) : null,
      precio: Number(precioVentaNuevo),
      stock: nuevoStockCalculado,
      stockMinimo: Number(productoSeleccionado.stockMinimo || 0),
      categoria: productoSeleccionado.categoria,
      estado: productoSeleccionado.estado || "Sí",
    };

    try {
      setGuardando(true);
      const respuesta = await fetch(
        `${API_URL}/api/productos/${encodeURIComponent(
          productoSeleccionado.codigo
        )}`,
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
            String(productoSeleccionado.codigo).toUpperCase()
              ? actualizado
              : p
          )
        );
      }

      mostrarMensaje(
        `Stock de "${productoSeleccionado.nombre}" actualizado a ${nuevoStockCalculado} unidades (+${cantNum}).`,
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

  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  return (
    <div className="producto-container">
      <div className="producto-formulario">
        <h2>Reposición de Stock y Precios</h2>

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
              <label>Stock Actual</label>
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

            {/* PRECIO DE COMPRA (EDITABLE SI VARÍA) */}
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

            {/* PRECIO DE VENTA (EDITABLE SI VARÍA) */}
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
    </div>
  );
}

export default ReposicionStock;