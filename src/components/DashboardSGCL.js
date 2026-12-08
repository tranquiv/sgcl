import { useState, useMemo, useEffect } from "react";
import "./DashboardSGCL.css";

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

function obtenerIniciales(nombreTexto, fallback = "SG") {
  const partes = String(nombreTexto || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (partes.length >= 2) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  }
  if (partes.length === 1 && partes[0].length >= 2) {
    return partes[0].slice(0, 2).toUpperCase();
  }
  return fallback;
}

function normalizarRol(rol) {
  const r = String(rol || "").trim().toLowerCase();
  if (r === "admin" || r === "dueno") return "admin";
  return "cajero";
}

function DashboardSGCL({
  onSeleccionarModulo,
  vistaActiva = "menu",
  clientes = [],
  productos = [],
  ventas = [],
  usuarios = [],
  usuarioActual = null,
  onCerrarSesion,
  children,
}) {
  const [seccionActiva, setSeccionActiva] = useState("dashboard");
  const [periodo, setPeriodo] = useState("semanal");
  const [ahora, setAhora] = useState(() => new Date());
  const [indiceUsuarioActivo, setIndiceUsuarioActivo] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setAhora(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const usuarioActivo = useMemo(() => {
    if (usuarioActual) return usuarioActual;
    if (Array.isArray(usuarios) && usuarios.length > 0) {
      return usuarios[indiceUsuarioActivo] || usuarios[0];
    }
    return {
      nombre: "Operador SGCL",
      rol: "admin",
    };
  }, [usuarioActual, usuarios, indiceUsuarioActivo]);

  const nombreUsuarioActivo = `${usuarioActivo?.nombre || "Usuario"} ${
    usuarioActivo?.apellido || ""
  }`.trim();
  const rolUsuarioActivo = normalizarRol(usuarioActivo?.rol);
  const esAdmin = rolUsuarioActivo === "admin";
  const inicialesUsuarioActivo = obtenerIniciales(nombreUsuarioActivo);

  const fechaFormateada = useMemo(
    () =>
      ahora.toLocaleDateString("es-PY", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [ahora]
  );

  const horaFormateada = useMemo(
    () =>
      ahora.toLocaleTimeString("es-PY", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    [ahora]
  );

  const seccionResaltada =
    vistaActiva === "menu"
      ? seccionActiva
      : vistaActiva === "pedidosVentas" ||
        vistaActiva === "ventasCaja" ||
        vistaActiva === "ventas"
      ? "ventasCaja"
      : vistaActiva === "clientesProveedores" || vistaActiva === "clientes"
      ? "clientes"
      : vistaActiva === "ajustes"
      ? "ajustes"
      : vistaActiva;

  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  const totalClientes = clientes.length;
  const totalProductos = productos.length;
  const stockTotalUnidades = useMemo(
    () => productos.reduce((acc, p) => acc + Number(p.stock || 0), 0),
    [productos]
  );

  const ventasVigentes = useMemo(
    () =>
      ventas.filter(
        (v) => String(v.estado || "COMPLETADA").toUpperCase() !== "ANULADA"
      ),
    [ventas]
  );

  const montoTotalVentas = useMemo(
    () =>
      ventasVigentes.reduce(
        (acc, v) => acc + Number(v.totalVenta ?? v.total ?? 0),
        0
      ),
    [ventasVigentes]
  );

  const totalVentasCount = ventasVigentes.length;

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
      const fecha = parsearFechaDashboard(v.fechaVenta ?? v.fecha_venta);
      const monto = Number(v.totalVenta ?? v.total ?? 0);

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
          ? Math.max(
              b.monto > 0 ? 12 : 0,
              Math.round((b.monto / maxMonto) * 100)
            )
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

  const filasUsuarios = useMemo(
    () =>
      usuarios.map((usr, idx) => {
        const nombreCompleto = `${usr.nombre || "Usuario"} ${
          usr.apellido || ""
        }`.trim();
        return {
          nombre: nombreCompleto,
          rol: normalizarRol(usr.rol),
          estado:
            usr.estado === "No" || usr.estado === "Inactivo"
              ? "Inactivo"
              : "Activo",
          iniciales: obtenerIniciales(nombreCompleto, `U${idx + 1}`),
        };
      }),
    [usuarios]
  );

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
            className={`sgcl-nav-item ${
              seccionResaltada === "dashboard" ? "activa" : ""
            }`}
            onClick={() => irModulo("dashboard", "menu")}
          >
            <span className="material-symbols-outlined">dashboard</span>
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${
              seccionResaltada === "ventasCaja" ? "activa" : ""
            }`}
            onClick={() => irModulo("ventasCaja", "ventasCaja")}
          >
            <span className="material-symbols-outlined">point_of_sale</span>
            <span>Ventas</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${
              seccionResaltada === "productos" ? "activa" : ""
            }`}
            onClick={() => irModulo("productos", "productos")}
          >
            <span className="material-symbols-outlined">inventory_2</span>
            <span>Productos</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${
              seccionResaltada === "inventario" ? "activa" : ""
            }`}
            onClick={() => irModulo("inventario", "inventario")}
          >
            <span className="material-symbols-outlined">inventory</span>
            <span>Inventario</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${
              seccionResaltada === "clientes" ? "activa" : ""
            }`}
            onClick={() => irModulo("clientes", "clientes")}
          >
            <span className="material-symbols-outlined">group</span>
            <span>Clientes</span>
          </button>

          {esAdmin && (
            <>
              <button
                type="button"
                className={`sgcl-nav-item ${
                  seccionResaltada === "reposicion" ? "activa" : ""
                }`}
                onClick={() => irModulo("reposicion", "reposicion")}
              >
                <span className="material-symbols-outlined">add_box</span>
                <span>Reposición</span>
              </button>

              <button
                type="button"
                className={`sgcl-nav-item ${
                  seccionResaltada === "ajustes" ? "activa" : ""
                }`}
                onClick={() => irModulo("ajustes", "ajustes")}
              >
                <span className="material-symbols-outlined">settings</span>
                <span>Ajustes</span>
              </button>

              <button
                type="button"
                className={`sgcl-nav-item ${
                  seccionResaltada === "usuarios" ? "activa" : ""
                }`}
                onClick={() => irModulo("usuarios", "usuarios")}
              >
                <span className="material-symbols-outlined">
                  manage_accounts
                </span>
                <span>Usuarios</span>
              </button>
            </>
          )}
        </nav>

        <div className="sgcl-sidebar-footer">
          <span className="material-symbols-outlined">storefront</span>
          <span>Potrero Guazú · Caazapá</span>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL (PANEL DERECHO) */}
      <div className="sgcl-content">
        {/* PANEL SUPERIOR FIJO CON FECHA, HORA Y USUARIO */}
        <div className="sgcl-fixed-header">
          <div className="sgcl-fixed-left">
            <span className="material-symbols-outlined">storefront</span>
            <span>SGCL · Librería</span>
          </div>

          <div className="sgcl-fixed-datetime">
            <span className="sgcl-fixed-fecha">{fechaFormateada}</span>
            <span className="sgcl-fixed-sep">•</span>
            <strong className="sgcl-fixed-hora">{horaFormateada}</strong>
          </div>

          <div className="sgcl-fixed-user">
            {Array.isArray(usuarios) &&
              usuarios.length > 1 &&
              !usuarioActual && (
                <select
                  aria-label="Cambiar usuario activo"
                  className="sgcl-user-switch"
                  value={indiceUsuarioActivo}
                  onChange={(e) => setIndiceUsuarioActivo(Number(e.target.value))}
                >
                  {usuarios.map((u, idx) => (
                    <option key={u.idUsuario ?? u.usuario ?? idx} value={idx}>
                      {u.nombre}
                    </option>
                  ))}
                </select>
              )}
            <div className="sgcl-user-meta">
              <strong className="sgcl-user-name">{nombreUsuarioActivo}</strong>
              <span className="sgcl-user-role">{rolUsuarioActivo}</span>
            </div>
            <span className="sgcl-user-avatar">{inicialesUsuarioActivo}</span>
            {typeof onCerrarSesion === "function" && (
              <button
                type="button"
                className="sgcl-btn-logout"
                onClick={onCerrarSesion}
                title="Cerrar sesión"
              >
                <span className="material-symbols-outlined">logout</span>
                <span>Salir</span>
              </button>
            )}
          </div>
        </div>

        {children ? (
          <div className="sgcl-module-body">{children}</div>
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
                  onClick={() => irModulo("ventasCaja", "ventasCaja")}
                >
                  <span className="material-symbols-outlined">
                    point_of_sale
                  </span>
                  <span>Ventas y Caja</span>
                </button>

                {esAdmin && (
                  <button
                    type="button"
                    className="sgcl-btn-verde"
                    onClick={() => irModulo("reposicion", "reposicion")}
                  >
                    <span className="material-symbols-outlined">add_box</span>
                    <span>Reposición</span>
                  </button>
                )}
              </div>
            </header>

            {/* TARJETAS KPI */}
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
                  <span>Stock Disponible</span>
                  <span className="sgcl-kpi-badge positivo">
                    {totalProductos} productos
                  </span>
                </div>
                <div className="sgcl-kpi-body">
                  <strong className="sgcl-kpi-num">
                    {formatoGs(stockTotalUnidades)}
                  </strong>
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
                  <span>Clientes Registrados</span>
                  <span className="sgcl-kpi-badge positivo">
                    Catálogo activo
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
                        title={`${item.etiqueta} · Monto: ${formatoGs(
                          item.monto
                        )} Gs. (${item.comprobantes} venta(s))`}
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

            {/* TABLA INFERIOR DE USUARIOS */}
            <section className="sgcl-panel">
              <div className="sgcl-panel-head">
                <div>
                  <h2>Usuarios de Acceso</h2>
                  <span className="sgcl-panel-desc">
                    Cuentas habilitadas en la librería
                  </span>
                </div>
              </div>

              <div className="sgcl-table-wrap">
                <table className="sgcl-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Rol</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filasUsuarios.length > 0 ? (
                      filasUsuarios.map((fila, idx) => (
                        <tr key={idx}>
                          <td>
                            <div className="sgcl-user-cell">
                              <span className="sgcl-mini-avatar">
                                {fila.iniciales}
                              </span>
                              <span>{fila.nombre}</span>
                            </div>
                          </td>
                          <td>{fila.rol}</td>
                          <td>
                            <span
                              className={`sgcl-status-pill ${
                                fila.estado === "Activo"
                                  ? "activo"
                                  : "inactivo"
                              }`}
                            >
                              {fila.estado}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3">No hay usuarios registrados.</td>
                      </tr>
                    )}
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