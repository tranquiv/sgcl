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
  const [tabOperativa, setTabOperativa] = useState("deudores"); // "deudores" | "ventas"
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
    return { nombre: "Operador SGCL", rol: "admin" };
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
      : vistaActiva === "cuentasCobrar" ||
        vistaActiva === "cuentas" ||
        vistaActiva === "deudas" ||
        vistaActiva === "cobranzas"
      ? "cuentasCobrar"
      : vistaActiva === "clientesProveedores" || vistaActiva === "clientes"
      ? "clientes"
      : vistaActiva === "ajustes"
      ? "ajustes"
      : vistaActiva;

  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  const ventasVigentes = useMemo(
    () =>
      ventas.filter(
        (v) => String(v.estado || "COMPLETADA").toUpperCase() !== "ANULADA"
      ),
    [ventas]
  );

  const metricas = useMemo(() => {
    let montoTotal = 0;
    let saldoPendienteTotal = 0;
    let cuentasPendientes = 0;
    let efectivoTotal = 0;
    let transferenciaTotal = 0;

    const porCliente = new Map();

    ventasVigentes.forEach((v) => {
      const total = Number(v.totalVenta ?? v.total ?? 0);
      const saldo = Number(v.saldoPendiente ?? v.saldo_pendiente ?? 0);
      const abonado = Math.max(0, total - saldo);
      const medio = String(v.formaPago || "EFECTIVO").toUpperCase();

      montoTotal += total;
      if (medio === "TRANSFERENCIA") {
        transferenciaTotal += abonado;
      } else {
        efectivoTotal += abonado;
      }

      if (saldo > 0) {
        saldoPendienteTotal += saldo;
        cuentasPendientes += 1;

        const keyCli = String(v.cliente || v.idCliente || "SIN-ID");
        const actual = porCliente.get(keyCli) || {
          codigo: keyCli,
          nombre: v.nombreCliente || keyCli,
          ventasPendientes: 0,
          saldo: 0,
        };
        actual.ventasPendientes += 1;
        actual.saldo += saldo;
        porCliente.set(keyCli, actual);
      }
    });

    const topDeudores = Array.from(porCliente.values())
      .sort((a, b) => b.saldo - a.saldo)
      .slice(0, 5);

    const cobradoReal = Math.max(0, montoTotal - saldoPendienteTotal);
    const ticketPromedio =
      ventasVigentes.length > 0 ? montoTotal / ventasVigentes.length : 0;

    return {
      montoTotal,
      cobradoReal,
      saldoPendienteTotal,
      cuentasPendientes,
      efectivoTotal,
      transferenciaTotal,
      ticketPromedio,
      topDeudores,
    };
  }, [ventasVigentes]);

  const stockResumen = useMemo(() => {
    let unidades = 0;
    const criticos = [];

    productos.forEach((p) => {
      const cant = Number(p.stock || 0);
      const min = Number(p.stockMinimo ?? p.stock_minimo ?? 5);
      unidades += cant;
      if (p.estado !== "No" && cant <= min) {
        criticos.push({
          codigo: p.codigo,
          nombre: p.nombre,
          stock: cant,
          minimo: min,
        });
      }
    });

    criticos.sort((a, b) => a.stock - b.stock);

    return {
      totalProductos: productos.length,
      unidades,
      criticos: criticos.slice(0, 5),
      totalCriticos: criticos.length,
    };
  }, [productos]);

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
            { key: 6, etiqueta: "Jul", monto: 0, comprobantes: 0 },
            { key: 7, etiqueta: "Ago", monto: 0, comprobantes: 0 },
            { key: 8, etiqueta: "Sep", monto: 0, comprobantes: 0 },
            { key: 9, etiqueta: "Oct", monto: 0, comprobantes: 0 },
            { key: 10, etiqueta: "Nov", monto: 0, comprobantes: 0 },
            { key: 11, etiqueta: "Dic", monto: 0, comprobantes: 0 },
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
        const idx = mes >= 0 && mes < base.length ? mes : 0;
        base[idx].monto += monto;
        base[idx].comprobantes += 1;
      }
    });

    const maxMonto = Math.max(...base.map((b) => b.monto), 0);
    const maxComp = Math.max(...base.map((b) => b.comprobantes), 0);

    return {
      series: base.map((b) => ({
        ...b,
        pctMonto:
          maxMonto > 0 ? Math.max(b.monto > 0 ? 10 : 0, (b.monto / maxMonto) * 100) : 0,
        pctComp:
          maxComp > 0
            ? Math.max(b.comprobantes > 0 ? 10 : 0, (b.comprobantes / maxComp) * 100)
            : 0,
      })),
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
          <div className="sgcl-brand-mark">SG</div>
          <div className="sgcl-brand-text">
            <span className="sgcl-brand-logo">SGCL</span>
            <span className="sgcl-brand-sub">Ciclo Librería</span>
          </div>
        </div>

        <nav className="sgcl-nav">
          <span className="sgcl-nav-group">Operación</span>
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
            className={`sgcl-nav-item ${seccionResaltada === "ventasCaja" ? "activa" : ""}`}
            onClick={() => irModulo("ventasCaja", "ventasCaja")}
          >
            <span className="material-symbols-outlined">point_of_sale</span>
            <span>Ventas y Caja</span>
          </button>

          <button
            type="button"
            className={`sgcl-nav-item ${seccionResaltada === "cuentasCobrar" ? "activa" : ""}`}
            onClick={() => irModulo("cuentasCobrar", "cuentasCobrar")}
          >
            <span className="material-symbols-outlined">account_balance_wallet</span>
            <span>Cuentas por Cobrar</span>
            {metricas.cuentasPendientes > 0 && (
              <span className="sgcl-nav-pill">{metricas.cuentasPendientes}</span>
            )}
          </button>

          <span className="sgcl-nav-group">Catálogo</span>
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
            onClick={() => irModulo("clientes", "clientes")}
          >
            <span className="material-symbols-outlined">group</span>
            <span>Clientes</span>
          </button>

          {esAdmin && (
            <>
              <span className="sgcl-nav-group">Administración</span>
              <button
                type="button"
                className={`sgcl-nav-item ${seccionResaltada === "reposicion" ? "activa" : ""}`}
                onClick={() => irModulo("reposicion", "reposicion")}
              >
                <span className="material-symbols-outlined">add_box</span>
                <span>Reposición</span>
              </button>

              <button
                type="button"
                className={`sgcl-nav-item ${seccionResaltada === "ajustes" ? "activa" : ""}`}
                onClick={() => irModulo("ajustes", "ajustes")}
              >
                <span className="material-symbols-outlined">settings</span>
                <span>Ajustes</span>
              </button>

              <button
                type="button"
                className={`sgcl-nav-item ${seccionResaltada === "usuarios" ? "activa" : ""}`}
                onClick={() => irModulo("usuarios", "usuarios")}
              >
                <span className="material-symbols-outlined">manage_accounts</span>
                <span>Usuarios</span>
              </button>
            </>
          )}
        </nav>

        <div className="sgcl-sidebar-footer">
          <span className="material-symbols-outlined">storefront</span>
          <div>
            <strong>Potrero Guazú</strong>
            <small>Caazapá · Paraguay</small>
          </div>
        </div>
      </aside>

      {/* PANEL DERECHO */}
      <div className="sgcl-content">
        <header className="sgcl-fixed-header">
          <div className="sgcl-fixed-left">
            <span className="sgcl-live-dot" />
            <span>SGCL · Gestión Comercial</span>
          </div>

          <div className="sgcl-fixed-datetime">
            <span className="sgcl-fixed-fecha">{fechaFormateada}</span>
            <span className="sgcl-fixed-sep">·</span>
            <strong className="sgcl-fixed-hora">{horaFormateada}</strong>
          </div>

          <div className="sgcl-fixed-user">
            {Array.isArray(usuarios) && usuarios.length > 1 && !usuarioActual && (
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
        </header>

        {children ? (
          <div className="sgcl-module-body">{children}</div>
        ) : (
          <main className="sgcl-main-canvas">
            {/* CABECERA DE MÓDULO */}
            <div className="sgcl-topbar">
              <div>
                <h1 className="sgcl-page-title">Resumen Ejecutivo</h1>
                <p className="sgcl-page-subtitle">
                  Ventas, cobranzas, inventario y cartera de clientes en tiempo real
                </p>
              </div>

              <div className="sgcl-topbar-actions">
                <button
                  type="button"
                  className="sgcl-btn-primario"
                  onClick={() => irModulo("ventasCaja", "ventasCaja")}
                >
                  <span className="material-symbols-outlined">point_of_sale</span>
                  <span>Nueva Venta</span>
                </button>

                <button
                  type="button"
                  className="sgcl-btn-secundario"
                  onClick={() => irModulo("cuentasCobrar", "cuentasCobrar")}
                >
                  <span className="material-symbols-outlined">payments</span>
                  <span>Cobrar Deudas</span>
                </button>

                {esAdmin && (
                  <button
                    type="button"
                    className="sgcl-btn-secundario"
                    onClick={() => irModulo("reposicion", "reposicion")}
                  >
                    <span className="material-symbols-outlined">add_box</span>
                    <span>Reponer Stock</span>
                  </button>
                )}
              </div>
            </div>

            {/* KPIs PRINCIPALES */}
            <section className="sgcl-kpi-grid">
              <article className="sgcl-kpi-card accent-verde">
                <div className="sgcl-kpi-top">
                  <span>Facturación Vigente</span>
                  <span className="material-symbols-outlined">trending_up</span>
                </div>
                <strong className="sgcl-kpi-value">
                  {formatoGs(metricas.montoTotal)} <small>Gs.</small>
                </strong>
                <div className="sgcl-kpi-foot">
                  <span>{ventasVigentes.length} comprobantes</span>
                  <span>Prom: {formatoGs(metricas.ticketPromedio)} Gs.</span>
                </div>
              </article>

              <article className="sgcl-kpi-card accent-alerta">
                <div className="sgcl-kpi-top">
                  <span>Cuentas por Cobrar</span>
                  <span className="material-symbols-outlined">schedule</span>
                </div>
                <strong className="sgcl-kpi-value">
                  {formatoGs(metricas.saldoPendienteTotal)} <small>Gs.</small>
                </strong>
                <div className="sgcl-kpi-foot">
                  <span>{metricas.cuentasPendientes} venta(s) pendiente(s)</span>
                  <button
                    type="button"
                    className="sgcl-link-btn"
                    onClick={() => irModulo("cuentasCobrar", "cuentasCobrar")}
                  >
                    Ver cartera
                  </button>
                </div>
              </article>

              <article className="sgcl-kpi-card accent-bosque">
                <div className="sgcl-kpi-top">
                  <span>Cobrado Estimado</span>
                  <span className="material-symbols-outlined">account_balance</span>
                </div>
                <strong className="sgcl-kpi-value">
                  {formatoGs(metricas.cobradoReal)} <small>Gs.</small>
                </strong>
                <div className="sgcl-kpi-foot">
                  <span>Efec: {formatoGs(metricas.efectivoTotal)}</span>
                  <span>Transf: {formatoGs(metricas.transferenciaTotal)}</span>
                </div>
              </article>

              <article className="sgcl-kpi-card accent-neutro">
                <div className="sgcl-kpi-top">
                  <span>Inventario y Clientes</span>
                  <span className="material-symbols-outlined">inventory_2</span>
                </div>
                <strong className="sgcl-kpi-value">
                  {formatoGs(stockResumen.unidades)} <small>uds.</small>
                </strong>
                <div className="sgcl-kpi-foot">
                  <span>{stockResumen.totalProductos} ítems</span>
                  <span>{clientes.length} clientes</span>
                </div>
              </article>
            </section>

            {/* GRÁFICO + ALERTAS DE STOCK */}
            <section className="sgcl-grid-2-1">
              <div className="sgcl-panel">
                <div className="sgcl-panel-head">
                  <div>
                    <h2>Actividad de Ventas</h2>
                    <span className="sgcl-panel-desc">
                      {formatoGs(actividadDashboard.totalMonto)} Gs. ·{" "}
                      {actividadDashboard.totalComprobantes} comprobante(s)
                    </span>
                  </div>

                  <div className="sgcl-segmented">
                    <button
                      type="button"
                      className={periodo === "semanal" ? "activo" : ""}
                      onClick={() => setPeriodo("semanal")}
                    >
                      Semanal
                    </button>
                    <button
                      type="button"
                      className={periodo === "mensual" ? "activo" : ""}
                      onClick={() => setPeriodo("mensual")}
                    >
                      Anual
                    </button>
                  </div>
                </div>

                <div className="sgcl-chart-wrap">
                  <div className="sgcl-chart-gridlines" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="sgcl-chart-box">
                    {actividadDashboard.series.map((item) => (
                      <div className="sgcl-chart-col" key={item.etiqueta}>
                        <div className="sgcl-bars-group">
                          <div
                            className="sgcl-bar principal"
                            style={{ height: `${item.pctMonto}%` }}
                            title={`${item.etiqueta}: ${formatoGs(item.monto)} Gs.`}
                          />
                          <div
                            className="sgcl-bar secundario"
                            style={{ height: `${item.pctComp}%` }}
                            title={`${item.etiqueta}: ${item.comprobantes} venta(s)`}
                          />
                        </div>
                        <span className="sgcl-chart-label">{item.etiqueta}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="sgcl-chart-legend">
                  <span>
                    <i className="dot principal" /> Monto facturado (Gs.)
                  </span>
                  <span>
                    <i className="dot secundario" /> Comprobantes emitidos
                  </span>
                </div>
              </div>

              <div className="sgcl-panel">
                <div className="sgcl-panel-head">
                  <div>
                    <h2>Reposición Urgente</h2>
                    <span className="sgcl-panel-desc">
                      {stockResumen.totalCriticos} producto(s) en o bajo mínimo
                    </span>
                  </div>
                </div>

                {stockResumen.criticos.length === 0 ? (
                  <div className="sgcl-empty-state">
                    <span className="material-symbols-outlined">verified</span>
                    <p>Todo el catálogo tiene stock saludable.</p>
                  </div>
                ) : (
                  <ul className="sgcl-alert-list">
                    {stockResumen.criticos.map((item) => (
                      <li key={item.codigo} className="sgcl-alert-item">
                        <div>
                          <strong>{item.nombre}</strong>
                          <small>{item.codigo} · Mín: {item.minimo}</small>
                        </div>
                        <span className="sgcl-stock-tag">{item.stock} uds.</span>
                      </li>
                    ))}
                  </ul>
                )}

                {esAdmin && (
                  <button
                    type="button"
                    className="sgcl-panel-footer-btn"
                    onClick={() => irModulo("reposicion", "reposicion")}
                  >
                    Ir a Reposición de Stock
                  </button>
                )}
              </div>
            </section>

            {/* CARTERA / ÚLTIMAS VENTAS + USUARIOS */}
            <section className="sgcl-grid-12">
              <div className="sgcl-panel span-7">
                <div className="sgcl-panel-head">
                  <div>
                    <h2>Control Operativo</h2>
                    <span className="sgcl-panel-desc">
                      Seguimiento rápido de deudores y movimientos
                    </span>
                  </div>

                  <div className="sgcl-segmented">
                    <button
                      type="button"
                      className={tabOperativa === "deudores" ? "activo" : ""}
                      onClick={() => setTabOperativa("deudores")}
                    >
                      Mayores Deudores
                    </button>
                    <button
                      type="button"
                      className={tabOperativa === "ventas" ? "activo" : ""}
                      onClick={() => setTabOperativa("ventas")}
                    >
                      Últimas Ventas
                    </button>
                  </div>
                </div>

                <div className="sgcl-table-wrap">
                  {tabOperativa === "deudores" ? (
                    <table className="sgcl-table">
                      <thead>
                        <tr>
                          <th>Cliente</th>
                          <th>Pendientes</th>
                          <th className="num">Saldo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {metricas.topDeudores.length > 0 ? (
                          metricas.topDeudores.map((d) => (
                            <tr key={d.codigo}>
                              <td>
                                <strong>{d.nombre}</strong>
                                <small className="sgcl-subcell">{d.codigo}</small>
                              </td>
                              <td>{d.ventasPendientes}</td>
                              <td className="num deuda">{formatoGs(d.saldo)} Gs.</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="3">No hay cuentas pendientes de cobro.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  ) : (
                    <table className="sgcl-table">
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Cliente</th>
                          <th>Condición</th>
                          <th className="num">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ventasVigentes.slice(0, 5).length > 0 ? (
                          ventasVigentes.slice(0, 5).map((v, idx) => (
                            <tr key={v.codigo || idx}>
                              <td>{v.codigo}</td>
                              <td>{v.nombreCliente || v.cliente}</td>
                              <td>
                                <span
                                  className={`sgcl-cond-pill ${
                                    String(v.condicionVenta || "").toUpperCase() ===
                                    "CREDITO"
                                      ? "credito"
                                      : "contado"
                                  }`}
                                >
                                  {String(v.condicionVenta || "CONTADO").toUpperCase() ===
                                  "CREDITO"
                                    ? "Deuda"
                                    : "Contado"}
                                </span>
                              </td>
                              <td className="num">
                                {formatoGs(v.totalVenta ?? v.total)} Gs.
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4">Sin ventas registradas todavía.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              <div className="sgcl-panel span-5">
                <div className="sgcl-panel-head">
                  <div>
                    <h2>Equipo Activo</h2>
                    <span className="sgcl-panel-desc">
                      Operadores habilitados en caja
                    </span>
                  </div>
                </div>

                <div className="sgcl-table-wrap">
                  <table className="sgcl-table">
                    <thead>
                      <tr>
                        <th>Usuario</th>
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
                                  fila.estado === "Activo" ? "activo" : "inactivo"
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
              </div>
            </section>
          </main>
        )}
      </div>
    </div>
  );
}

export default DashboardSGCL;