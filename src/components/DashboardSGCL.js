import { useState, useMemo } from "react";
import "./DashboardSGCL.css";

/**
 * Parsea fechas en formatos habituales del SGCL ("DD/MM/YYYY HH:mm:ss",
 * "DD/MM/YYYY" o ISO "YYYY-MM-DD") para agrupar la actividad real.
 */
function parsearFechaDashboard(fechaStr) {
  if (!fechaStr || typeof fechaStr !== "string") return null;
  const limpia = fechaStr.trim();

  const matchLatam = limpia.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/
  );
  if (matchLatam) {
    const dia = Number(matchLatam[1]);
    const mes = Number(matchLatam[2]) - 1;
    const anio = Number(matchLatam[3]);
    const hora = Number(matchLatam[4] || 0);
    const min = Number(matchLatam[5] || 0);
    const seg = Number(matchLatam[6] || 0);
    const fecha = new Date(anio, mes, dia, hora, min, seg);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
  }

  const fechaIso = new Date(limpia);
  return Number.isNaN(fechaIso.getTime()) ? null : fechaIso;
}

/**
 * Componente DashboardSGCL para el Sistema de Gestión Ciclo Librería (SGCL).
 * Actúa como marco lateral persistente para todos los módulos y muestra el
 * panel principal de indicadores, actividad y operación cuando no hay submódulo activo.
 */
function DashboardSGCL({
  onSeleccionarModulo,
  vistaActiva = "menu",
  clientes = [],
  productos = [],
  ventas = [],
  compras = [],
  pedidosCliente = [],
  empleados = [],
  children,
}) {
  const [seccionActiva, setSeccionActiva] = useState("dashboard");
  const [periodo, setPeriodo] = useState("semanal");

  // Sincroniza el ítem resaltado en el menú lateral con la vista activa de App.js
  const seccionResaltada =
    vistaActiva === "menu"
      ? seccionActiva
      : vistaActiva === "pedidosVentas" ||
        vistaActiva === "ventasCaja" ||
        vistaActiva === "ventas" ||
        vistaActiva === "pedidosCliente"
      ? "pedidosVentas"
      : vistaActiva === "clientesProveedores"
      ? "clientes"
      : vistaActiva === "gestionInformativa"
      ? "informativa"
      : vistaActiva;

  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  // Indicadores reales desde las props del sistema
  const totalClientes = clientes.length;
  const totalProductos = productos.length;
  const pedidosPendientesCount = useMemo(
    () =>
      pedidosCliente.filter((p) => {
        const est = String(p.estado || "REGISTRADO").toUpperCase();
        return est === "REGISTRADO" || est === "PARCIAL";
      }).length,
    [pedidosCliente]
  );

  const ventasVigentes = useMemo(
    () =>
      ventas.filter(
        (v) => String(v.estado || "COMPLETADA").toUpperCase() !== "ANULADA"
      ),
    [ventas]
  );

  const montoTotalVentas = useMemo(
    () => ventasVigentes.reduce((acc, v) => acc + Number(v.totalVenta || 0), 0),
    [ventasVigentes]
  );

  const totalVentasCount = ventasVigentes.length;

  // Serie real de actividad por día de semana o semestre
  const actividadDashboard = useMemo(() => {
    const base =
      periodo === "semanal"
        ? [
            { key: 1, etiqueta: "Lun", monto: 0, comprobantes: 0 },
            { key: 2, etiqueta: "Mar", monto: 0, comprobantes: 0 },
            { key: 3, etiqueta: "Mié", monto: 0, comprobantes: 0 },
            { key: 4, etiqueta: "Jue", monto: 0, comprobantes: 0 },
            { key: 5, etiqueta: "Vie", monto: 0, comprobantes: 0 },
            { key: 6, etiqueta: "Sáb", monto: 0, comprobantes: 0 },
          ]
        : [
            { key: 0, etiqueta: "Ene", monto: 0, comprobantes: 0 },
            { key: 1, etiqueta: "Feb", monto: 0, comprobantes: 0 },
            { key: 2, etiqueta: "Mar", monto: 0, comprobantes: 0 },
            { key: 3, etiqueta: "Abr", monto: 0, comprobantes: 0 },
            { key: 4, etiqueta: "May", monto: 0, comprobantes: 0 },
            { key: 5, etiqueta: "Jun", monto: 0, comprobantes: 0 },
          ];

    ventasVigentes.forEach((v) => {
      const fecha = parsearFechaDashboard(v.fechaVenta);
      const monto = Number(v.totalVenta || 0);

      if (periodo === "semanal") {
        const diaIdx = fecha ? fecha.getDay() : 0;
        const idx = diaIdx >= 1 && diaIdx <= 6 ? diaIdx - 1 : base.length - 1;
        base[idx].monto += monto;
        base[idx].comprobantes += 1;
      } else {
        const mes = fecha ? fecha.getMonth() : 0;
        const idx = mes < base.length ? mes : base.length - 1;
        base[idx].monto += monto;
        base[idx].comprobantes += 1;
      }
    });

    const maxMonto = Math.max(...base.map((b) => b.monto), 0);
    const maxComprobantes = Math.max(...base.map((b) => b.comprobantes), 0);

    const series = base.map((b) => ({
      ...b,
      pctMonto:
        maxMonto > 0
          ? Math.max(b.monto > 0 ? 12 : 0, Math.round((b.monto / maxMonto) * 100))
          : 0,
      pctComprobantes:
        maxComprobantes > 0
          ? Math.max(
              b.comprobantes > 0 ? 12 : 0,
              Math.round((b.comprobantes / maxComprobantes) * 100)
            )
          : 0,
    }));

    return {
      series,
      maxMonto,
      totalMonto: base.reduce((acc, b) => acc + b.monto, 0),
      totalComprobantes: base.reduce((acc, b) => acc + b.comprobantes, 0),
    };
  }, [ventasVigentes, periodo]);

  const filasResumen =
    empleados.length > 0
      ? empleados.slice(0, 4).map((emp, idx) => ({
          nombre: `${emp.nombre || "Empleado"} ${emp.apellido || ""}`.trim(),
          rol: emp.rol || emp.cargo || "Vendedor",
          estado: emp.estado === "No" ? "Inactivo" : "Activo",
          iniciales: (emp.nombre || "E").slice(0, 2).toUpperCase() + idx,
        }))
      : [
          {
            nombre: "Francisco Isoler Ocampos",
            rol: "Administración",
            estado: "Activo",
            iniciales: "FI",
          },
          {
            nombre: "Camila Benítez",
            rol: "Ventas y Caja",
            estado: "Activo",
            iniciales: "CB",
          },
          {
            nombre: "Marcos Duarte",
            rol: "Inventario y Compras",
            estado: "Activo",
            iniciales: "MD",
          },
          {
            nombre: "Lucía Paredes",
            rol: "Atención al Cliente",
            estado: "Inactivo",
            iniciales: "LP",
          },
        ];

  const irModulo = (idSeccion, claveApp) => {
    setSeccionActiva(idSeccion);
    if (typeof onSeleccionarModulo === "function" && claveApp) {
      onSeleccionarModulo(claveApp);
    }
  };

  return (
    <div className="sgcl-dash">
      {/* BARRA LATERAL */}
      <aside className="sgcl-sidebar">
        <div className="sgcl-brand-box">
          <span className="sgcl-brand-logo">SGCL</span>
          <span className="sgcl-brand-sub">Ciclo Librería</span>
        </div>

        <nav className="sgcl-nav">
          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "dashboard" ? "activa" : ""}`}
            onClick={() => irModulo("dashboard", "menu")}
          >
            <span className="material-symbols-outlined">dashboard</span>
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "informativa" ? "activa" : ""}`}
            onClick={() => irModulo("informativa", "gestionInformativa")}
          >
            <span className="material-symbols-outlined">analytics</span>
            <span>Gestión Informativa</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "pedidosVentas" ? "activa" : ""}`}
            onClick={() => irModulo("pedidosVentas", "pedidosVentas")}
          >
            <span className="material-symbols-outlined">point_of_sale</span>
            <span>Pedidos y Ventas</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "productos" ? "activa" : ""}`}
            onClick={() => irModulo("productos", "productos")}
          >
            <span className="material-symbols-outlined">inventory_2</span>
            <span>Productos</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "inventario" ? "activa" : ""}`}
            onClick={() => irModulo("inventario", "inventario")}
          >
            <span className="material-symbols-outlined">inventory</span>
            <span>Inventario</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "clientes" ? "activa" : ""}`}
            onClick={() => irModulo("clientes", "clientesProveedores")}
          >
            <span className="material-symbols-outlined">handshake</span>
            <span>Clientes y Proveedores</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "compras" ? "activa" : ""}`}
            onClick={() => irModulo("compras", "compras")}
          >
            <span className="material-symbols-outlined">shopping_cart</span>
            <span>Compras</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "empresa" ? "activa" : ""}`}
            onClick={() => irModulo("empresa", "empresa")}
          >
            <span className="material-symbols-outlined">business</span>
            <span>Empresa</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "roles" ? "activa" : ""}`}
            onClick={() => irModulo("roles", "roles")}
          >
            <span className="material-symbols-outlined">group</span>
            <span>Roles y Empleados</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "localizacion" ? "activa" : ""}`}
            onClick={() => irModulo("localizacion", "localizacion")}
          >
            <span className="material-symbols-outlined">location_on</span>
            <span>Localización</span>
          </button>
        </nav>

        <div className="sgcl-sidebar-footer">
          <span className="material-symbols-outlined">storefront</span>
          <span>Potrero Guazú · Caazapá</span>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL (PANEL DERECHO) */}
      <div className="sgcl-content">
        {children ? (
          children
        ) : (
          <>
            {/* TOPBAR */}
            <header className="sgcl-topbar">
              <div>
                <h1 className="sgcl-page-title">Dashboard</h1>
                <p className="sgcl-page-subtitle">
                  Panel general de gestión · Ciclo Librería
                </p>
              </div>

              <div className="sgcl-topbar-actions">
                <button
                  type="button"
                  className="sgcl-btn-verde"
                  onClick={() => irModulo("informativa", "gestionInformativa")}
                >
                  <span className="material-symbols-outlined">analytics</span>
                  <span>Gestión Informativa</span>
                </button>
                <button
                  type="button"
                  className="sgcl-btn-verde"
                  onClick={() => irModulo("pedidosVentas", "pedidosVentas")}
                >
                  <span className="material-symbols-outlined">point_of_sale</span>
                  <span>Pedidos y Ventas</span>
                </button>
                <div className="sgcl-avatar" title="Administrador SGCL">
                  LC
                </div>
              </div>
            </header>

            {/* TARJETAS KPI CON VERDE SGCL */}
            <section className="sgcl-kpi-row">
              <article className="sgcl-kpi-card">
                <div className="sgcl-kpi-header">
                  <span>Ventas Vigentes</span>
                  <span className="sgcl-kpi-badge positivo">
                    {formatoGs(montoTotalVentas)} Gs.
                  </span>
                </div>
                <div className="sgcl-kpi-body">
                  <strong className="sgcl-kpi-num">{totalVentasCount}</strong>
                  <svg className="sgcl-sparkline" viewBox="0 0 90 32">
                    <polyline
                      fill="none"
                      stroke="#4e7a3e"
                      strokeWidth="2.5"
                      points="2,24 20,18 38,21 56,11 74,14 88,5"
                    />
                  </svg>
                </div>
              </article>

              <article className="sgcl-kpi-card">
                <div className="sgcl-kpi-header">
                  <span>Pedidos de Clientes</span>
                  <span className="sgcl-kpi-badge positivo">
                    {pedidosPendientesCount} pendientes
                  </span>
                </div>
                <div className="sgcl-kpi-body">
                  <strong className="sgcl-kpi-num">{pedidosCliente.length}</strong>
                  <svg className="sgcl-sparkline" viewBox="0 0 90 32">
                    <polyline
                      fill="none"
                      stroke="#30462a"
                      strokeWidth="2.5"
                      points="2,26 22,20 40,15 58,17 76,8 88,6"
                    />
                  </svg>
                </div>
              </article>

              <article className="sgcl-kpi-card">
                <div className="sgcl-kpi-header">
                  <span>Productos / Clientes</span>
                  <span className="sgcl-kpi-badge positivo">
                    {totalProductos} prod. · {compras.length} compras
                  </span>
                </div>
                <div className="sgcl-kpi-body">
                  <strong className="sgcl-kpi-num">{totalClientes}</strong>
                  <svg className="sgcl-sparkline" viewBox="0 0 90 32">
                    <polyline
                      fill="none"
                      stroke="#6b9b59"
                      strokeWidth="2.5"
                      points="2,22 18,24 36,16 54,12 72,13 88,7"
                    />
                  </svg>
                </div>
              </article>
            </section>

            {/* GRÁFICO CENTRAL DE ACTIVIDAD */}
            <section className="sgcl-panel">
              <div className="sgcl-panel-head">
                <div>
                  <h2>Actividad de Ventas</h2>
                  <span className="sgcl-panel-desc">
                    Total tramo: {formatoGs(actividadDashboard.totalMonto)} Gs. ·{" "}
                    {actividadDashboard.totalComprobantes} comprobante(s)
                  </span>
                </div>

                <select
                  className="sgcl-select-periodo"
                  value={periodo}
                  onChange={(e) => setPeriodo(e.target.value)}
                >
                  <option value="semanal">Actividad semanal (Lun–Sáb)</option>
                  <option value="mensual">Primer semestre (Ene–Jun)</option>
                </select>
              </div>

              <div className="sgcl-chart-box">
                {actividadDashboard.series.map((item) => (
                  <div className="sgcl-chart-col" key={item.etiqueta}>
                    <div className="sgcl-bars-group">
                      <div
                        className="sgcl-bar principal"
                        style={{ height: `${item.pctMonto}%` }}
                        title={`${item.etiqueta} · Monto: ${formatoGs(item.monto)} Gs. (${item.comprobantes} venta(s))`}
                      />
                      <div
                        className="sgcl-bar secundario"
                        style={{ height: `${item.pctComprobantes}%` }}
                        title={`${item.etiqueta} · Comprobantes: ${item.comprobantes}`}
                      />
                    </div>
                    <span className="sgcl-chart-label">{item.etiqueta}</span>
                  </div>
                ))}
              </div>

              <div className="sgcl-chart-legend">
                <span>
                  <i className="dot principal" /> Monto facturado (Gs.)
                </span>
                <span>
                  <i className="dot secundario" /> Comprobantes emitidos
                </span>
              </div>
            </section>

            {/* TABLA INFERIOR DE EQUIPO / RESUMEN */}
            <section className="sgcl-panel">
              <div className="sgcl-panel-head">
                <div>
                  <h2>Equipo y Operación</h2>
                  <span className="sgcl-panel-desc">
                    Estado de usuarios y áreas de la librería
                  </span>
                </div>
              </div>

              <div className="sgcl-table-wrap">
                <table className="sgcl-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Área / Rol</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filasResumen.map((fila, idx) => (
                      <tr key={idx}>
                        <td>
                          <div className="sgcl-user-cell">
                            <span className="sgcl-mini-avatar">{fila.iniciales}</span>
                            <span>{fila.nombre}</span>
                          </div>
                        </td>
                        <td>{fila.rol}</td>
                        <td>
                          <span
                            className={`sgcl-status-pill ${
                              fila.estado === "Activo" ? "activo" : "inactivo"
                            }`}
                          >
                            {fila.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default DashboardSGCL;