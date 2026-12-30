import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { imprimirReporte } from "../../utils/imprimirReporte";
import "./CuentasPorCobrar.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function CuentasPorCobrar({ usuarioActual = null, recargarVentas, onVolver }) {
  const [cuentas, setCuentas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("PENDIENTES"); // PENDIENTES | PAGADAS | TODAS
  const [cuentaActiva, setCuentaActiva] = useState(null);
  const [montoAbono, setMontoAbono] = useState("");
  const [formaPago, setFormaPago] = useState("EFECTIVO");
  const [observacion, setObservacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });

  // Modal de confirmación unificado
  // tipos: "abono" | "csv" | "imprimirCartera" | "imprimirEstado"
  const [confirmModal, setConfirmModal] = useState(null);

  const mensajeTimerRef = useRef(null);

  const formatoGs = (v) =>
    Number(v || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  const mostrarMensaje = useCallback((texto, tipo = "exito") => {
    setMensaje({ texto, tipo });
    if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    mensajeTimerRef.current = setTimeout(() => {
      setMensaje({ texto: "", tipo: "" });
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    };
  }, []);

  const cargarCuentas = useCallback(async () => {
    try {
      setCargando(true);
      const res = await fetch(`${API_URL}/api/cuentas-cobrar`);
      if (!res.ok) {
        mostrarMensaje("No se pudieron cargar las cuentas por cobrar.", "error");
        return;
      }
      const data = await res.json();
      setCuentas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error al cargar cuentas por cobrar:", err);
      mostrarMensaje("Error de conexión al cargar cuentas.", "error");
    } finally {
      setCargando(false);
    }
  }, [mostrarMensaje]);

  useEffect(() => {
    cargarCuentas();
  }, [cargarCuentas]);

  // ESC para cerrar confirmModal o modal de abono
  useEffect(() => {
    if (!confirmModal && !cuentaActiva) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !guardando) {
        if (confirmModal) setConfirmModal(null);
        else setCuentaActiva(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmModal, cuentaActiva, guardando]);

  const resumen = useMemo(() => {
    let totalVenta = 0;
    let totalAbonado = 0;
    let saldoPendiente = 0;
    let cuentasPendientes = 0;
    let cuentasPagadas = 0;

    cuentas.forEach((c) => {
      const venta = Number(c.totalVenta || 0);
      const abonado = Number(c.totalAbonado || 0);
      const saldo = Math.max(0, Number(c.saldoPendiente || 0));

      totalVenta += venta;
      totalAbonado += abonado;
      saldoPendiente += saldo;

      if (saldo > 0) cuentasPendientes += 1;
      else cuentasPagadas += 1;
    });

    return {
      totalCuentas: cuentas.length,
      cuentasPendientes,
      cuentasPagadas,
      totalVenta,
      totalAbonado,
      saldoPendiente,
    };
  }, [cuentas]);

  const cuentasFiltradas = useMemo(() => {
    const t = busqueda.trim().toLowerCase();
    return cuentas.filter((c) => {
      const saldo = Math.max(0, Number(c.saldoPendiente || 0));
      if (filtroEstado === "PENDIENTES" && saldo <= 0) return false;
      if (filtroEstado === "PAGADAS" && saldo > 0) return false;
      if (!t) return true;

      return `${c.idVenta || ""} ${c.idCliente || ""} ${c.nombreCliente || ""} ${
        c.numeroComprobante || ""
      }`
        .toLowerCase()
        .includes(t);
    });
  }, [cuentas, filtroEstado, busqueda]);

  const abrirCobro = (cuenta) => {
    const saldo = Math.max(0, Number(cuenta.saldoPendiente || 0));
    setCuentaActiva(cuenta);
    setMontoAbono(saldo > 0 ? String(saldo) : "");
    setFormaPago("EFECTIVO");
    setObservacion("");
    setMensaje({ texto: "", tipo: "" });
  };

  const prepararAbono = (e) => {
    e.preventDefault();
    if (!cuentaActiva) return;

    const saldoActual = Math.max(0, Number(cuentaActiva.saldoPendiente || 0));
    const normalizado = String(montoAbono ?? "").replace(",", ".").trim();
    const montoNum = Number(normalizado);

    if (saldoActual <= 0) {
      mostrarMensaje("Esta cuenta ya no tiene saldo pendiente.", "error");
      return;
    }
    if (!Number.isFinite(montoNum) || montoNum <= 0) {
      mostrarMensaje("Ingrese un monto mayor a 0.", "error");
      return;
    }
    if (montoNum > saldoActual) {
      mostrarMensaje(
        `El abono (${formatoGs(montoNum)} Gs.) no puede superar el saldo pendiente (${formatoGs(saldoActual)} Gs.).`,
        "error"
      );
      return;
    }

    const obsLimpia = observacion.trim().slice(0, 200) || null;
    const saldoRestante = Math.max(0, Number((saldoActual - montoNum).toFixed(2)));

    setConfirmModal({
      tipo: "abono",
      payload: {
        idVenta: cuentaActiva.idVenta,
        monto: montoNum,
        formaPago,
        observacion: obsLimpia,
      },
      resumen: {
        cliente: cuentaActiva.nombreCliente,
        idVenta: cuentaActiva.idVenta,
        monto: montoNum,
        formaPago,
        saldoRestante,
      },
    });
  };

  const ejecutarAbono = async ({ idVenta, monto, formaPago: fp, observacion: obs }) => {
    try {
      setGuardando(true);
      const res = await fetch(
        `${API_URL}/api/cuentas-cobrar/${encodeURIComponent(idVenta)}/pagos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            monto,
            formaPago: fp,
            idUsuario: usuarioActual?.idUsuario ?? usuarioActual?.codigo ?? null,
            nombreUsuario:
              usuarioActual?.nombre || usuarioActual?.usuario || "Cajero",
            observacion: obs,
          }),
        }
      );

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "Error al registrar abono.", "error");
        return;
      }

      mostrarMensaje(datos.mensaje || "Abono registrado con éxito.", "exito");
      setCuentaActiva(null);
      await cargarCuentas();
      if (typeof recargarVentas === "function") await recargarVentas();
    } catch (err) {
      console.error(err);
      mostrarMensaje("Error de conexión con el servidor.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const ejecutarExportarCSV = () => {
    if (cuentasFiltradas.length === 0) {
      mostrarMensaje("No hay cuentas para exportar.", "error");
      return;
    }

    const headers = [
      "Venta",
      "Comprobante",
      "Fecha",
      "Cliente",
      "Total",
      "Abonado",
      "Saldo",
      "Estado",
    ];

    const rows = cuentasFiltradas.map((c) => {
      const saldo = Math.max(0, Number(c.saldoPendiente || 0));
      return [
        c.idVenta,
        `"${String(c.numeroComprobante || "-").replace(/"/g, '""')}"`,
        c.fechaVenta || "",
        `"${String(c.nombreCliente || "").replace(/"/g, '""')}"`,
        Number(c.totalVenta || 0),
        Number(c.totalAbonado || 0),
        saldo,
        saldo === 0 ? "PAGADA" : c.estado || "PENDIENTE",
      ].join(";");
    });

    const blob = new Blob(["\uFEFF" + [headers.join(";"), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cuentas_cobrar_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    mostrarMensaje("CSV exportado correctamente.", "exito");
  };

  const ejecutarImprimirCartera = () => {
    const totalLista = cuentasFiltradas.reduce(
      (acc, c) => acc + Number(c.totalVenta || 0),
      0
    );
    const abonadoLista = cuentasFiltradas.reduce(
      (acc, c) => acc + Number(c.totalAbonado || 0),
      0
    );
    const saldoLista = cuentasFiltradas.reduce(
      (acc, c) => acc + Math.max(0, Number(c.saldoPendiente || 0)),
      0
    );

    const filasHtml =
      cuentasFiltradas.length === 0
        ? `<tr><td colspan="9" style="text-align:center;padding:12px;">No hay cuentas para el filtro seleccionado.</td></tr>`
        : cuentasFiltradas
            .map((c, i) => {
              const saldo = Math.max(0, Number(c.saldoPendiente || 0));
              const est = saldo === 0 ? "PAGADA" : c.estado || "PENDIENTE";
              return `
                <tr>
                  <td>${i + 1}</td>
                  <td>${c.idVenta}</td>
                  <td>${c.numeroComprobante || "-"}</td>
                  <td>${c.fechaVenta || "-"}</td>
                  <td>${c.nombreCliente || "-"}</td>
                  <td class="num">${formatoGs(c.totalVenta)}</td>
                  <td class="num">${formatoGs(c.totalAbonado)}</td>
                  <td class="num"><strong>${formatoGs(saldo)}</strong></td>
                  <td>${est}</td>
                </tr>
              `;
            })
            .join("");

    const cuerpoHtml = `
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Venta</th>
            <th>Comprobante</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th class="num">Total</th>
            <th class="num">Abonado</th>
            <th class="num">Saldo</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>${filasHtml}</tbody>
      </table>
    `;

    imprimirReporte({
      titulo: "Reporte de Cuentas por Cobrar",
      orientacion: "landscape",
      meta: [
        { label: "Fecha", value: new Date().toLocaleDateString("es-PY") },
        { label: "Filtro", value: filtroEstado },
        { label: "Búsqueda", value: busqueda.trim() || "Todas" },
      ],
      resumen: [
        { label: "Cuentas en lista", value: cuentasFiltradas.length },
        { label: "Total vendido", value: `${formatoGs(totalLista)} Gs.` },
        { label: "Total abonado", value: `${formatoGs(abonadoLista)} Gs.` },
        { label: "Saldo pendiente", value: `${formatoGs(saldoLista)} Gs.` },
      ],
      cuerpoHtml,
      firma: "Cobranzas / Caja",
      onPopupBloqueado: () =>
        mostrarMensaje(
          "El navegador bloqueó la ventana emergente al imprimir.",
          "error"
        ),
    });
  };

  const ejecutarImprimirEstadoCuenta = (cuenta) => {
    if (!cuenta) return;
    const saldo = Math.max(0, Number(cuenta.saldoPendiente || 0));
    const pagos = Array.isArray(cuenta.pagos) ? cuenta.pagos : [];

    const pagosHtml =
      pagos.length === 0
        ? `<p style="font-size:11px;color:#475569;">Sin abonos registrados hasta la fecha.</p>`
        : `
          <h3 style="margin:14px 0 6px;font-size:13px;">Historial de Abonos</h3>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Forma de pago</th>
                <th>Cobrado por</th>
                <th>Observación</th>
                <th class="num">Monto (Gs.)</th>
              </tr>
            </thead>
            <tbody>
              ${pagos
                .map(
                  (p) => `
                  <tr>
                    <td>${p.fechaPago || "-"}</td>
                    <td>${p.formaPago || "-"}</td>
                    <td>${p.cobradoPor || "-"}</td>
                    <td>${p.observacion || "-"}</td>
                    <td class="num">${formatoGs(p.monto)}</td>
                  </tr>
                `
                )
                .join("")}
            </tbody>
          </table>
        `;

    const cuerpoHtml = `
      <table>
        <thead>
          <tr>
            <th>Venta</th>
            <th>Comprobante</th>
            <th>Fecha</th>
            <th class="num">Total Venta</th>
            <th class="num">Abonado</th>
            <th class="num">Saldo Actual</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${cuenta.idVenta}</td>
            <td>${cuenta.numeroComprobante || "-"}</td>
            <td>${cuenta.fechaVenta || "-"}</td>
            <td class="num">${formatoGs(cuenta.totalVenta)}</td>
            <td class="num">${formatoGs(cuenta.totalAbonado)}</td>
            <td class="num"><strong>${formatoGs(saldo)}</strong></td>
          </tr>
        </tbody>
      </table>
      ${pagosHtml}
    `;

    imprimirReporte({
      titulo: `Estado de Cuenta · ${cuenta.nombreCliente || cuenta.idCliente}`,
      meta: [
        { label: "Emisión", value: new Date().toLocaleDateString("es-PY") },
        { label: "Cliente", value: cuenta.nombreCliente || "-" },
        { label: "Venta", value: cuenta.idVenta },
      ],
      resumen: [
        { label: "Total venta", value: `${formatoGs(cuenta.totalVenta)} Gs.` },
        { label: "Abonado", value: `${formatoGs(cuenta.totalAbonado)} Gs.` },
        { label: "Saldo restante", value: `${formatoGs(saldo)} Gs.` },
      ],
      cuerpoHtml,
      firma: "Firma Cliente / Recibido",
      onPopupBloqueado: () =>
        mostrarMensaje(
          "El navegador bloqueó la ventana emergente al imprimir.",
          "error"
        ),
    });
  };

  const solicitarExportarCSV = () => {
    if (cuentasFiltradas.length === 0) {
      mostrarMensaje("No hay cuentas para exportar.", "error");
      return;
    }
    setConfirmModal({ tipo: "csv", cantidad: cuentasFiltradas.length });
  };

  return (
    <div className="cxc-container">
      {/* ENCABEZADO */}
      <div className="cxc-header">
        <div>
          <h2>Cuentas por Cobrar</h2>
          <p>
            Control de créditos, abonos parciales y estados de cuenta · Operador:{" "}
            <strong>
              {usuarioActual?.nombre || usuarioActual?.usuario || "Cajero"}
            </strong>
          </p>
        </div>

        <div className="cxc-header-actions">
          <button
            type="button"
            className="cxc-btn-secundario"
            onClick={cargarCuentas}
            disabled={cargando || guardando}
          >
            <span className="material-symbols-outlined">refresh</span>
            <span>{cargando ? "Actualizando..." : "Actualizar"}</span>
          </button>

          <button
            type="button"
            className="cxc-btn-secundario"
            onClick={solicitarExportarCSV}
            disabled={guardando}
          >
            <span className="material-symbols-outlined">download</span>
            <span>CSV</span>
          </button>

          <button
            type="button"
            className="cxc-btn-imprimir"
            onClick={() =>
              setConfirmModal({
                tipo: "imprimirCartera",
                cantidad: cuentasFiltradas.length,
              })
            }
            disabled={guardando}
          >
            <span className="material-symbols-outlined">print</span>
            <span>Imprimir Cartera</span>
          </button>

          {onVolver && (
            <button type="button" className="cxc-btn-volver" onClick={onVolver}>
              <span className="material-symbols-outlined">arrow_back</span>
              <span>Volver</span>
            </button>
          )}
        </div>
      </div>

      {mensaje.texto && (
        <div className={`cxc-alerta ${mensaje.tipo}`}>
          <span className="material-symbols-outlined">
            {mensaje.tipo === "exito" ? "check_circle" : "error"}
          </span>
          <span>{mensaje.texto}</span>
        </div>
      )}

      {/* KPIs CLICABLES */}
      <div className="cxc-kpi-grid">
        <button
          type="button"
          className={`cxc-kpi-card alerta ${
            filtroEstado === "PENDIENTES" ? "activa" : ""
          }`}
          onClick={() => setFiltroEstado("PENDIENTES")}
        >
          <span>Cuentas Pendientes</span>
          <strong>{resumen.cuentasPendientes}</strong>
        </button>

        <button
          type="button"
          className={`cxc-kpi-card ok ${
            filtroEstado === "PAGADAS" ? "activa" : ""
          }`}
          onClick={() => setFiltroEstado("PAGADAS")}
        >
          <span>Cuentas Pagadas</span>
          <strong>{resumen.cuentasPagadas}</strong>
        </button>

        <button
          type="button"
          className="cxc-kpi-card"
          onClick={() => setFiltroEstado("TODAS")}
        >
          <span>Total Cobrado</span>
          <strong>{formatoGs(resumen.totalAbonado)} Gs.</strong>
        </button>

        <button
          type="button"
          className={`cxc-kpi-card destacado ${
            filtroEstado === "TODAS" ? "activa" : ""
          }`}
          onClick={() => setFiltroEstado("TODAS")}
        >
          <span>Saldo por Cobrar</span>
          <strong>{formatoGs(resumen.saldoPendiente)} Gs.</strong>
        </button>
      </div>

      {/* FILTROS */}
      <div className="cxc-filtros">
        <input
          type="text"
          placeholder="Buscar por cliente, CI, venta o comprobante..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <div className="cxc-segmented">
          <button
            type="button"
            className={filtroEstado === "PENDIENTES" ? "activo" : ""}
            onClick={() => setFiltroEstado("PENDIENTES")}
          >
            Pendientes
          </button>
          <button
            type="button"
            className={filtroEstado === "PAGADAS" ? "activo" : ""}
            onClick={() => setFiltroEstado("PAGADAS")}
          >
            Pagadas
          </button>
          <button
            type="button"
            className={filtroEstado === "TODAS" ? "activo" : ""}
            onClick={() => setFiltroEstado("TODAS")}
          >
            Todas
          </button>
        </div>
      </div>

      {/* TABLA */}
      <div className="cxc-tabla-wrap">
        <table className="cxc-tabla">
          <thead>
            <tr>
              <th>Venta</th>
              <th>Comprobante</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th className="num">Total</th>
              <th className="num">Abonado</th>
              <th>Progreso</th>
              <th className="num">Saldo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cuentasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="10" className="cxc-vacio">
                  {cargando
                    ? "Cargando cuentas..."
                    : "No hay cuentas para mostrar."}
                </td>
              </tr>
            ) : (
              cuentasFiltradas.map((c) => {
                const venta = Number(c.totalVenta || 0);
                const abonado = Number(c.totalAbonado || 0);
                const saldo = Math.max(0, Number(c.saldoPendiente || 0));
                const pct =
                  venta > 0
                    ? Math.max(
                        0,
                        Math.min(100, Math.round((abonado / venta) * 100))
                      )
                    : 0;
                const esPagada = saldo <= 0;

                return (
                  <tr key={c.idVenta}>
                    <td>
                      <span className="cxc-code-pill">{c.idVenta}</span>
                    </td>
                    <td>{c.numeroComprobante || "-"}</td>
                    <td>{c.fechaVenta || "-"}</td>
                    <td>
                      <strong>{c.nombreCliente}</strong>
                    </td>
                    <td className="num">{formatoGs(venta)}</td>
                    <td className="num">{formatoGs(abonado)}</td>
                    <td>
                      <div className="cxc-progress-wrap" title={`${pct}% cobrado`}>
                        <div className="cxc-progress-bar">
                          <div
                            className={`cxc-progress-fill ${esPagada ? "ok" : ""}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span>{pct}%</span>
                      </div>
                    </td>
                    <td className="num cxc-saldo">{formatoGs(saldo)} Gs.</td>
                    <td>
                      <span
                        className={`cxc-badge ${
                          esPagada
                            ? "pagada"
                            : String(c.estado || "pendiente").toLowerCase()
                        }`}
                      >
                        {esPagada ? "PAGADA" : c.estado || "PENDIENTE"}
                      </span>
                    </td>
                    <td className="cxc-acciones-fila">
                      <button
                        type="button"
                        className="cxc-btn-cobrar"
                        disabled={esPagada}
                        onClick={() => abrirCobro(c)}
                      >
                        Abonar
                      </button>
                      <button
                        type="button"
                        className="cxc-btn-mini-print"
                        title="Imprimir estado de cuenta"
                        onClick={() =>
                          setConfirmModal({ tipo: "imprimirEstado", cuenta: c })
                        }
                      >
                        <span className="material-symbols-outlined">print</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL ABONO + ESTADO DE CUENTA */}
      {cuentaActiva && (
        <div
          className="cxc-modal-backdrop"
          onClick={() => !guardando && setCuentaActiva(null)}
        >
          <div className="cxc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cxc-modal-head">
              <div>
                <h3>Abono · {cuentaActiva.nombreCliente}</h3>
                <p className="cxc-modal-sub">
                  Venta {cuentaActiva.idVenta} · Saldo pendiente:{" "}
                  <strong>
                    {formatoGs(
                      Math.max(0, Number(cuentaActiva.saldoPendiente || 0))
                    )}{" "}
                    Gs.
                  </strong>
                </p>
              </div>
              <button
                type="button"
                className="cxc-btn-estado"
                onClick={() =>
                  setConfirmModal({
                    tipo: "imprimirEstado",
                    cuenta: cuentaActiva,
                  })
                }
              >
                <span className="material-symbols-outlined">print</span>
                <span>Estado</span>
              </button>
            </div>

            <form onSubmit={prepararAbono} className="cxc-form">
              <label>
                Monto a abonar (Gs.) *
                <input
                  type="number"
                  min="1"
                  max={Math.max(0, Number(cuentaActiva.saldoPendiente || 0))}
                  step="any"
                  value={montoAbono}
                  onChange={(e) => setMontoAbono(e.target.value)}
                />
              </label>

              <div className="cxc-atajos">
                <button
                  type="button"
                  onClick={() =>
                    setMontoAbono(
                      String(
                        Math.round(Number(cuentaActiva.saldoPendiente || 0) / 2)
                      )
                    )
                  }
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMontoAbono(String(cuentaActiva.saldoPendiente || 0))
                  }
                >
                  Saldo total
                </button>
              </div>

              <label>
                Forma de pago
                <select
                  value={formaPago}
                  onChange={(e) => setFormaPago(e.target.value)}
                >
                  <option value="EFECTIVO">EFECTIVO</option>
                  <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                </select>
              </label>

              <label>
                Observación
                <input
                  type="text"
                  maxLength={200}
                  placeholder="Ej: Pago parcial fin de mes"
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                />
              </label>

              {(cuentaActiva.pagos || []).length > 0 && (
                <div className="cxc-historial">
                  <strong>Historial de abonos</strong>
                  <ul>
                    {cuentaActiva.pagos.map((p) => (
                      <li key={p.idPago}>
                        <span>
                          {p.fechaPago} · <strong>{formatoGs(p.monto)} Gs.</strong>{" "}
                          ({p.formaPago})
                        </span>
                        <small>{p.cobradoPor}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="cxc-modal-actions">
                <button
                  type="button"
                  onClick={() => setCuentaActiva(null)}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="cxc-btn-cobrar"
                  disabled={guardando}
                >
                  {guardando ? "Guardando..." : "Confirmar Abono"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN */}
      {confirmModal && (
        <div
          className="cxc-modal-backdrop"
          onClick={() => !guardando && setConfirmModal(null)}
        >
          <div className="cxc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cxc-modal-head">
              <div>
                <h3>
                  {confirmModal.tipo === "abono"
                    ? "Confirmar abono"
                    : confirmModal.tipo === "csv"
                    ? "Exportar CSV"
                    : confirmModal.tipo === "imprimirCartera"
                    ? "Imprimir cartera"
                    : "Imprimir estado de cuenta"}
                </h3>
                <p className="cxc-modal-sub">
                  {confirmModal.tipo === "abono"
                    ? `Venta ${confirmModal.resumen.idVenta} · ${confirmModal.resumen.cliente} · Monto: ${formatoGs(confirmModal.resumen.monto)} Gs. (${confirmModal.resumen.formaPago}) · Saldo restante: ${formatoGs(confirmModal.resumen.saldoRestante)} Gs.`
                    : confirmModal.tipo === "csv"
                    ? `¿Exportar ${confirmModal.cantidad} cuenta(s) filtrada(s) a CSV?`
                    : confirmModal.tipo === "imprimirCartera"
                    ? `¿Generar reporte de ${confirmModal.cantidad} cuenta(s) para imprimir?`
                    : `¿Imprimir estado de cuenta de ${confirmModal.cuenta?.nombreCliente || confirmModal.cuenta?.idVenta}?`}
                </p>
              </div>
            </div>

            <div className="cxc-modal-actions">
              <button
                type="button"
                disabled={guardando}
                onClick={() => setConfirmModal(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="cxc-btn-cobrar"
                disabled={guardando}
                onClick={async () => {
                  const actual = confirmModal;
                  setConfirmModal(null);
                  if (actual.tipo === "abono") {
                    await ejecutarAbono(actual.payload);
                  } else if (actual.tipo === "csv") {
                    ejecutarExportarCSV();
                  } else if (actual.tipo === "imprimirCartera") {
                    ejecutarImprimirCartera();
                  } else if (actual.tipo === "imprimirEstado") {
                    ejecutarImprimirEstadoCuenta(actual.cuenta);
                  }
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

export default CuentasPorCobrar;