import { useState, useMemo, useCallback } from "react";
import "./GestionInformativa.css";

function obtenerHoyLocalISO() {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, "0");
  const d = String(ahora.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Parsea fechas en formatos habituales del SGCL ("DD/MM/YYYY HH:mm:ss",
 * "DD/MM/YYYY" o ISO "YYYY-MM-DD") para agrupar estadísticas reales.
 */
function parsearFechaVenta(fechaStr) {
  if (!fechaStr || typeof fechaStr !== "string") return null;
  const limpia = fechaStr.trim();

  // Formato DD/MM/YYYY o DD/MM/YYYY HH:mm:ss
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
 * Convierte una fecha ("DD/MM/YYYY HH:mm:ss", "DD/MM/YYYY" o "YYYY-MM-DD...")
 * a formato ISO "YYYY-MM-DD" en hora local para comparar rangos sin desfase UTC.
 */
function extraerFechaISO(fechaStr) {
  if (!fechaStr) return null;
  const limpia = String(fechaStr).trim();

  const matchIso = limpia.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    return `${matchIso[1]}-${matchIso[2]}-${matchIso[3]}`;
  }

  const matchLatam = limpia.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (matchLatam) {
    const dia = String(Number(matchLatam[1])).padStart(2, "0");
    const mes = String(Number(matchLatam[2])).padStart(2, "0");
    const anio = matchLatam[3];
    return `${anio}-${mes}-${dia}`;
  }

  const parsed = parsearFechaVenta(limpia);
  if (!parsed) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Módulo de Gestión Informativa del SGCL (Librería Ciclo).
 * Integra:
 *  - Consulta de datos y vista estructurada con filtros múltiples y rango de fechas.
 *  - Estadísticas visuales detalladas calculadas desde datos reales.
 *  - Generación e impresión de informe gerencial consolidado.
 */
function GestionInformativa({
  ventas = [],
  productos = [],
  clientes = [],
  compras = [],
  pedidosCliente = [],
  empleados = [],
  empresas = [],
  onVolver,
}) {
  const hoyISO = useMemo(() => obtenerHoyLocalISO(), []);

  // Estados de consulta y filtros
  const [fuenteConsulta, setFuenteConsulta] = useState("ventas");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [filtroCliente, setFiltroCliente] = useState("TODOS");
  const [filtroEmpleado, setFiltroEmpleado] = useState("TODOS");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [erroresFecha, setErroresFecha] = useState({});
  const [periodoEstadistico, setPeriodoEstadistico] = useState("semanal");

  // Fecha y hora de emisión del informe en formato paraguayo
  const fechaEmision = useMemo(
    () => new Date().toLocaleDateString("es-PY"),
    []
  );
  const horaEmision = useMemo(
    () =>
      new Date().toLocaleTimeString("es-PY", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    []
  );

  // Nombre de la empresa principal si está cargada desde MySQL
  const nombreEmpresa = useMemo(() => {
    if (Array.isArray(empresas) && empresas.length > 0) {
      return empresas[0].nombre || "SGCL - Librería Ciclo";
    }
    return "SGCL - Librería Ciclo";
  }, [empresas]);

  // Formato numérico en Guaraníes (es-PY)
  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  // Validación estricta de rango de fechas (sin fechas futuras ni rango invertido)
  const validarRangoFechas = useCallback((desdeVal, hastaVal) => {
    const hoyActual = obtenerHoyLocalISO();
    const errs = {};

    if (desdeVal && desdeVal > hoyActual) {
      errs.fechaDesde = `No se permiten fechas futuras (máximo hoy: ${hoyActual}).`;
    }

    if (hastaVal && hastaVal > hoyActual) {
      errs.fechaHasta = `No se permiten fechas futuras (máximo hoy: ${hoyActual}).`;
    }

    if (desdeVal && hastaVal && desdeVal > hastaVal) {
      errs.fechaHasta =
        "La fecha 'Hasta' no puede ser anterior a la fecha 'Desde'.";
    }

    setErroresFecha(errs);
    return Object.keys(errs).length === 0;
  }, []);

  const rangoValido = Object.keys(erroresFecha).length === 0;

  // =========================================================
  // INDICADORES GLOBALES (KPIs) DE GESTIÓN INFORMATIVA
  // =========================================================
  const kpis = useMemo(() => {
    const ventasCompletadas = ventas.filter(
      (v) => String(v.estado || "COMPLETADA").toUpperCase() !== "ANULADA"
    );
    const montoVentas = ventasCompletadas.reduce(
      (acc, v) => acc + Number(v.totalVenta || 0),
      0
    );

    const montoCompras = compras.reduce(
      (acc, c) => acc + Number(c.totalCompra ?? c.total ?? 0),
      0
    );

    const stockCritico = productos.filter(
      (p) => Number(p.stock ?? 0) <= 5
    ).length;

    const clientesActivos = clientes.filter(
      (c) => (c.estado || "Sí") === "Sí"
    ).length;

    const empleadosActivos = empleados.filter(
      (e) => (e.estado || "Sí") === "Sí"
    ).length;

    const pedidosPendientes = pedidosCliente.filter((p) => {
      const est = String(p.estado || "REGISTRADO").toUpperCase();
      return est === "REGISTRADO" || est === "PARCIAL";
    }).length;

    return {
      totalVentasCount: ventas.length,
      ventasCompletadasCount: ventasCompletadas.length,
      montoVentas,
      totalProductosCount: productos.length,
      stockCritico,
      totalClientesCount: clientes.length,
      clientesActivos,
      totalComprasCount: compras.length,
      montoCompras,
      totalPedidosClienteCount: pedidosCliente.length,
      pedidosPendientes,
      empleadosActivos,
    };
  }, [ventas, productos, clientes, compras, pedidosCliente, empleados]);

  // =========================================================
  // CONSULTA DE DATOS FILTRADA SEGÚN LA FUENTE SELECCIONADA
  // =========================================================
  const datosConsultados = useMemo(() => {
    if (!rangoValido) return [];

    const q = busqueda.trim().toLowerCase();
    const pasaRangoFecha = (fechaRaw) => {
      if (!fechaDesde && !fechaHasta) return true;
      const iso = extraerFechaISO(fechaRaw);
      if (!iso) return false;
      if (fechaDesde && iso < fechaDesde) return false;
      if (fechaHasta && iso > fechaHasta) return false;
      return true;
    };

    const pasaCliente = (codCli) => {
      if (filtroCliente === "TODOS") return true;
      return String(codCli || "").trim() === String(filtroCliente).trim();
    };

    const pasaEmpleado = (codEmp) => {
      if (filtroEmpleado === "TODOS") return true;
      return String(codEmp || "").trim() === String(filtroEmpleado).trim();
    };

    if (fuenteConsulta === "pedidosCliente") {
      return pedidosCliente
        .filter((pc) => {
          const est = String(pc.estado || "REGISTRADO").toUpperCase();
          if (filtroEstado !== "TODOS" && est !== filtroEstado) return false;
          if (!pasaCliente(pc.cliente)) return false;
          if (!pasaEmpleado(pc.empleado)) return false;
          if (!pasaRangoFecha(pc.fechaPedidoISO || pc.fechaPedido)) return false;
          if (!q) return true;

          const resumenItems = Array.isArray(pc.detalles)
            ? pc.detalles
                .map((d) => `${d.cantidad}x ${d.nombreProducto || d.producto}`)
                .join(", ")
            : "";

          const texto = `${pc.codigo || ""} ${pc.nombreCliente || ""} ${
            pc.cliente || ""
          } ${pc.nombreEmpleado || ""} ${pc.empleado || ""} ${
            pc.observacion || ""
          } ${resumenItems}`.toLowerCase();
          return texto.includes(q);
        })
        .map((pc, idx) => {
          const totalEst =
            pc.totalPedido ??
            (Array.isArray(pc.detalles)
              ? pc.detalles.reduce((acc, d) => acc + Number(d.subtotal || 0), 0)
              : 0);

          const itemsTexto =
            Array.isArray(pc.detalles) && pc.detalles.length > 0
              ? pc.detalles
                  .map((d) => `${d.cantidad}x ${d.nombreProducto || d.producto}`)
                  .join(", ")
              : "-";

          return {
            id: pc.codigo || idx,
            col1: pc.codigo || "-",
            col2: pc.fechaPedido || "-",
            col3: pc.nombreCliente || pc.cliente || "-",
            col4: pc.nombreEmpleado || pc.empleado || "-",
            col5: itemsTexto,
            monto: Number(totalEst || 0),
            estado: String(pc.estado || "REGISTRADO").toUpperCase(),
          };
        });
    }

    if (fuenteConsulta === "ventas") {
      return ventas
        .filter((v) => {
          const est = String(v.estado || "COMPLETADA").toUpperCase();
          if (filtroEstado !== "TODOS" && est !== filtroEstado) return false;
          if (!pasaCliente(v.cliente)) return false;
          if (!pasaEmpleado(v.empleado)) return false;
          if (!pasaRangoFecha(v.fechaVenta)) return false;
          if (!q) return true;
          const texto = `${v.codigo || ""} ${v.nombreCliente || ""} ${
            v.cliente || ""
          } ${v.numeroComprobante || ""} ${v.formaPago || ""}`.toLowerCase();
          return texto.includes(q);
        })
        .map((v, idx) => ({
          id: v.codigo || idx,
          col1: v.codigo || "-",
          col2: v.fechaVenta || "-",
          col3: v.nombreCliente || v.cliente || "-",
          col4: `${v.tipoComprobante || "TICKET"} ${
            v.numeroComprobante || ""
          }`.trim(),
          col5: v.formaPago || "EFECTIVO",
          monto: Number(v.totalVenta || 0),
          estado: String(v.estado || "COMPLETADA").toUpperCase(),
        }));
    }

    if (fuenteConsulta === "productos") {
      return productos
        .filter((p) => {
          const stockNum = Number(p.stock ?? 0);
          const est = p.estado || "Sí";
          if (filtroEstado === "ACTIVO" && est !== "Sí") return false;
          if (filtroEstado === "INACTIVO" && est === "Sí") return false;
          if (filtroEstado === "BAJO_STOCK" && stockNum > 5) return false;
          if (!q) return true;
          const texto = `${p.codigo || ""} ${p.nombre || ""} ${
            p.categoria || ""
          } ${p.proveedor || ""}`.toLowerCase();
          return texto.includes(q);
        })
        .map((p, idx) => ({
          id: p.codigo || idx,
          col1: p.codigo || "-",
          col2: p.nombre || "-",
          col3: p.categoria || "General",
          col4: `Stock: ${Number(p.stock ?? 0)}`,
          col5: p.proveedor || "-",
          monto: Number(p.precio ?? p.precioVenta ?? 0),
          estado: (p.estado || "Sí") === "Sí" ? "ACTIVO" : "INACTIVO",
        }));
    }

    if (fuenteConsulta === "clientes") {
      return clientes
        .filter((c) => {
          const est = c.estado || "Sí";
          if (filtroEstado === "ACTIVO" && est !== "Sí") return false;
          if (filtroEstado === "INACTIVO" && est === "Sí") return false;
          if (!pasaCliente(c.codigo)) return false;
          if (!q) return true;
          const texto = `${c.codigo || ""} ${c.nombre || ""} ${
            c.apellido || ""
          } ${c.telefono || ""} ${c.direccion || ""}`.toLowerCase();
          return texto.includes(q);
        })
        .map((c, idx) => ({
          id: c.codigo || idx,
          col1: c.codigo || "-",
          col2: `${c.nombre || ""} ${c.apellido || ""}`.trim() || "-",
          col3: c.telefono || "-",
          col4: c.correo || "-",
          col5: c.direccion || "-",
          monto: 0,
          estado: (c.estado || "Sí") === "Sí" ? "ACTIVO" : "INACTIVO",
        }));
    }

    // fuenteConsulta === "compras"
    return compras
      .filter((cp) => {
        const est = String(cp.estado || "REGISTRADA").toUpperCase();
        if (filtroEstado !== "TODOS" && est !== filtroEstado) return false;
        if (!pasaEmpleado(cp.empleado)) return false;
        if (!pasaRangoFecha(cp.fechaCompra || cp.fecha)) return false;
        if (!q) return true;
        const texto = `${cp.codigo || ""} ${cp.nombreProveedor || ""} ${
          cp.proveedor || ""
        } ${cp.numeroComprobante || ""}`.toLowerCase();
        return texto.includes(q);
      })
      .map((cp, idx) => ({
        id: cp.codigo || idx,
        col1: cp.codigo || "-",
        col2: cp.fechaCompra || cp.fecha || "-",
        col3: cp.nombreProveedor || cp.proveedor || "-",
        col4: cp.numeroComprobante || "Comprobante",
        col5: cp.condicion || "CONTADO",
        monto: Number(cp.totalCompra ?? cp.total ?? 0),
        estado: String(cp.estado || "REGISTRADA").toUpperCase(),
      }));
  }, [
    rangoValido,
    fuenteConsulta,
    busqueda,
    filtroEstado,
    filtroCliente,
    filtroEmpleado,
    fechaDesde,
    fechaHasta,
    pedidosCliente,
    ventas,
    productos,
    clientes,
    compras,
  ]);

  const totalConsulta = useMemo(
    () => datosConsultados.reduce((acc, item) => acc + Number(item.monto || 0), 0),
    [datosConsultados]
  );

  // =========================================================
  // ESTADÍSTICAS REALES DE ACTIVIDAD COMERCIAL
  // =========================================================
  const estadisticaComercial = useMemo(() => {
    const ventasVigentes = ventas.filter(
      (v) => String(v.estado || "COMPLETADA").toUpperCase() !== "ANULADA"
    );

    const buckets =
      periodoEstadistico === "semanal"
        ? [
            { key: 1, etiqueta: "Lun", monto: 0, cantidad: 0 },
            { key: 2, etiqueta: "Mar", monto: 0, cantidad: 0 },
            { key: 3, etiqueta: "Mié", monto: 0, cantidad: 0 },
            { key: 4, etiqueta: "Jue", monto: 0, cantidad: 0 },
            { key: 5, etiqueta: "Vie", monto: 0, cantidad: 0 },
            { key: 6, etiqueta: "Sáb", monto: 0, cantidad: 0 },
          ]
        : [
            { key: 0, etiqueta: "Ene", monto: 0, cantidad: 0 },
            { key: 1, etiqueta: "Feb", monto: 0, cantidad: 0 },
            { key: 2, etiqueta: "Mar", monto: 0, cantidad: 0 },
            { key: 3, etiqueta: "Abr", monto: 0, cantidad: 0 },
            { key: 4, etiqueta: "May", monto: 0, cantidad: 0 },
            { key: 5, etiqueta: "Jun", monto: 0, cantidad: 0 },
          ];

    ventasVigentes.forEach((v) => {
      const fecha = parsearFechaVenta(v.fechaVenta);
      const monto = Number(v.totalVenta || 0);

      if (periodoEstadistico === "semanal") {
        const diaIdx = fecha ? fecha.getDay() : 0;
        const targetIndex =
          diaIdx >= 1 && diaIdx <= 6 ? diaIdx - 1 : buckets.length - 1;
        buckets[targetIndex].monto += monto;
        buckets[targetIndex].cantidad += 1;
      } else {
        const mes = fecha ? fecha.getMonth() : 0;
        const targetIndex = mes < buckets.length ? mes : buckets.length - 1;
        buckets[targetIndex].monto += monto;
        buckets[targetIndex].cantidad += 1;
      }
    });

    const maxMonto = Math.max(...buckets.map((b) => b.monto), 0);
    const maxCantidad = Math.max(...buckets.map((b) => b.cantidad), 0);
    const totalMontoPeriodo = buckets.reduce((acc, b) => acc + b.monto, 0);
    const totalCantidadPeriodo = buckets.reduce((acc, b) => acc + b.cantidad, 0);

    const series = buckets.map((b) => ({
      ...b,
      pctMonto:
        maxMonto > 0
          ? Math.max(b.monto > 0 ? 10 : 0, Math.round((b.monto / maxMonto) * 100))
          : 0,
      pctCantidad:
        maxCantidad > 0
          ? Math.max(
              b.cantidad > 0 ? 10 : 0,
              Math.round((b.cantidad / maxCantidad) * 100)
            )
          : 0,
    }));

    return {
      series,
      maxMonto,
      totalMontoPeriodo,
      totalCantidadPeriodo,
      tieneDatos: totalCantidadPeriodo > 0,
    };
  }, [ventas, periodoEstadistico]);

  const distribucionPagos = useMemo(() => {
    const efectivo = ventas.filter(
      (v) => String(v.formaPago || "EFECTIVO").toUpperCase() === "EFECTIVO"
    ).length;
    const transferencia = ventas.filter(
      (v) => String(v.formaPago || "").toUpperCase() === "TRANSFERENCIA"
    ).length;
    const total = efectivo + transferencia;

    if (total === 0) {
      return { efectivoPct: 70, transferenciaPct: 30, efectivo, transferencia };
    }
    const efectivoPct = Math.round((efectivo / total) * 100);
    return {
      efectivoPct,
      transferenciaPct: 100 - efectivoPct,
      efectivo,
      transferencia,
    };
  }, [ventas]);

  // Encabezados dinámicos según el origen consultado
  const columnasTabla = useMemo(() => {
    if (fuenteConsulta === "pedidosCliente") {
      return [
        "Código",
        "Fecha Pedido",
        "Cliente",
        "Empleado",
        "Productos Solicitados",
        "Total Est. (Gs.)",
        "Estado",
      ];
    }
    if (fuenteConsulta === "ventas") {
      return [
        "Código",
        "Fecha",
        "Cliente",
        "Comprobante",
        "Pago",
        "Total (Gs.)",
        "Estado",
      ];
    }
    if (fuenteConsulta === "productos") {
      return [
        "Código",
        "Producto",
        "Categoría",
        "Existencia",
        "Proveedor",
        "Precio (Gs.)",
        "Estado",
      ];
    }
    if (fuenteConsulta === "clientes") {
      return [
        "CI / RUC",
        "Nombre y Apellido",
        "Teléfono",
        "Correo",
        "Dirección",
        "Ref.",
        "Estado",
      ];
    }
    return [
      "Código",
      "Fecha",
      "Proveedor",
      "Comprobante",
      "Condición",
      "Total (Gs.)",
      "Estado",
    ];
  }, [fuenteConsulta]);

  const opcionesEstado = useMemo(() => {
    if (fuenteConsulta === "pedidosCliente") {
      return [
        { value: "TODOS", label: "Todos los estados" },
        { value: "REGISTRADO", label: "Registrados" },
        { value: "PARCIAL", label: "Parciales" },
        { value: "ATENDIDO", label: "Atendidos" },
        { value: "CANCELADO", label: "Cancelados" },
      ];
    }
    if (fuenteConsulta === "ventas") {
      return [
        { value: "TODOS", label: "Todos los estados" },
        { value: "COMPLETADA", label: "Completadas" },
        { value: "ANULADA", label: "Anuladas" },
      ];
    }
    if (fuenteConsulta === "productos") {
      return [
        { value: "TODOS", label: "Todos los productos" },
        { value: "ACTIVO", label: "Activos" },
        { value: "BAJO_STOCK", label: "Stock bajo (≤ 5)" },
        { value: "INACTIVO", label: "Inactivos" },
      ];
    }
    if (fuenteConsulta === "clientes") {
      return [
        { value: "TODOS", label: "Todos los clientes" },
        { value: "ACTIVO", label: "Activos" },
        { value: "INACTIVO", label: "Inactivos" },
      ];
    }
    return [
      { value: "TODOS", label: "Todas las compras" },
      { value: "REGISTRADA", label: "Registradas" },
      { value: "ANULADA", label: "Anuladas" },
    ];
  }, [fuenteConsulta]);

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("TODOS");
    setFiltroCliente("TODOS");
    setFiltroEmpleado("TODOS");
    setFechaDesde("");
    setFechaHasta("");
    setErroresFecha({});
  };

  const imprimirInforme = () => {
    window.print();
  };

  const etiquetaRango = useMemo(() => {
    if (fechaDesde && fechaHasta) return `${fechaDesde} al ${fechaHasta}`;
    if (fechaDesde) return `Desde ${fechaDesde} hasta hoy (${hoyISO})`;
    if (fechaHasta) return `Hasta ${fechaHasta}`;
    return "Sin límite de fechas";
  }, [fechaDesde, fechaHasta, hoyISO]);

  return (
    <div className="gi-container">
      {/* CABECERA DEL MÓDULO */}
      <div className="gi-header">
        <div>
          <span className="gi-badge">GESTIÓN INFORMATIVA</span>
          <h2>Consulta de Datos, Estadísticas e Informes</h2>
          <p>
            {nombreEmpresa} · Potrero Guazú, Caazapá · Emitido el {fechaEmision} a las{" "}
            {horaEmision}
          </p>
        </div>

        <div className="gi-header-actions no-print">
          <button type="button" className="gi-btn-primario" onClick={imprimirInforme}>
            <span className="material-symbols-outlined">print</span>
            <span>Imprimir Informe</span>
          </button>
          {typeof onVolver === "function" && (
            <button type="button" className="gi-btn-secundario" onClick={onVolver}>
              <span className="material-symbols-outlined">arrow_back</span>
              <span>Dashboard</span>
            </button>
          )}
        </div>
      </div>

      {/* TARJETAS RESUMEN (KPIs) */}
      <section className="gi-kpi-grid">
        <article className="gi-kpi-card">
          <span className="gi-kpi-label">Ingresos por Ventas (Completadas)</span>
          <strong className="gi-kpi-valor">{formatoGs(kpis.montoVentas)} Gs.</strong>
          <small className="gi-kpi-meta">
            {kpis.ventasCompletadasCount} de {kpis.totalVentasCount} ventas vigentes
          </small>
        </article>

        <article className="gi-kpi-card">
          <span className="gi-kpi-label">Pedidos de Clientes</span>
          <strong className="gi-kpi-valor">
            {kpis.totalPedidosClienteCount} pedidos
          </strong>
          <small className="gi-kpi-meta">
            {kpis.pedidosPendientes} pendientes o parciales
          </small>
        </article>

        <article className="gi-kpi-card">
          <span className="gi-kpi-label">Catálogo e Inventario</span>
          <strong className="gi-kpi-valor">{kpis.totalProductosCount} productos</strong>
          <small className="gi-kpi-meta">
            {kpis.stockCritico} con stock bajo o crítico (≤ 5)
          </small>
        </article>

        <article className="gi-kpi-card">
          <span className="gi-kpi-label">Compras a Proveedores</span>
          <strong className="gi-kpi-valor">{formatoGs(kpis.montoCompras)} Gs.</strong>
          <small className="gi-kpi-meta">
            {kpis.totalComprasCount} compras · {kpis.clientesActivos} clientes activos
          </small>
        </article>
      </section>

      {/* BLOQUE DE CONSULTA DE DATOS Y VISTA ESTRUCTURADA */}
      <section className="gi-panel">
        <div className="gi-panel-head">
          <div>
            <h3>
              {fuenteConsulta === "pedidosCliente"
                ? "Informe de Pedidos de Clientes por Rango de Fecha"
                : "Consulta de Datos"}
            </h3>
            <p>
              Rango: <strong>{etiquetaRango}</strong> · Máximo permitido:{" "}
              <strong>{hoyISO}</strong>
            </p>
          </div>
          <span className="gi-contador-pill">
            {datosConsultados.length} registro(s) encontrado(s)
          </span>
        </div>

        <div className="gi-filtros-grid no-print">
          <div className="gi-campo">
            <label htmlFor="gi-fuente">Módulo / Origen de Datos</label>
            <select
              id="gi-fuente"
              value={fuenteConsulta}
              onChange={(e) => {
                setFuenteConsulta(e.target.value);
                setFiltroEstado("TODOS");
                setFiltroCliente("TODOS");
                setFiltroEmpleado("TODOS");
              }}
            >
              <option value="pedidosCliente">Pedidos de Clientes</option>
              <option value="ventas">Ventas y Comprobantes</option>
              <option value="productos">Productos e Inventario</option>
              <option value="clientes">Clientes</option>
              <option value="compras">Compras</option>
            </select>
          </div>

          <div className="gi-campo">
            <label htmlFor="gi-cliente">Cliente</label>
            <select
              id="gi-cliente"
              value={filtroCliente}
              onChange={(e) => setFiltroCliente(e.target.value)}
            >
              <option value="TODOS">Todos los clientes</option>
              {clientes.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.codigo} - {c.nombre} {c.apellido || ""}
                </option>
              ))}
            </select>
          </div>

          <div className="gi-campo">
            <label htmlFor="gi-empleado">Empleado</label>
            <select
              id="gi-empleado"
              value={filtroEmpleado}
              onChange={(e) => setFiltroEmpleado(e.target.value)}
            >
              <option value="TODOS">Todos los empleados</option>
              {empleados.map((emp) => (
                <option key={emp.codigo} value={emp.codigo}>
                  {emp.codigo} - {emp.nombre} {emp.apellido || ""}
                </option>
              ))}
            </select>
          </div>

          <div className="gi-campo">
            <label htmlFor="gi-estado">Estado / Condición</label>
            <select
              id="gi-estado"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              {opcionesEstado.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>

          <div className="gi-campo">
            <label htmlFor="gi-fecha-desde">Fecha Desde</label>
            <input
              id="gi-fecha-desde"
              type="date"
              max={hoyISO}
              value={fechaDesde}
              className={erroresFecha.fechaDesde ? "campo-error" : ""}
              onChange={(e) => {
                const val = e.target.value;
                setFechaDesde(val);
                validarRangoFechas(val, fechaHasta);
              }}
              onBlur={() => validarRangoFechas(fechaDesde, fechaHasta)}
            />
            {erroresFecha.fechaDesde && (
              <small className="error">⚠ {erroresFecha.fechaDesde}</small>
            )}
          </div>

          <div className="gi-campo">
            <label htmlFor="gi-fecha-hasta">Fecha Hasta</label>
            <input
              id="gi-fecha-hasta"
              type="date"
              max={hoyISO}
              value={fechaHasta}
              className={erroresFecha.fechaHasta ? "campo-error" : ""}
              onChange={(e) => {
                const val = e.target.value;
                setFechaHasta(val);
                validarRangoFechas(fechaDesde, val);
              }}
              onBlur={() => validarRangoFechas(fechaDesde, fechaHasta)}
            />
            {erroresFecha.fechaHasta && (
              <small className="error">⚠ {erroresFecha.fechaHasta}</small>
            )}
          </div>

          <div className="gi-campo gi-campo-amplio">
            <label htmlFor="gi-busqueda">Búsqueda rápida</label>
            <input
              id="gi-busqueda"
              type="text"
              value={busqueda}
              placeholder="Buscar por código, nombre, CI/RUC, producto o detalle..."
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="gi-campo-accion">
            <button
              type="button"
              className="gi-btn-limpiar"
              onClick={limpiarFiltros}
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        {/* VISTA DE CONSULTA EN TABLA */}
        {!rangoValido ? (
          <div className="gi-vacio">
            Corrija la validación del rango de fechas para visualizar el informe.
          </div>
        ) : datosConsultados.length === 0 ? (
          <div className="gi-vacio">
            No se encontraron registros con los criterios de consulta actuales.
          </div>
        ) : (
          <div className="gi-tabla-wrap">
            <table className="gi-tabla">
              <thead>
                <tr>
                  <th>#</th>
                  {columnasTabla.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {datosConsultados.map((fila, index) => (
                  <tr key={fila.id}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{fila.col1}</strong>
                    </td>
                    <td>{fila.col2}</td>
                    <td>{fila.col3}</td>
                    <td>{fila.col4}</td>
                    <td>{fila.col5}</td>
                    <td>
                      {fuenteConsulta === "clientes"
                        ? "-"
                        : `${formatoGs(fila.monto)} Gs.`}
                    </td>
                    <td>
                      <span
                        className={`gi-estado ${
                          fila.estado === "COMPLETADA" ||
                          fila.estado === "ACTIVO" ||
                          fila.estado === "REGISTRADA" ||
                          fila.estado === "ATENDIDO"
                            ? "ok"
                            : "alerta"
                        }`}
                      >
                        {fila.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              {fuenteConsulta !== "clientes" && (
                <tfoot>
                  <tr>
                    <td colSpan={6}>
                      <strong>Total de la consulta actual:</strong>
                    </td>
                    <td colSpan={2}>
                      <strong>{formatoGs(totalConsulta)} Gs.</strong>
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </section>

      {/* BLOQUE DE ESTADÍSTICAS */}
      <section className="gi-stats-grid">
        <article className="gi-panel">
          <div className="gi-panel-head">
            <div>
              <h3>Estadísticas de Actividad Comercial</h3>
              <p>
                Monto facturado (Gs.) y cantidad de comprobantes según ventas registradas
              </p>
            </div>
            <select
              className="gi-select-mini no-print"
              value={periodoEstadistico}
              onChange={(e) => setPeriodoEstadistico(e.target.value)}
            >
              <option value="semanal">Días de semana (Lun–Sáb)</option>
              <option value="mensual">Primer semestre (Ene–Jun)</option>
            </select>
          </div>

          <div className="gi-chart-resumen-bar">
            <span>
              Máximo en tramo:{" "}
              <strong>{formatoGs(estadisticaComercial.maxMonto)} Gs.</strong>
            </span>
            <span>
              Comprobantes:{" "}
              <strong>{estadisticaComercial.totalCantidadPeriodo}</strong>
            </span>
            <span>
              Total tramo:{" "}
              <strong>{formatoGs(estadisticaComercial.totalMontoPeriodo)} Gs.</strong>
            </span>
          </div>

          <div className="gi-chart-stage">
            <div className="gi-y-axis">
              <span>100%</span>
              <span>50%</span>
              <span>0%</span>
            </div>

            <div className="gi-barras-chart">
              {estadisticaComercial.series.map((item) => (
                <div className="gi-barra-col" key={item.etiqueta}>
                  <span className="gi-barra-valor-top">
                    {item.cantidad > 0 ? `${item.cantidad} vta` : "0"}
                  </span>
                  <div className="gi-barra-par">
                    <div
                      className="gi-barra principal"
                      style={{ height: `${item.pctMonto}%` }}
                      title={`${item.etiqueta} · Monto: ${formatoGs(
                        item.monto
                      )} Gs. (${item.cantidad} venta(s))`}
                    />
                    <div
                      className="gi-barra secundaria"
                      style={{ height: `${item.pctCantidad}%` }}
                      title={`${item.etiqueta} · Comprobantes: ${item.cantidad}`}
                    />
                  </div>
                  <span className="gi-barra-etiqueta">{item.etiqueta}</span>
                  <small className="gi-barra-submonto">
                    {item.monto > 0 ? `${formatoGs(item.monto)} Gs.` : "—"}
                  </small>
                </div>
              ))}
            </div>
          </div>

          {!estadisticaComercial.tieneDatos && (
            <p className="gi-chart-aviso">
              Aún no hay ventas vigentes registradas en este período para graficar montos.
            </p>
          )}

          <div className="gi-leyenda">
            <span>
              <i className="gi-dot principal" /> Monto facturado (Gs., escala relativa al pico)
            </span>
            <span>
              <i className="gi-dot secundaria" /> Cantidad de comprobantes emitidos
            </span>
          </div>
        </article>

        <article className="gi-panel">
          <div className="gi-panel-head">
            <div>
              <h3>Distribución por Medio de Pago</h3>
              <p>Proporción de cobros en efectivo y transferencia</p>
            </div>
          </div>

          <div className="gi-progreso-lista">
            <div className="gi-progreso-item">
              <div className="gi-progreso-texto">
                <span>Efectivo ({distribucionPagos.efectivo})</span>
                <strong>{distribucionPagos.efectivoPct}%</strong>
              </div>
              <div className="gi-progreso-track">
                <div
                  className="gi-progreso-fill verde"
                  style={{ width: `${distribucionPagos.efectivoPct}%` }}
                />
              </div>
            </div>

            <div className="gi-progreso-item">
              <div className="gi-progreso-texto">
                <span>Transferencia ({distribucionPagos.transferencia})</span>
                <strong>{distribucionPagos.transferenciaPct}%</strong>
              </div>
              <div className="gi-progreso-track">
                <div
                  className="gi-progreso-fill oscuro"
                  style={{ width: `${distribucionPagos.transferenciaPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* INFORME GERENCIAL RESUMIDO */}
          <div className="gi-informe-box">
            <h4>Informe Gerencial Consolidado</h4>
            <ul>
              <li>
                <strong>Empresa:</strong> {nombreEmpresa}
              </li>
              <li>
                <strong>Criterio consultado:</strong> {fuenteConsulta.toUpperCase()} ·
                Estado: {filtroEstado} · Cliente: {filtroCliente} · Empleado:{" "}
                {filtroEmpleado} · Rango: {etiquetaRango}
              </li>
              <li>
                <strong>Ingresos netos registrados:</strong> {formatoGs(kpis.montoVentas)}{" "}
                Gs.
              </li>
              <li>
                <strong>Pedidos de clientes:</strong> {kpis.totalPedidosClienteCount}{" "}
                registrados ({kpis.pedidosPendientes} pendientes/parciales)
              </li>
              <li>
                <strong>Alertas de inventario:</strong> {kpis.stockCritico} producto(s) con
                stock ≤ 5 unidades.
              </li>
            </ul>
          </div>
        </article>
      </section>
    </div>
  );
}

export default GestionInformativa;