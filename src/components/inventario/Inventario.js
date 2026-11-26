import { useState } from "react";
import "./Inventario.css";

function Inventario({ productos = [], onVolver }) {
  // FILTROS Y BÚSQUEDA
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroStock, setFiltroStock] = useState("TODOS");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // MÉTRICAS RÁPIDAS DEL INVENTARIO
  const totalProductos = productos.length;
  const totalStockBajo = productos.filter(
    (prod) => Number(prod.stock || 0) <= Number(prod.stockMinimo || 0)
  ).length;
  const totalStockNormal = totalProductos - totalStockBajo;

  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroStock("TODOS");
    setIndiceSeleccionado(-1);
  };

  // FILTRADO DINÁMICO SOBRE LA LISTA DE PRODUCTOS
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
    setIndiceSeleccionado(inventariosFiltrados[posicionActualFiltrada - 1].indiceOriginal);

  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < inventariosFiltrados.length - 1 &&
    setIndiceSeleccionado(inventariosFiltrados[posicionActualFiltrada + 1].indiceOriginal);

  const ultimo = () =>
    inventariosFiltrados.length > 0 &&
    setIndiceSeleccionado(inventariosFiltrados[inventariosFiltrados.length - 1].indiceOriginal);

  const imprimir = () => window.print();

  const productoSeleccionado =
    indiceSeleccionado >= 0 && indiceSeleccionado < productos.length
      ? productos[indiceSeleccionado]
      : null;

  return (
    <div className="inventario-container">
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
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

      {/* RESUMEN Y AVISO DE SOLO LECTURA */}
      <div className="inventario-formulario">
        <h2>Consulta y Reporte de Inventario</h2>
        <p className="subtitulo-inventario">
          Módulo de solo lectura. El stock se gestiona desde Productos y se actualiza automáticamente con compras o ventas.
        </p>

        {totalStockBajo > 0 && (
          <div className="alerta-sistema error">
            <span className="material-symbols-outlined">warning</span>
            <span>
              Atención: hay {totalStockBajo}{" "}
              {totalStockBajo === 1 ? "producto" : "productos"} con stock bajo o igual al mínimo.
            </span>
          </div>
        )}

        {totalProductos > 0 && (
          <div className="resumen-grid">
            <button
              type="button"
              className={`resumen-card ${filtroStock === "TODOS" ? "activa" : ""}`}
              onClick={() => {
                setFiltroStock("TODOS");
                setIndiceSeleccionado(-1);
              }}
            >
              <span className="material-symbols-outlined">inventory_2</span>
              <div>
                <strong>{totalProductos}</strong>
                <span>Total Productos</span>
              </div>
            </button>

            <button
              type="button"
              className={`resumen-card normal ${filtroStock === "NORMAL" ? "activa" : ""}`}
              onClick={() => {
                setFiltroStock("NORMAL");
                setIndiceSeleccionado(-1);
              }}
            >
              <span className="material-symbols-outlined">check_circle</span>
              <div>
                <strong>{totalStockNormal}</strong>
                <span>Stock Normal</span>
              </div>
            </button>

            <button
              type="button"
              className={`resumen-card bajo ${filtroStock === "BAJO" ? "activa" : ""}`}
              onClick={() => {
                setFiltroStock("BAJO");
                setIndiceSeleccionado(-1);
              }}
            >
              <span className="material-symbols-outlined">error</span>
              <div>
                <strong>{totalStockBajo}</strong>
                <span>Stock Bajo / Crítico</span>
              </div>
            </button>
          </div>
        )}

        {productoSeleccionado && (
          <div className="detalle-seleccion">
            <span>
              <strong>Código:</strong> {productoSeleccionado.codigo}
            </span>
            <span>
              <strong>Producto:</strong> {productoSeleccionado.nombre}
            </span>
            <span>
              <strong>Stock Actual:</strong> {Number(productoSeleccionado.stock || 0)}
            </span>
            <span>
              <strong>Stock Mínimo:</strong> {Number(productoSeleccionado.stockMinimo || 0)}
            </span>
            <span>
              <strong>Precio Venta:</strong>{" "}
              {Number(productoSeleccionado.precio || 0).toLocaleString("es-PY", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              })}{" "}
              Gs.
            </span>
          </div>
        )}
      </div>

      {/* NAVEGACIÓN */}
      <div className="botones-navegacion">
        <button
          type="button"
          onClick={primero}
          disabled={inventariosFiltrados.length === 0 || posicionActualFiltrada === 0}
        >
          <span className="material-symbols-outlined">first_page</span> Primero
        </button>
        <button
          type="button"
          onClick={anterior}
          disabled={posicionActualFiltrada <= 0}
        >
          <span className="material-symbols-outlined">navigate_before</span> Anterior
        </button>
        <button
          type="button"
          onClick={siguiente}
          disabled={
            posicionActualFiltrada === -1 ||
            posicionActualFiltrada >= inventariosFiltrados.length - 1
          }
        >
          Siguiente <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={
            inventariosFiltrados.length === 0 ||
            posicionActualFiltrada === inventariosFiltrados.length - 1
          }
        >
          Último <span className="material-symbols-outlined">last_page</span>
        </button>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={imprimir}>
          <span className="material-symbols-outlined">print</span> Imprimir Reporte
        </button>
        <button type="button" className="btn-salir" onClick={onVolver}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO */}
      <div className="inventario-listado">
        <h2>Inventario Disponible</h2>

        {/* BARRA DE FILTROS */}
        {productos.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Producto</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Código o Nombre"
                onChange={(e) => {
                  setBusquedaTexto(e.target.value);
                  setIndiceSeleccionado(-1);
                }}
              />
            </div>

            <div className="filtro-grupo">
              <label>Estado de Stock</label>
              <select
                value={filtroStock}
                onChange={(e) => {
                  setFiltroStock(e.target.value);
                  setIndiceSeleccionado(-1);
                }}
              >
                <option value="TODOS">Todos</option>
                <option value="NORMAL">Stock Normal</option>
                <option value="BAJO">Stock Bajo / Crítico</option>
              </select>
            </div>

            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {productos.length === 0 ? (
          <p className="sin-registros">No existen productos registrados en el sistema.</p>
        ) : inventariosFiltrados.length === 0 ? (
          <p className="sin-registros">
            No hay productos que coincidan con los filtros aplicados.
          </p>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Precio Venta</th>
                  <th>Stock Actual</th>
                  <th>Stock Mínimo</th>
                  <th>Estado Stock</th>
                </tr>
              </thead>
              <tbody>
                {inventariosFiltrados.map(({ prod, indiceOriginal }, index) => {
                  const stockActual = Number(prod.stock || 0);
                  const stockMinimo = Number(prod.stockMinimo || 0);
                  const stockBajo = stockActual <= stockMinimo;

                  return (
                    <tr
                      key={prod.codigo || index}
                      className={indiceSeleccionado === indiceOriginal ? "fila-seleccionada" : ""}
                      onClick={() => setIndiceSeleccionado(indiceOriginal)}
                    >
                      <td>{index + 1}</td>
                      <td>{prod.codigo}</td>
                      <td>{prod.nombre}</td>
                      <td>
                        {Number(prod.precio || 0).toLocaleString("es-PY", {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })}{" "}
                        Gs.
                      </td>
                      <td>
                        <strong>{stockActual}</strong>
                      </td>
                      <td>{stockMinimo}</td>
                      <td>
                        <span className={stockBajo ? "stock-bajo" : "stock-normal"}>
                          {stockBajo ? "⚠ Stock Bajo" : "✓ Stock Normal"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Inventario;