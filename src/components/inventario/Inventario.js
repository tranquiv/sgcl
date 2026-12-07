import { useState } from "react";
import "./Inventario.css";

function Inventario({
  productos = [],
  categorias = [],
  proveedores = [],
  recargarProductos,
  onVolver,
}) {
  // FILTROS Y SELECCIÓN
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroStock, setFiltroStock] = useState("TODOS");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);

  // MENSAJE DEL SISTEMA
  const [mensajeSistema, setMensajeSistema] = useState(null);

  // MODAL DE NUEVO PRODUCTO
  const [modalProductoAbierto, setModalProductoAbierto] = useState(false);
  const [guardandoProducto, setGuardandoProducto] = useState(false);
  const [errorModal, setErrorModal] = useState("");
  const [nuevoProd, setNuevoProd] = useState({
    codigo: "",
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "0",
    stockMinimo: "0",
    categoria: "",
    proveedor: "",
    estado: "Sí",
  });

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema(null);
    }, 4000);
  };

  // MÉTRICAS DE INVENTARIO
  const totalProductos = productos.length;
  const productosStockBajo = productos.filter(
    (p) => Number(p.stock || 0) <= Number(p.stockMinimo || 0)
  ).length;
  const productosStockNormal = totalProductos - productosStockBajo;

  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroStock("TODOS");
    setIndiceSeleccionado(-1);
  };

  // FILTRADO DINÁMICO
  const inventariosFiltrados = productos
    .map((prod, indiceOriginal) => ({ prod, indiceOriginal }))
    .filter(({ prod }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(prod.codigo || "").toLowerCase().includes(busqueda) ||
        String(prod.nombre || "").toLowerCase().includes(busqueda);

      const stockActual = Number(prod.stock || 0);
      const stockMinimo = Number(prod.stockMinimo || 0);
      const esStockBajo = stockActual <= stockMinimo;

      let coincideStock = true;
      if (filtroStock === "BAJO") coincideStock = esStockBajo;
      else if (filtroStock === "NORMAL") coincideStock = !esStockBajo;

      return coincideBusqueda && coincideStock;
    });

  const indicesFiltrados = inventariosFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceSeleccionado);

  const primero = () =>
    inventariosFiltrados.length > 0 &&
    setIndiceSeleccionado(inventariosFiltrados[0].indiceOriginal);

  const anterior = () =>
    posicionActualFiltrada > 0 &&
    setIndiceSeleccionado(indicesFiltrados[posicionActualFiltrada - 1]);

  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < inventariosFiltrados.length - 1 &&
    setIndiceSeleccionado(indicesFiltrados[posicionActualFiltrada + 1]);

  const ultimo = () =>
    inventariosFiltrados.length > 0 &&
    setIndiceSeleccionado(
      inventariosFiltrados[inventariosFiltrados.length - 1].indiceOriginal
    );

  const productoSeleccionado =
    indiceSeleccionado >= 0 ? productos[indiceSeleccionado] : null;

  // ABRIR / CERRAR MODAL NUEVO PRODUCTO
  const abrirModalNuevoProducto = () => {
    setErrorModal("");
    setNuevoProd({
      codigo: "",
      nombre: "",
      descripcion: "",
      precio: "",
      stock: "0",
      stockMinimo: "0",
      categoria: "",
      proveedor: "",
      estado: "Sí",
    });
    setModalProductoAbierto(true);
  };

  const cerrarModalNuevoProducto = () => {
    if (guardandoProducto) return;
    setModalProductoAbierto(false);
    setErrorModal("");
  };

  const handleCambioNuevoProd = (campo, valor) => {
    setNuevoProd((prev) => ({
      ...prev,
      [campo]: campo === "codigo" ? valor.toUpperCase() : valor,
    }));
    if (errorModal) setErrorModal("");
  };

  // GUARDAR PRODUCTO EN MYSQL Y RECARGAR INVENTARIO
  const guardarNuevoProducto = async (e) => {
    e.preventDefault();

    const codigoLimpio = nuevoProd.codigo.trim().toUpperCase();
    const nombreLimpio = nuevoProd.nombre.trim();
    const descripcionLimpia =
      nuevoProd.descripcion.trim() || nombreLimpio;
    const precioNum = Number(nuevoProd.precio);
    const stockNum = Number(nuevoProd.stock);
    const stockMinNum = Number(nuevoProd.stockMinimo);

    if (!codigoLimpio || codigoLimpio.length > 15) {
      setErrorModal("El código es obligatorio y debe tener máximo 15 caracteres.");
      return;
    }
    if (!nombreLimpio) {
      setErrorModal("El nombre del producto es obligatorio.");
      return;
    }
    if (Number.isNaN(precioNum) || precioNum <= 0) {
      setErrorModal("Ingrese un precio unitario válido mayor a 0.");
      return;
    }
    if (Number.isNaN(stockNum) || stockNum < 0) {
      setErrorModal("El stock inicial no puede ser negativo.");
      return;
    }
    if (Number.isNaN(stockMinNum) || stockMinNum < 0) {
      setErrorModal("El stock mínimo no puede ser negativo.");
      return;
    }
    if (!nuevoProd.categoria) {
      setErrorModal("Seleccione una categoría activa.");
      return;
    }
    if (!nuevoProd.proveedor) {
      setErrorModal("Seleccione un proveedor activo.");
      return;
    }

    try {
      setGuardandoProducto(true);
      const respuesta = await fetch("http://localhost:5000/api/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: codigoLimpio,
          nombre: nombreLimpio,
          descripcion: descripcionLimpia,
          precio: precioNum,
          stock: stockNum,
          stockMinimo: stockMinNum,
          categoria: nuevoProd.categoria,
          proveedor: nuevoProd.proveedor,
          estado: nuevoProd.estado,
        }),
      });

      const data = await respuesta.json();
      if (!respuesta.ok) {
        setErrorModal(data.mensaje || "No se pudo registrar el producto.");
        return;
      }

      if (typeof recargarProductos === "function") {
        await recargarProductos();
      }

      setModalProductoAbierto(false);
      mostrarMensaje(`Producto "${nombreLimpio}" registrado y agregado al inventario.`);
    } catch (error) {
      console.error("Error al guardar producto desde Inventario:", error);
      setErrorModal("Error de conexión con el servidor al guardar el producto.");
    } finally {
      setGuardandoProducto(false);
    }
  };

  const imprimir = () => window.print();

  const categoriasActivas = categorias.filter((c) => c.estado !== "No");
  const proveedoresActivos = proveedores.filter((p) => p.estado !== "No");

  return (
    <div className="inventario-container">
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Librería Ciclo</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Consulta de Inventario</p>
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

      {/* PANEL PRINCIPAL DE INVENTARIO */}
      <div className="inventario-panel">
        <div className="inventario-top-bar">
          <div>
            <h2>Control de Existencias e Inventario</h2>
            <p className="inventario-subtitulo">
              Consulta de stock en tiempo real y alta rápida de productos
            </p>
          </div>

          <button
            type="button"
            className="btn-nuevo-producto-inv"
            onClick={abrirModalNuevoProducto}
          >
            <span className="material-symbols-outlined">add_box</span>
            <span>Nuevo Producto</span>
          </button>
        </div>

        {/* MENSAJE DEL SISTEMA */}
        {mensajeSistema && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "error" ? "error" : "check_circle"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        {/* BANNER DE ALERTA DE STOCK BAJO */}
        {productosStockBajo > 0 && (
          <div className="inv-banner-alerta">
            <span className="material-symbols-outlined">warning</span>
            <span>
              Atención: hay <strong>{productosStockBajo}</strong> producto(s) con
              stock igual o inferior al mínimo establecido.
            </span>
          </div>
        )}

        {/* TARJETAS RESUMEN CLICABLES */}
        <div className="inv-resumen-grid">
          <button
            type="button"
            className={`inv-resumen-card ${filtroStock === "TODOS" ? "activa" : ""}`}
            onClick={() => {
              setFiltroStock("TODOS");
              setIndiceSeleccionado(-1);
            }}
          >
            <span className="inv-resumen-label">Total Productos</span>
            <strong className="inv-resumen-valor">{totalProductos}</strong>
          </button>

          <button
            type="button"
            className={`inv-resumen-card normal ${filtroStock === "NORMAL" ? "activa" : ""}`}
            onClick={() => {
              setFiltroStock("NORMAL");
              setIndiceSeleccionado(-1);
            }}
          >
            <span className="inv-resumen-label">Stock Normal</span>
            <strong className="inv-resumen-valor">{productosStockNormal}</strong>
          </button>

          <button
            type="button"
            className={`inv-resumen-card bajo ${filtroStock === "BAJO" ? "activa" : ""}`}
            onClick={() => {
              setFiltroStock("BAJO");
              setIndiceSeleccionado(-1);
            }}
          >
            <span className="inv-resumen-label">Stock Bajo / Crítico</span>
            <strong className="inv-resumen-valor">{productosStockBajo}</strong>
          </button>
        </div>

        {/* BARRA DE BÚSQUEDA Y FILTROS */}
        <div className="inv-filtros-bar">
          <input
            type="text"
            placeholder="Buscar por código o nombre de producto..."
            value={busquedaTexto}
            onChange={(e) => {
              setBusquedaTexto(e.target.value);
              setIndiceSeleccionado(-1);
            }}
          />

          <select
            value={filtroStock}
            onChange={(e) => {
              setFiltroStock(e.target.value);
              setIndiceSeleccionado(-1);
            }}
          >
            <option value="TODOS">Todos los estados de stock</option>
            <option value="NORMAL">Solo Stock Normal</option>
            <option value="BAJO">Solo Stock Bajo / Crítico</option>
          </select>

          <button type="button" className="btn-limpiar-inv" onClick={limpiarFiltros}>
            <span className="material-symbols-outlined">filter_alt_off</span>
            <span>Limpiar</span>
          </button>
        </div>

        {/* FICHA RÁPIDA DEL PRODUCTO SELECCIONADO */}
        {productoSeleccionado && (
          <div className="inv-ficha-seleccionado">
            <div>
              <small>Código</small>
              <strong>{productoSeleccionado.codigo}</strong>
            </div>
            <div>
              <small>Producto</small>
              <strong>{productoSeleccionado.nombre}</strong>
            </div>
            <div>
              <small>Stock Actual</small>
              <strong>{Number(productoSeleccionado.stock || 0)}</strong>
            </div>
            <div>
              <small>Stock Mínimo</small>
              <strong>{Number(productoSeleccionado.stockMinimo || 0)}</strong>
            </div>
            <div>
              <small>Precio Venta</small>
              <strong>
                Gs. {Number(productoSeleccionado.precio || 0).toLocaleString("es-PY")}
              </strong>
            </div>
          </div>
        )}

        {/* TABLA DE EXISTENCIAS */}
        <div className="inv-tabla-wrapper">
          <table className="inv-tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Precio Venta</th>
                <th>Stock Actual</th>
                <th>Stock Mínimo</th>
                <th>Estado Stock</th>
                <th>Activo</th>
              </tr>
            </thead>
            <tbody>
              {inventariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="7" className="inv-sin-datos">
                    No se encontraron productos con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                inventariosFiltrados.map(({ prod, indiceOriginal }) => {
                  const stockActual = Number(prod.stock || 0);
                  const stockMinimo = Number(prod.stockMinimo || 0);
                  const esBajo = stockActual <= stockMinimo;

                  return (
                    <tr
                      key={prod.codigo}
                      className={
                        indiceSeleccionado === indiceOriginal ? "fila-seleccionada" : ""
                      }
                      onClick={() => setIndiceSeleccionado(indiceOriginal)}
                    >
                      <td>{prod.codigo}</td>
                      <td>{prod.nombre}</td>
                      <td>
                        Gs. {Number(prod.precio || 0).toLocaleString("es-PY")}
                      </td>
                      <td>
                        <strong>{stockActual}</strong>
                      </td>
                      <td>{stockMinimo}</td>
                      <td>
                        <span
                          className={`badge-stock ${esBajo ? "bajo" : "normal"}`}
                        >
                          {esBajo ? "Stock Bajo" : "Normal"}
                        </span>
                      </td>
                      <td>{prod.estado || "Sí"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* BOTONES DE NAVEGACIÓN Y ACCIÓN */}
        <div className="botones-navegacion">
          <button type="button" onClick={primero} disabled={inventariosFiltrados.length === 0}>
            <span className="material-symbols-outlined">first_page</span> Primero
          </button>
          <button type="button" onClick={anterior} disabled={posicionActualFiltrada <= 0}>
            <span className="material-symbols-outlined">chevron_left</span> Anterior
          </button>
          <button
            type="button"
            onClick={siguiente}
            disabled={
              posicionActualFiltrada < 0 ||
              posicionActualFiltrada >= inventariosFiltrados.length - 1
            }
          >
            Siguiente <span className="material-symbols-outlined">chevron_right</span>
          </button>
          <button type="button" onClick={ultimo} disabled={inventariosFiltrados.length === 0}>
            Último <span className="material-symbols-outlined">last_page</span>
          </button>
          <button type="button" onClick={imprimir}>
            <span className="material-symbols-outlined">print</span> Imprimir
          </button>
          {onVolver && (
            <button type="button" onClick={onVolver}>
              <span className="material-symbols-outlined">exit_to_app</span> Salir
            </button>
          )}
        </div>
      </div>

      {/* MODAL ACCESO RÁPIDO: NUEVO PRODUCTO */}
      {modalProductoAbierto && (
        <div className="inv-modal-backdrop" onClick={cerrarModalNuevoProducto}>
          <div className="inv-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-header">
              <div>
                <h3>Registrar Nuevo Producto</h3>
                <p>Alta rápida desde Inventario · Librería Ciclo</p>
              </div>
              <button
                type="button"
                className="inv-modal-close"
                onClick={cerrarModalNuevoProducto}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarNuevoProducto}>
              {errorModal && (
                <div className="inv-modal-error">
                  <span className="material-symbols-outlined">error</span>
                  <span>{errorModal}</span>
                </div>
              )}

              <div className="inv-modal-grid">
                <div className="inv-campo">
                  <label>Código Producto *</label>
                  <input
                    type="text"
                    maxLength={15}
                    placeholder="Ej: PRD0015"
                    value={nuevoProd.codigo}
                    onChange={(e) => handleCambioNuevoProd("codigo", e.target.value)}
                  />
                </div>

                <div className="inv-campo">
                  <label>Nombre del Producto *</label>
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="Ej: Cuaderno Universitario 100h"
                    value={nuevoProd.nombre}
                    onChange={(e) => handleCambioNuevoProd("nombre", e.target.value)}
                  />
                </div>

                <div className="inv-campo inv-campo-full">
                  <label>Descripción</label>
                  <input
                    type="text"
                    maxLength={150}
                    placeholder="Opcional (si queda vacío usa el nombre)"
                    value={nuevoProd.descripcion}
                    onChange={(e) =>
                      handleCambioNuevoProd("descripcion", e.target.value)
                    }
                  />
                </div>

                <div className="inv-campo">
                  <label>Categoría *</label>
                  <select
                    value={nuevoProd.categoria}
                    onChange={(e) =>
                      handleCambioNuevoProd("categoria", e.target.value)
                    }
                  >
                    <option value="">Seleccione una categoría</option>
                    {categoriasActivas.map((cat) => (
                      <option
                        key={cat.codigo ?? cat.id_categoria}
                        value={cat.codigo ?? cat.id_categoria}
                      >
                        {cat.nombre ?? cat.nombre_categoria}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="inv-campo">
                  <label>Proveedor *</label>
                  <select
                    value={nuevoProd.proveedor}
                    onChange={(e) =>
                      handleCambioNuevoProd("proveedor", e.target.value)
                    }
                  >
                    <option value="">Seleccione un proveedor</option>
                    {proveedoresActivos.map((prov) => (
                      <option
                        key={prov.codigo ?? prov.id_proveedor}
                        value={prov.codigo ?? prov.id_proveedor}
                      >
                        {prov.nombre ?? prov.nombre_proveedor}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="inv-campo">
                  <label>Precio Unitario (Gs.) *</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Ej: 15000"
                    value={nuevoProd.precio}
                    onChange={(e) => handleCambioNuevoProd("precio", e.target.value)}
                  />
                </div>

                <div className="inv-campo">
                  <label>Stock Inicial *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={nuevoProd.stock}
                    onChange={(e) => handleCambioNuevoProd("stock", e.target.value)}
                  />
                </div>

                <div className="inv-campo">
                  <label>Stock Mínimo *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={nuevoProd.stockMinimo}
                    onChange={(e) =>
                      handleCambioNuevoProd("stockMinimo", e.target.value)
                    }
                  />
                </div>

                <div className="inv-campo">
                  <label>Estado</label>
                  <select
                    value={nuevoProd.estado}
                    onChange={(e) => handleCambioNuevoProd("estado", e.target.value)}
                  >
                    <option value="Sí">Sí (Activo)</option>
                    <option value="No">No (Inactivo)</option>
                  </select>
                </div>
              </div>

              <div className="inv-modal-footer">
                <button
                  type="button"
                  className="inv-btn-cancelar"
                  onClick={cerrarModalNuevoProducto}
                  disabled={guardandoProducto}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-nuevo-producto-inv"
                  disabled={guardandoProducto}
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>
                    {guardandoProducto ? "Guardando..." : "Guardar Producto"}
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

export default Inventario;