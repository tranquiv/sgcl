import { useState, useMemo } from "react";
import { imprimirReporte } from "../../utils/imprimirReporte";
import "./Inventario.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Inventario({
  productos = [],
  categorias = [],
  recargarProductos,
  onVerMovimientos,
  onVolver,
}) {
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroStock, setFiltroStock] = useState("TODOS"); // TODOS | NORMAL | BAJO | SIN_STOCK
  const [filtroCategoria, setFiltroCategoria] = useState("TODAS");
  const [ordenPor, setOrdenPor] = useState("STOCK_ASC"); // STOCK_ASC | NOMBRE | VALOR_DESC
  const [vistaModo, setVistaModo] = useState("tabla"); // tabla | tarjetas
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);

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
    estado: "Sí",
  });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => setMensajeSistema(null), 4000);
  };

  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  const categoriasActivas = useMemo(
    () => categorias.filter((c) => c.estado !== "No"),
    [categorias]
  );

  const mapaCategorias = useMemo(() => {
    const map = new Map();
    categorias.forEach((c) => {
      const clave = String(c.codigo ?? c.id_categoria ?? "");
      if (clave) {
        map.set(clave, c.nombre ?? c.nombre_categoria ?? clave);
      }
    });
    return map;
  }, [categorias]);

  // MÉTRICAS DE INVENTARIO
  const resumen = useMemo(() => {
    let stockBajo = 0;
    let sinStock = 0;
    let unidadesTotales = 0;
    let valorTotal = 0;

    productos.forEach((p) => {
      const stock = Number(p.stock || 0);
      const min = Number(p.stockMinimo ?? p.stock_minimo ?? 0);
      const precio = Number(p.precio ?? p.precioVenta ?? 0);

      unidadesTotales += stock;
      valorTotal += precio * stock;
      if (stock <= 0) sinStock += 1;
      if (stock <= min) stockBajo += 1;
    });

    return {
      total: productos.length,
      stockBajo,
      sinStock,
      stockNormal: Math.max(0, productos.length - stockBajo),
      unidadesTotales,
      valorTotal,
    };
  }, [productos]);

  // FILTRADO + ORDENAMIENTO
  const inventariosFiltrados = useMemo(() => {
    const busqueda = busquedaTexto.trim().toLowerCase();

    const lista = productos
      .map((prod, indiceOriginal) => {
        const stockActual = Number(prod.stock || 0);
        const stockMinimo = Number(prod.stockMinimo ?? prod.stock_minimo ?? 0);
        const precioUnit = Number(prod.precio ?? prod.precioVenta ?? 0);
        const valorItem = stockActual * precioUnit;
        const catId = String(prod.categoria ?? prod.id_categoria ?? "");
        const nombreCategoria = mapaCategorias.get(catId) || catId || "General";

        const esSinStock = stockActual <= 0;
        const esBajo = stockActual <= stockMinimo;

        const baseCobertura = stockMinimo > 0 ? stockMinimo * 2 : 10;
        const pctCobertura = Math.max(
          0,
          Math.min(100, Math.round((stockActual / baseCobertura) * 100))
        );

        return {
          prod,
          indiceOriginal,
          stockActual,
          stockMinimo,
          precioUnit,
          valorItem,
          nombreCategoria,
          catId,
          esSinStock,
          esBajo,
          pctCobertura,
        };
      })
      .filter((item) => {
        const coincideTexto =
          !busqueda ||
          String(item.prod.codigo || "").toLowerCase().includes(busqueda) ||
          String(item.prod.nombre || "").toLowerCase().includes(busqueda) ||
          item.nombreCategoria.toLowerCase().includes(busqueda);

        const coincideCat =
          filtroCategoria === "TODAS" || item.catId === filtroCategoria;

        let coincideStock = true;
        if (filtroStock === "BAJO") coincideStock = item.esBajo;
        else if (filtroStock === "NORMAL") coincideStock = !item.esBajo;
        else if (filtroStock === "SIN_STOCK") coincideStock = item.esSinStock;

        return coincideTexto && coincideCat && coincideStock;
      });

    lista.sort((a, b) => {
      if (ordenPor === "NOMBRE") {
        return String(a.prod.nombre || "").localeCompare(
          String(b.prod.nombre || ""),
          "es"
        );
      }
      if (ordenPor === "VALOR_DESC") {
        return b.valorItem - a.valorItem;
      }
      return a.stockActual - b.stockActual;
    });

    return lista;
  }, [productos, busquedaTexto, filtroCategoria, filtroStock, ordenPor, mapaCategorias]);

  const productoSeleccionado =
    indiceSeleccionado >= 0 ? productos[indiceSeleccionado] : null;

  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroStock("TODOS");
    setFiltroCategoria("TODAS");
    setOrdenPor("STOCK_ASC");
    setIndiceSeleccionado(-1);
  };

  const abrirModalNuevoProducto = () => {
    setErrorModal("");
    setNuevoProd({
      codigo: "",
      nombre: "",
      descripcion: "",
      precio: "",
      stock: "0",
      stockMinimo: "0",
      categoria: categoriasActivas[0]
        ? String(
            categoriasActivas[0].codigo ?? categoriasActivas[0].id_categoria ?? ""
          )
        : "",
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

  const guardarNuevoProducto = async (e) => {
    e.preventDefault();

    const codigoLimpio = nuevoProd.codigo.trim().toUpperCase();
    const nombreLimpio = nuevoProd.nombre.trim();
    const descripcionLimpia = nuevoProd.descripcion.trim() || nombreLimpio;
    const precioNum = Number(nuevoProd.precio);
    const stockNum = Number(nuevoProd.stock);
    const stockMinNum = Number(nuevoProd.stockMinimo);

    if (!codigoLimpio || codigoLimpio.length > 15) {
      setErrorModal("El código es obligatorio (máximo 15 caracteres).");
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

    try {
      setGuardandoProducto(true);
      const respuesta = await fetch(`${API_URL}/api/productos`, {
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
          estado: nuevoProd.estado,
        }),
      });

      const data = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        setErrorModal(data.mensaje || "No se pudo registrar el producto.");
        return;
      }

      if (typeof recargarProductos === "function") {
        await recargarProductos();
      }

      setModalProductoAbierto(false);
      mostrarMensaje(`Producto "${nombreLimpio}" agregado al inventario.`);
    } catch (error) {
      console.error("Error al guardar producto desde Inventario:", error);
      setErrorModal("Error de conexión con el servidor al guardar el producto.");
    } finally {
      setGuardandoProducto(false);
    }
  };

  const exportarCSV = () => {
    if (inventariosFiltrados.length === 0) {
      mostrarMensaje("No hay productos para exportar.", "error");
      return;
    }

    const encabezados = [
      "Codigo",
      "Producto",
      "Categoria",
      "Precio Venta",
      "Stock Actual",
      "Stock Minimo",
      "Valor Stock",
      "Estado Stock",
      "Activo",
    ];

    const filas = inventariosFiltrados.map((item) =>
      [
        item.prod.codigo,
        `"${String(item.prod.nombre || "").replace(/"/g, '""')}"`,
        `"${String(item.nombreCategoria).replace(/"/g, '""')}"`,
        item.precioUnit,
        item.stockActual,
        item.stockMinimo,
        item.valorItem,
        item.esSinStock ? "Sin Stock" : item.esBajo ? "Stock Bajo" : "Normal",
        item.prod.estado || "Sí",
      ].join(";")
    );

    const contenidoCSV = [encabezados.join(";"), ...filas].join("\n");
    const blob = new Blob(["\uFEFF" + contenidoCSV], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `inventario_${new Date().toISOString().slice(0, 10)}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  };

  const imprimir = () => {
    const tabla = document.querySelector(".inv-print-table");
    if (!tabla) {
      window.print();
      return;
    }

    const totalUnidades = inventariosFiltrados.reduce(
      (acc, i) => acc + i.stockActual,
      0
    );
    const totalValorizado = inventariosFiltrados.reduce(
      (acc, i) => acc + i.valorItem,
      0
    );

    imprimirReporte({
      titulo: "Reporte de Existencias e Inventario",
      meta: [
        { label: "Fecha", value: new Date().toLocaleDateString("es-PY") },
        {
          label: "Hora",
          value: new Date().toLocaleTimeString("es-PY", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        {
          label: "Estado",
          value:
            filtroStock === "TODOS"
              ? "Todos"
              : filtroStock === "NORMAL"
              ? "Stock Normal"
              : filtroStock === "BAJO"
              ? "Stock Bajo"
              : "Sin Stock",
        },
        {
          label: "Categoría",
          value:
            filtroCategoria === "TODAS"
              ? "Todas"
              : mapaCategorias.get(filtroCategoria) || filtroCategoria,
        },
      ],
      resumen: [
        { label: "Ítems listados", value: inventariosFiltrados.length },
        { label: "Unidades en lista", value: formatoGs(totalUnidades) },
        { label: "Valorizado (Gs.)", value: formatoGs(totalValorizado) },
      ],
      cuerpoHtml: tabla.outerHTML,
      firma: "Responsable / Control de Stock",
      onPopupBloqueado: () => {
        mostrarMensaje(
          "El navegador bloqueó la ventana emergente; se usará la impresión directa.",
          "error"
        );
        window.print();
      },
    });
  };

  return (
    <div className="inventario-container">
      <div className="inventario-panel">
        {/* ENCABEZADO */}
        <div className="inventario-top-bar">
          <div>
            <h2>Control de Existencias e Inventario</h2>
            <p className="inventario-subtitulo">
              Valorizado: <strong>Gs. {formatoGs(resumen.valorTotal)}</strong> ·{" "}
              <strong>{formatoGs(resumen.unidadesTotales)}</strong> unidades en
              almacén
            </p>
          </div>

          <div className="inv-top-actions">
            <div className="inv-view-switch" role="group" aria-label="Vista">
              <button
                type="button"
                className={vistaModo === "tabla" ? "activo" : ""}
                onClick={() => setVistaModo("tabla")}
              >
                <span className="material-symbols-outlined">table_rows</span>
                <span>Tabla</span>
              </button>
              <button
                type="button"
                className={vistaModo === "tarjetas" ? "activo" : ""}
                onClick={() => setVistaModo("tarjetas")}
              >
                <span className="material-symbols-outlined">grid_view</span>
                <span>Tarjetas</span>
              </button>
            </div>

            {onVerMovimientos && (
              <button
                type="button"
                className="btn-limpiar-inv"
                onClick={onVerMovimientos}
              >
                <span className="material-symbols-outlined">swap_horiz</span>
                <span>Movimientos</span>
              </button>
            )}

            <button
              type="button"
              className="btn-nuevo-producto-inv"
              onClick={abrirModalNuevoProducto}
            >
              <span className="material-symbols-outlined">add_box</span>
              <span>Nuevo Producto</span>
            </button>
          </div>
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

        {/* BANNER DE ALERTA */}
        {resumen.stockBajo > 0 && (
          <div className="inv-banner-alerta">
            <span className="material-symbols-outlined">warning</span>
            <span>
              <strong>{resumen.stockBajo}</strong> producto(s) en o bajo stock
              mínimo
              {resumen.sinStock > 0
                ? ` (${resumen.sinStock} agotado(s)).`
                : "."}
            </span>
          </div>
        )}

        {/* TARJETAS KPI CLICABLES */}
        <div className="inv-resumen-grid">
          <button
            type="button"
            className={`inv-resumen-card ${filtroStock === "TODOS" ? "activa" : ""}`}
            onClick={() => setFiltroStock("TODOS")}
          >
            <span className="inv-resumen-label">Total Ítems</span>
            <strong className="inv-resumen-valor">{resumen.total}</strong>
          </button>

          <button
            type="button"
            className={`inv-resumen-card normal ${filtroStock === "NORMAL" ? "activa" : ""}`}
            onClick={() => setFiltroStock("NORMAL")}
          >
            <span className="inv-resumen-label">Stock Normal</span>
            <strong className="inv-resumen-valor">{resumen.stockNormal}</strong>
          </button>

          <button
            type="button"
            className={`inv-resumen-card bajo ${filtroStock === "BAJO" ? "activa" : ""}`}
            onClick={() => setFiltroStock("BAJO")}
          >
            <span className="inv-resumen-label">Stock Bajo</span>
            <strong className="inv-resumen-valor">{resumen.stockBajo}</strong>
          </button>

          <button
            type="button"
            className={`inv-resumen-card agotado ${filtroStock === "SIN_STOCK" ? "activa" : ""}`}
            onClick={() => setFiltroStock("SIN_STOCK")}
          >
            <span className="inv-resumen-label">Agotados</span>
            <strong className="inv-resumen-valor">{resumen.sinStock}</strong>
          </button>
        </div>

        {/* BARRA DE FILTROS */}
        <div className="inv-filtros-bar">
          <input
            type="text"
            placeholder="Buscar por código, nombre o categoría..."
            value={busquedaTexto}
            onChange={(e) => {
              setBusquedaTexto(e.target.value);
              setIndiceSeleccionado(-1);
            }}
          />

          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
          >
            <option value="TODAS">Todas las categorías</option>
            {categoriasActivas.map((c) => {
              const val = String(c.codigo ?? c.id_categoria ?? "");
              return (
                <option key={val} value={val}>
                  {c.nombre ?? c.nombre_categoria ?? val}
                </option>
              );
            })}
          </select>

          <select
            value={filtroStock}
            onChange={(e) => setFiltroStock(e.target.value)}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="NORMAL">Stock Normal</option>
            <option value="BAJO">Stock Bajo</option>
            <option value="SIN_STOCK">Sin Stock</option>
          </select>

          <select
            value={ordenPor}
            onChange={(e) => setOrdenPor(e.target.value)}
          >
            <option value="STOCK_ASC">Orden: Menor stock</option>
            <option value="VALOR_DESC">Orden: Mayor valor</option>
            <option value="NOMBRE">Orden: A–Z</option>
          </select>

          <button
            type="button"
            className="btn-limpiar-inv"
            onClick={limpiarFiltros}
          >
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
              <small>Stock / Mínimo</small>
              <strong>
                {Number(productoSeleccionado.stock || 0)} /{" "}
                {Number(productoSeleccionado.stockMinimo || 0)}
              </strong>
            </div>
            <div>
              <small>Precio Unit.</small>
              <strong>Gs. {formatoGs(productoSeleccionado.precio)}</strong>
            </div>
            <div>
              <small>Valorizado</small>
              <strong>
                Gs.{" "}
                {formatoGs(
                  Number(productoSeleccionado.stock || 0) *
                    Number(productoSeleccionado.precio || 0)
                )}
              </strong>
            </div>
          </div>
        )}

        {/* VISTA TABLA O TARJETAS */}
        {vistaModo === "tarjetas" ? (
          <div className="inv-cards-grid">
            {inventariosFiltrados.length === 0 ? (
              <div className="inv-sin-datos-card">
                No se encontraron productos con los filtros aplicados.
              </div>
            ) : (
              inventariosFiltrados.map((item) => (
                <article
                  key={item.prod.codigo}
                  className={`inv-prod-card ${
                    indiceSeleccionado === item.indiceOriginal
                      ? "seleccionada"
                      : ""
                  }`}
                  onClick={() => setIndiceSeleccionado(item.indiceOriginal)}
                >
                  <div className="inv-prod-card-head">
                    <span className="inv-codigo-pill">{item.prod.codigo}</span>
                    <span
                      className={`badge-stock ${
                        item.esSinStock
                          ? "agotado"
                          : item.esBajo
                          ? "bajo"
                          : "normal"
                      }`}
                    >
                      {item.esSinStock
                        ? "Sin Stock"
                        : item.esBajo
                        ? "Stock Bajo"
                        : "Normal"}
                    </span>
                  </div>

                  <h3 className="inv-prod-title">{item.prod.nombre}</h3>
                  <span className="inv-prod-cat">{item.nombreCategoria}</span>

                  <div className="inv-bar-track">
                    <div
                      className={`inv-bar-fill ${
                        item.esSinStock
                          ? "agotado"
                          : item.esBajo
                          ? "bajo"
                          : "normal"
                      }`}
                      style={{ width: `${item.pctCobertura}%` }}
                    />
                  </div>

                  <div className="inv-prod-meta">
                    <span>
                      Stock: <strong>{item.stockActual}</strong> (Mín:{" "}
                      {item.stockMinimo})
                    </span>
                    <strong>Gs. {formatoGs(item.precioUnit)}</strong>
                  </div>
                </article>
              ))
            )}
          </div>
        ) : (
          <div className="inv-tabla-wrapper">
            <table className="inv-tabla">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th className="num">Precio</th>
                  <th className="num">Stock</th>
                  <th className="num">Mín.</th>
                  <th className="num">Valorizado</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {inventariosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="inv-sin-datos">
                      No se encontraron productos con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  inventariosFiltrados.map((item) => (
                    <tr
                      key={item.prod.codigo}
                      className={
                        indiceSeleccionado === item.indiceOriginal
                          ? "fila-seleccionada"
                          : ""
                      }
                      onClick={() => setIndiceSeleccionado(item.indiceOriginal)}
                    >
                      <td>
                        <span className="inv-codigo-pill">{item.prod.codigo}</span>
                      </td>
                      <td>
                        <strong>{item.prod.nombre}</strong>
                      </td>
                      <td>{item.nombreCategoria}</td>
                      <td className="num">Gs. {formatoGs(item.precioUnit)}</td>
                      <td className="num">
                        <strong>{item.stockActual}</strong>
                      </td>
                      <td className="num">{item.stockMinimo}</td>
                      <td className="num">Gs. {formatoGs(item.valorItem)}</td>
                      <td>
                        <span
                          className={`badge-stock ${
                            item.esSinStock
                              ? "agotado"
                              : item.esBajo
                              ? "bajo"
                              : "normal"
                          }`}
                        >
                          {item.esSinStock
                            ? "Sin Stock"
                            : item.esBajo
                            ? "Stock Bajo"
                            : "Normal"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ACCIONES */}
        <div className="botones-navegacion">
          <button type="button" onClick={exportarCSV}>
            <span className="material-symbols-outlined">download</span>
            <span>Exportar CSV</span>
          </button>
          <button type="button" onClick={imprimir}>
            <span className="material-symbols-outlined">print</span>
            <span>Imprimir</span>
          </button>
          {onVolver && (
            <button type="button" onClick={onVolver}>
              <span className="material-symbols-outlined">exit_to_app</span>
              <span>Salir</span>
            </button>
          )}
        </div>
      </div>

      {/* REPORTE LIMPIO SOLO PARA IMPRESIÓN */}
      <section className="inv-print-sheet" aria-hidden="true">
        <div className="inv-print-header">
          <div>
            <h1>SGCL · Librería Ciclo</h1>
            <p>Reporte de Existencias e Inventario</p>
            <small>Potrero Guazú · Caazapá · Paraguay</small>
          </div>
          <div className="inv-print-meta">
            <div>
              <strong>Fecha:</strong> {new Date().toLocaleDateString("es-PY")}
            </div>
            <div>
              <strong>Hora:</strong>{" "}
              {new Date().toLocaleTimeString("es-PY", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
            <div>
              <strong>Estado:</strong>{" "}
              {filtroStock === "TODOS"
                ? "Todos"
                : filtroStock === "NORMAL"
                ? "Stock Normal"
                : filtroStock === "BAJO"
                ? "Stock Bajo"
                : "Sin Stock"}
            </div>
            <div>
              <strong>Categoría:</strong>{" "}
              {filtroCategoria === "TODAS"
                ? "Todas"
                : mapaCategorias.get(filtroCategoria) || filtroCategoria}
            </div>
          </div>
        </div>

        <div className="inv-print-resumen">
          <div>
            <span>Ítems listados</span>
            <strong>{inventariosFiltrados.length}</strong>
          </div>
          <div>
            <span>Unidades en lista</span>
            <strong>
              {formatoGs(
                inventariosFiltrados.reduce((acc, i) => acc + i.stockActual, 0)
              )}
            </strong>
          </div>
          <div>
            <span>Valorizado (Gs.)</span>
            <strong>
              {formatoGs(
                inventariosFiltrados.reduce((acc, i) => acc + i.valorItem, 0)
              )}
            </strong>
          </div>
        </div>

        <table className="inv-print-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th className="num">Precio</th>
              <th className="num">Stock</th>
              <th className="num">Mín.</th>
              <th className="num">Valorizado</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {inventariosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: "center", padding: "14px" }}>
                  No hay productos para los filtros seleccionados.
                </td>
              </tr>
            ) : (
              inventariosFiltrados.map((item, idx) => (
                <tr key={`print-${item.prod.codigo}`}>
                  <td>{idx + 1}</td>
                  <td>{item.prod.codigo}</td>
                  <td>{item.prod.nombre}</td>
                  <td>{item.nombreCategoria}</td>
                  <td className="num">{formatoGs(item.precioUnit)}</td>
                  <td className="num">
                    <strong>{item.stockActual}</strong>
                  </td>
                  <td className="num">{item.stockMinimo}</td>
                  <td className="num">{formatoGs(item.valorItem)}</td>
                  <td>
                    {item.esSinStock
                      ? "Sin Stock"
                      : item.esBajo
                      ? "Stock Bajo"
                      : "Normal"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="inv-print-footer">
          <div>Generado por SGCL · Librería Ciclo</div>
          <div className="inv-print-firma">Responsable / Control de Stock</div>
        </div>
      </section>

      {/* MODAL NUEVO PRODUCTO */}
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
                    onChange={(e) =>
                      handleCambioNuevoProd("codigo", e.target.value)
                    }
                  />
                </div>

                <div className="inv-campo">
                  <label>Nombre del Producto *</label>
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="Ej: Cuaderno Universitario 100h"
                    value={nuevoProd.nombre}
                    onChange={(e) =>
                      handleCambioNuevoProd("nombre", e.target.value)
                    }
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
                    {categoriasActivas.map((cat) => {
                      const val = String(cat.codigo ?? cat.id_categoria ?? "");
                      return (
                        <option key={val} value={val}>
                          {cat.nombre ?? cat.nombre_categoria ?? val}
                        </option>
                      );
                    })}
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
                    onChange={(e) =>
                      handleCambioNuevoProd("precio", e.target.value)
                    }
                  />
                </div>

                <div className="inv-campo">
                  <label>Stock Inicial *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={nuevoProd.stock}
                    onChange={(e) =>
                      handleCambioNuevoProd("stock", e.target.value)
                    }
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
                    onChange={(e) =>
                      handleCambioNuevoProd("estado", e.target.value)
                    }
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