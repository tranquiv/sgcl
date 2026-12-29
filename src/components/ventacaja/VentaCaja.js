import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import "./VentaCaja.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const BILLETES_GS = [20000, 50000, 100000];

function extraerCorrelativo(texto = "") {
  const match = String(texto || "").match(/(\d+)\s*$/);
  return match ? Number(match[1]) : 0;
}

function generarNumeroComprobante(tipo, ventasExistentes = []) {
  const esFactura = String(tipo || "").toUpperCase() === "FACTURA";
  const filtradas = ventasExistentes.filter(
    (v) =>
      String(v.tipoComprobante || "TICKET").toUpperCase() ===
      (esFactura ? "FACTURA" : "TICKET")
  );
  const maxCorr = filtradas.reduce(
    (max, v) => Math.max(max, extraerCorrelativo(v.numeroComprobante)),
    250
  );
  const siguiente = String(maxCorr + 1).padStart(7, "0");
  return esFactura ? `001-001-${siguiente}` : `TKT-${siguiente}`;
}

function generarCodigoVenta(ventasExistentes = []) {
  const maxCorr = ventasExistentes.reduce(
    (max, v) => Math.max(max, extraerCorrelativo(v.codigo)),
    0
  );
  return `VTA${String(maxCorr + 1).padStart(7, "0")}`;
}

function formatoGs(valor) {
  return Number(valor || 0).toLocaleString("es-PY", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function VentaCaja({
  clientes = [],
  setClientes,
  cuentasCobrar = [],
  usuarios = [],
  usuarioActual = null,
  productos = [],
  setProductos,
  recargarProductos,
  recargarVentas,
  onVolver,
}) {
  const [ventas, setVentas] = useState([]);
  const [clientesLocales, setClientesLocales] = useState(clientes);
  const [vistaActiva, setVistaActiva] = useState("pos"); // "pos" | "historial"
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const [ventaParaImprimir, setVentaParaImprimir] = useState(null);

  // Buscadores rápidos
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [mostrarListaClientes, setMostrarListaClientes] = useState(false);
  const [busquedaProducto, setBusquedaProducto] = useState("");
  const [filtroVentas, setFiltroVentas] = useState("");
  const [filtroEstadoVenta, setFiltroEstadoVenta] = useState("TODOS");

  // Venta actual
  const [codigo, setCodigo] = useState("");
  const [cliente, setCliente] = useState("");
  const [tipoComprobante, setTipoComprobante] = useState("TICKET");
  const [numeroComprobante, setNumeroComprobante] = useState("");
  const [formaPago, setFormaPago] = useState("EFECTIVO");
  const [condicionVenta, setCondicionVenta] = useState("CONTADO");
  const [montoRecibido, setMontoRecibido] = useState("");
  const [detalles, setDetalles] = useState([]);

  // Modal nuevo cliente rápido
  const [modalClienteAbierto, setModalClienteAbierto] = useState(false);
  const [guardandoCliente, setGuardandoCliente] = useState(false);
  const [errorModalCliente, setErrorModalCliente] = useState("");
  const [nuevoCliente, setNuevoCliente] = useState({
    codigo: "",
    nombre: "",
    apellido: "",
    fechaNacimiento: "1995-01-01",
    fechaIngreso: new Date().toISOString().split("T")[0],
    telefono: "",
    correo: "",
    direccion: "",
    estado: "Sí",
  });

  // Modal confirmación
  const [confirmModal, setConfirmModal] = useState(null); // null | { tipo: "anular" | "limpiar" | "salir" }

  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });
  const [guardandoVenta, setGuardandoVenta] = useState(false);

  const buscarProdRef = useRef(null);
  const comprobanteRef = useRef(null);
  const mensajeTimerRef = useRef(null);
  const fecha = useMemo(() => new Date().toLocaleDateString("es-PY"), []);

  useEffect(() => {
    setClientesLocales(clientes);
  }, [clientes]);

  useEffect(() => {
    return () => {
      if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    };
  }, []);

  const listaClientes =
    typeof setClientes === "function" ? clientes : clientesLocales;

  const operadorActivo = useMemo(() => {
    if (usuarioActual) {
      return {
        idUsuario: usuarioActual.idUsuario ?? usuarioActual.codigo ?? "",
        nombre: usuarioActual.nombre || usuarioActual.usuario || "Operador SGCL",
      };
    }
    const primeroActivo = usuarios.find((u) => u.estado !== "No");
    if (primeroActivo) {
      return {
        idUsuario: primeroActivo.idUsuario ?? primeroActivo.codigo ?? "",
        nombre:
          primeroActivo.nombre || primeroActivo.usuario || "Operador SGCL",
      };
    }
    return { idUsuario: "", nombre: "Operador SGCL" };
  }, [usuarioActual, usuarios]);

  const mostrarMensaje = useCallback((texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    if (mensajeTimerRef.current) clearTimeout(mensajeTimerRef.current);
    mensajeTimerRef.current = setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 3800);
  }, []);

  const refrescarDatos = useCallback(
    async ({ notificarPadre = false } = {}) => {
      try {
        const resVentas = await fetch(`${API_URL}/api/ventas`);
        if (resVentas.ok) {
          const datosVentas = await resVentas.json();
          setVentas(Array.isArray(datosVentas) ? datosVentas : []);
        }
        if (notificarPadre && typeof recargarVentas === "function") {
          await recargarVentas();
        }
        if (typeof recargarProductos === "function") {
          await recargarProductos();
        } else if (typeof setProductos === "function") {
          const resProds = await fetch(`${API_URL}/api/productos`);
          if (resProds.ok) setProductos(await resProds.json());
        }
      } catch (error) {
        console.error("Error al cargar datos de ventas:", error);
      }
    },
    [setProductos, recargarProductos, recargarVentas]
  );

  useEffect(() => {
    refrescarDatos({ notificarPadre: false });
  }, [refrescarDatos]);

  // Preparar correlativos al tener ventas cargadas si aún están vacíos
  useEffect(() => {
    if (!codigo) setCodigo(generarCodigoVenta(ventas));
    if (!numeroComprobante) {
      setNumeroComprobante(generarNumeroComprobante(tipoComprobante, ventas));
    }
  }, [ventas, codigo, numeroComprobante, tipoComprobante]);

  // ESC para cerrar modales
  useEffect(() => {
    if (!modalClienteAbierto && !confirmModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !guardandoCliente && !guardandoVenta) {
        setModalClienteAbierto(false);
        setErrorModalCliente("");
        setConfirmModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalClienteAbierto, confirmModal, guardandoCliente, guardandoVenta]);

  // Totales de la venta en curso
  const totalVenta = useMemo(() => {
    const suma = detalles.reduce(
      (acc, item) => acc + Number(item.subtotal || 0),
      0
    );
    return Number(suma.toFixed(2));
  }, [detalles]);

  const saldoPendiente = condicionVenta === "CREDITO" ? totalVenta : 0;
  const estadoVentaActual = condicionVenta === "CREDITO" ? "PENDIENTE" : "COMPLETADA";

  const vueltoCalculado = useMemo(() => {
    if (condicionVenta !== "CONTADO" || formaPago !== "EFECTIVO") return 0;
    const recibido = Number(montoRecibido || 0);
    if (!recibido || recibido < totalVenta) return 0;
    return Number((recibido - totalVenta).toFixed(2));
  }, [condicionVenta, formaPago, montoRecibido, totalVenta]);

  const clienteObjeto = useMemo(
    () => listaClientes.find((c) => String(c.codigo) === String(cliente)),
    [listaClientes, cliente]
  );

  const deudaClienteSeleccionado = useMemo(() => {
    if (!cliente || !Array.isArray(cuentasCobrar) || cuentasCobrar.length === 0) {
      return 0;
    }
    const clave = String(cliente).trim().toUpperCase();
    return cuentasCobrar.reduce((acc, cta) => {
      const idCli = String(
        cta.idCliente ?? cta.id_cliente ?? cta.cliente ?? cta.codigoCliente ?? ""
      )
        .trim()
        .toUpperCase();
      if (idCli !== clave) return acc;
      const saldo = Number(
        cta.saldoPendiente ?? cta.saldo_pendiente ?? cta.saldo ?? 0
      );
      return acc + (saldo > 0 ? saldo : 0);
    }, 0);
  }, [cliente, cuentasCobrar]);

  // Sugerencias de clientes
  const clientesSugeridos = useMemo(() => {
    const q = busquedaCliente.trim().toLowerCase();
    const base = !q
      ? listaClientes
      : listaClientes.filter((c) => {
          const cod = String(c.codigo || "").toLowerCase();
          const nom = `${c.nombre || ""} ${c.apellido || ""}`.toLowerCase();
          return cod.includes(q) || nom.includes(q);
        });
    return base.slice(0, 8);
  }, [listaClientes, busquedaCliente]);

  // Catálogo rápido de productos
  const productosCatalogo = useMemo(() => {
    const base = productos.filter((p) => p.estado !== "No");
    const q = busquedaProducto.trim().toLowerCase();
    if (!q) return base.slice(0, 18);
    return base
      .filter((p) => {
        const cod = String(p.codigo || "").toLowerCase();
        const nom = String(p.nombre || "").toLowerCase();
        return cod.includes(q) || nom.includes(q);
      })
      .slice(0, 24);
  }, [productos, busquedaProducto]);

  // KPIs y filtrado de historial
  const kpisVentas = useMemo(() => {
    let contado = 0;
    let creditoPendiente = 0;
    let anuladas = 0;

    ventas.forEach((v) => {
      const est = String(v.estado || "").toUpperCase();
      const tot = Number(v.totalVenta || 0);
      const saldo = Number(v.saldoPendiente || 0);
      const esCred =
        String(v.condicionVenta || "CONTADO").toUpperCase() === "CREDITO";

      if (est === "ANULADA") {
        anuladas += 1;
        return;
      }
      if (esCred) creditoPendiente += saldo > 0 ? saldo : tot;
      else contado += tot;
    });

    return { cantidad: ventas.length, contado, creditoPendiente, anuladas };
  }, [ventas]);

  const ventasFiltradas = useMemo(() => {
    const t = filtroVentas.trim().toLowerCase();
    return ventas
      .map((v, idx) => ({ v, idx }))
      .filter(({ v }) => {
        const est = String(v.estado || "").toUpperCase();
        if (filtroEstadoVenta !== "TODOS" && est !== filtroEstadoVenta) {
          return false;
        }
        if (!t) return true;
        const texto = [
          v.codigo,
          v.nombreCliente,
          v.cliente,
          v.numeroComprobante,
          v.estado,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return texto.includes(t);
      });
  }, [ventas, filtroVentas, filtroEstadoVenta]);

  // Acciones de carrito (1 toque)
  const sumarProductoAlCarrito = (prodObj) => {
    if (!prodObj) return;
    const stockDisp = Number(prodObj.stock ?? 0);
    const yaEnDetalle = detalles.find((d) => d.producto === prodObj.codigo);
    const cantActual = yaEnDetalle ? Number(yaEnDetalle.cantidad) : 0;

    if (stockDisp <= cantActual) {
      mostrarMensaje(
        `Sin más stock para ${prodObj.nombre} (Disp: ${stockDisp}).`,
        "error"
      );
      return;
    }

    const precioUnit = Number(prodObj.precio ?? prodObj.precioVenta ?? 0);
    const nuevaCant = cantActual + 1;

    if (yaEnDetalle) {
      setDetalles((prev) =>
        prev.map((d) =>
          d.producto !== prodObj.codigo
            ? d
            : {
                ...d,
                cantidad: nuevaCant,
                subtotal: Number((nuevaCant * precioUnit).toFixed(2)),
              }
        )
      );
    } else {
      setDetalles((prev) => [
        ...prev,
        {
          idDetalle: `${codigo || "VTA"}-${prodObj.codigo}-${Date.now()}`,
          producto: prodObj.codigo,
          nombreProducto: prodObj.nombre,
          cantidad: 1,
          precioUnitario: precioUnit,
          subtotal: precioUnit,
        },
      ]);
    }
  };

  const cambiarCantidadFila = (indexFila, delta) => {
    const item = detalles[indexFila];
    if (!item) return;
    const prodObj = productos.find((p) => p.codigo === item.producto);
    const stockDisp = Number(prodObj?.stock ?? Infinity);
    const nuevaCant = Number(item.cantidad) + delta;

    if (nuevaCant <= 0) {
      setDetalles((prev) => prev.filter((_, i) => i !== indexFila));
      return;
    }
    if (nuevaCant > stockDisp) {
      mostrarMensaje(`Stock máximo disponible: ${stockDisp}.`, "error");
      return;
    }

    setDetalles((prev) =>
      prev.map((d, i) =>
        i !== indexFila
          ? d
          : {
              ...d,
              cantidad: nuevaCant,
              subtotal: Number((nuevaCant * Number(d.precioUnitario)).toFixed(2)),
            }
      )
    );
  };

  const limpiarCarritoActual = () => {
    setDetalles([]);
    setMontoRecibido("");
    setBusquedaProducto("");
    setCodigo(generarCodigoVenta(ventas));
    setNumeroComprobante(generarNumeroComprobante(tipoComprobante, ventas));
    buscarProdRef.current?.focus();
  };

  const manejarCambioTipoComprobante = (nuevoTipo) => {
    setTipoComprobante(nuevoTipo);
    setNumeroComprobante(generarNumeroComprobante(nuevoTipo, ventas));
  };

  // Alta rápida de cliente
  const guardarNuevoClienteRapido = async (e) => {
    e.preventDefault();
    const payloadCliente = {
      codigo: nuevoCliente.codigo.trim(),
      nombre: nuevoCliente.nombre.trim(),
      apellido: nuevoCliente.apellido.trim() || "-",
      fechaNacimiento: nuevoCliente.fechaNacimiento || "1995-01-01",
      fechaIngreso:
        nuevoCliente.fechaIngreso || new Date().toISOString().split("T")[0],
      telefono: nuevoCliente.telefono.trim() || "000000",
      correo: nuevoCliente.correo.trim() || "sin-correo@ciclo.local",
      direccion: nuevoCliente.direccion.trim() || "Potrero Guazú",
      estado: "Sí",
    };

    if (!payloadCliente.codigo || !payloadCliente.nombre) {
      setErrorModalCliente("Completá Cédula/RUC y Nombre.");
      return;
    }

    try {
      setGuardandoCliente(true);
      const res = await fetch(`${API_URL}/api/clientes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadCliente),
      });
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorModalCliente(datos.mensaje || "No se pudo registrar.");
        return;
      }
      const cliCreado = datos.cliente || payloadCliente;
      if (typeof setClientes === "function") {
        setClientes((prev) => [...prev, cliCreado]);
      } else {
        setClientesLocales((prev) => [...prev, cliCreado]);
      }
      setCliente(cliCreado.codigo);
      setBusquedaCliente("");
      setMostrarListaClientes(false);
      setModalClienteAbierto(false);
      mostrarMensaje(`Cliente ${cliCreado.nombre} seleccionado.`);
    } catch (err) {
      console.error(err);
      setErrorModalCliente("Error de conexión con el servidor.");
    } finally {
      setGuardandoCliente(false);
    }
  };

  // Confirmar venta
  const guardarVenta = async (e) => {
    if (e) e.preventDefault();
    if (!cliente) {
      mostrarMensaje("Seleccioná o creá un cliente antes de cobrar.", "error");
      return;
    }
    if (detalles.length === 0) {
      mostrarMensaje("Agregá al menos un producto al ticket.", "error");
      buscarProdRef.current?.focus();
      return;
    }

    const payload = {
      codigo: (codigo || generarCodigoVenta(ventas)).trim().toUpperCase(),
      cliente,
      idUsuario: operadorActivo.idUsuario || null,
      nombreUsuario: operadorActivo.nombre,
      tipoComprobante,
      numeroComprobante: (
        numeroComprobante || generarNumeroComprobante(tipoComprobante, ventas)
      )
        .trim()
        .toUpperCase(),
      formaPago,
      condicionVenta,
      detalles: detalles.map((d) => ({
        producto: d.producto,
        cantidad: Number(d.cantidad),
        precioUnitario: Number(d.precioUnitario),
      })),
    };

    try {
      setGuardandoVenta(true);
      const res = await fetch(`${API_URL}/api/ventas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "Error al registrar la venta.", "error");
        return;
      }

      mostrarMensaje(datos.mensaje || "Venta confirmada.", "exito");
      setDetalles([]);
      setMontoRecibido("");
      setCodigo("");
      setNumeroComprobante("");
      await refrescarDatos({ notificarPadre: true });

      const ventaCreada = datos.venta || {
        ...payload,
        fechaVenta: fecha,
        nombreCliente: clienteObjeto
          ? `${clienteObjeto.nombre} ${clienteObjeto.apellido || ""}`.trim()
          : cliente,
        totalVenta,
        saldoPendiente,
        estado: estadoVentaActual,
        detalles,
      };
      setVentaParaImprimir(ventaCreada);
    } catch (err) {
      console.error(err);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    } finally {
      setGuardandoVenta(false);
    }
  };

  // Anular venta
  const ejecutarAnularVenta = async () => {
    setConfirmModal(null);
    if (indiceSeleccionado < 0) return;
    const ventaActual = ventas[indiceSeleccionado];
    if (!ventaActual || ventaActual.estado === "ANULADA") return;

    try {
      const res = await fetch(
        `${API_URL}/api/ventas/${encodeURIComponent(ventaActual.codigo)}/anular`,
        { method: "PUT", headers: { "Content-Type": "application/json" } }
      );
      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "No se pudo anular.", "error");
        return;
      }
      mostrarMensaje("Venta anulada y stock reintegrado.", "exito");
      await refrescarDatos({ notificarPadre: true });
    } catch (err) {
      console.error(err);
      mostrarMensaje("Error de conexión.", "error");
    }
  };

  // Impresión
  const imprimirComprobante = (ventaObj) => {
    if (!ventaObj) return;
    const esFactura =
      String(ventaObj.tipoComprobante || "").toUpperCase() === "FACTURA";
    const hoja = comprobanteRef.current?.querySelector(
      esFactura ? ".factura-hoja" : ".ticket-papel"
    );
    if (!hoja) {
      window.print();
      return;
    }

    const ventana = window.open("", "_blank", "width=920,height=720");
    if (!ventana) {
      window.print();
      return;
    }

    const cssComprobante = esFactura
      ? `
        @page { size: A4 portrait; margin: 10mm; }
        * { box-sizing: border-box; }
        body { font-family: "Segoe UI", Arial, sans-serif; color: #111827; margin: 0; background: #fff; }
        .factura-hoja { width: 100%; padding: 6mm; border: 1px solid #000; }
        .factura-top-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 14px; margin-bottom: 12px; }
        .factura-marca { font-size: 20px; font-weight: 800; color: #24381f; }
        .factura-timbrado-box { border: 1px solid #000; padding: 10px; font-size: 12px; text-align: center; }
        .factura-titulo-doc { margin: 6px 0; font-size: 16px; font-weight: 800; }
        .factura-cliente-box { border: 1px solid #000; padding: 10px 12px; margin-bottom: 12px; font-size: 12px; display: flex; flex-direction: column; gap: 6px; }
        .factura-cliente-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; }
        .factura-tabla { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-bottom: 12px; }
        .factura-tabla th, .factura-tabla td { border: 1px solid #000; padding: 6px 8px; }
        .factura-tabla th { background: #eef3ec; text-align: left; }
        .factura-tabla .col-cant, .factura-tabla .col-precio, .factura-tabla .col-iva { text-align: right; white-space: nowrap; }
        .factura-totales-box { border: 1px solid #000; padding: 10px 12px; font-size: 12px; display: flex; flex-direction: column; gap: 8px; }
        .factura-subtotales-linea, .factura-total-pagar, .factura-iva-pie { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; }
        .factura-pie-legal { margin-top: 10px; font-size: 11px; text-align: right; }
      `
      : `
        @page { size: 72mm auto; margin: 3mm; }
        * { box-sizing: border-box; }
        body { font-family: "Courier New", Courier, monospace; color: #000; margin: 0; background: #fff; }
        .ticket-papel { width: 72mm; margin: 0 auto; padding: 2mm 1mm; font-size: 10.5px; line-height: 1.3; }
        .ticket-cabecera-centrada { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 4px; margin-bottom: 4px; }
        .ticket-negocio { font-weight: 700; font-size: 12.5px; }
        .ticket-fila-doble { display: flex; justify-content: space-between; gap: 6px; font-size: 10px; }
        .ticket-espaciado-top { margin-top: 5px; }
        .ticket-items { border-top: 1px dashed #000; border-bottom: 1px dashed #000; margin: 5px 0; padding: 4px 0; }
        .ticket-item-fila { display: grid; grid-template-columns: 1fr auto; gap: 2px 6px; margin-bottom: 3px; }
        .ticket-item-desc { grid-column: 1 / -1; word-break: break-word; }
        .ticket-item-unit { font-size: 9.5px; color: #333; }
        .ticket-item-sub { text-align: right; font-weight: 700; white-space: nowrap; }
        .ticket-total-bloque { margin-top: 4px; text-align: right; }
        .ticket-total-linea { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 700; }
        .ticket-pie-info { margin-top: 6px; text-align: center; font-size: 9.5px; }
      `;

    ventana.document.open();
    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>${ventaObj.numeroComprobante || ventaObj.codigo}</title>
          <style>${cssComprobante}</style>
        </head>
        <body>
          ${hoja.outerHTML}
          <script>
            window.addEventListener("load", function () {
              setTimeout(function () { window.focus(); window.print(); }, 160);
            });
            window.addEventListener("afterprint", function () {
              setTimeout(function () { window.close(); }, 120);
            });
          </script>
        </body>
      </html>
    `);
    ventana.document.close();
  };

  const abrirImpresion = (ventaObj) => {
    setVentaParaImprimir(ventaObj);
    requestAnimationFrame(() => {
      setTimeout(() => imprimirComprobante(ventaObj), 130);
    });
  };

  const solicitarSalida = () => {
    if (detalles.length > 0) {
      setConfirmModal({ tipo: "salir" });
      return;
    }
    if (onVolver) onVolver();
  };

  const obtenerDatosClienteFactura = (v) => {
    const encontrado = listaClientes.find(
      (c) => String(c.codigo) === String(v?.cliente || "")
    );
    return {
      nombreRazon:
        v?.nombreCliente ||
        (encontrado
          ? `${encontrado.nombre || ""} ${encontrado.apellido || ""}`.trim()
          : v?.cliente || "-"),
      ruc: v?.rucCliente || encontrado?.codigo || v?.cliente || "-",
      direccion: v?.direccionCliente || encontrado?.direccion || "-",
    };
  };

  const esFacturaImpresion =
    String(ventaParaImprimir?.tipoComprobante || "").toUpperCase() === "FACTURA";
  const totalFacturaNum = Number(ventaParaImprimir?.totalVenta || 0);
  const iva10Factura = Math.round(totalFacturaNum / 11);

  return (
    <div className="venta-caja-container">
      {/* CABECERA */}
      <div className="venta-formulario">
        <div className="vc-header-bar">
          <div>
            <h2>Caja · Punto de Venta</h2>
            <p className="vc-subtitle">
              {operadorActivo.nombre} · {fecha}
            </p>
          </div>

          <div className="vc-header-actions">
            <div className="vc-tabs">
              <button
                type="button"
                className={vistaActiva === "pos" ? "activa" : ""}
                onClick={() => setVistaActiva("pos")}
              >
                <span className="material-symbols-outlined">point_of_sale</span>
                <span>Vender ({detalles.length})</span>
              </button>
              <button
                type="button"
                className={vistaActiva === "historial" ? "activa" : ""}
                onClick={() => setVistaActiva("historial")}
              >
                <span className="material-symbols-outlined">receipt_long</span>
                <span>Historial ({ventas.length})</span>
              </button>
            </div>

            <button
              type="button"
              className="vc-btn-danger"
              onClick={solicitarSalida}
            >
              <span className="material-symbols-outlined">logout</span>
              <span>Salir</span>
            </button>
          </div>
        </div>

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        {/* FLUJO POS DIRECTO */}
        {vistaActiva === "pos" && (
          <form onSubmit={guardarVenta} className="vc-pos-grid">
            {/* IZQUIERDA: CATÁLOGO RÁPIDO + TICKET */}
            <div className="vc-pos-carrito">
              <div className="vc-search-bar">
                <input
                  ref={buscarProdRef}
                  type="text"
                  className="cliente-buscador-input"
                  placeholder="Buscar producto por código o nombre (tocá para sumar)..."
                  value={busquedaProducto}
                  onChange={(e) => setBusquedaProducto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && productosCatalogo[0]) {
                      e.preventDefault();
                      sumarProductoAlCarrito(productosCatalogo[0]);
                    }
                  }}
                />
              </div>

              <div className="vc-catalogo-grid">
                {productosCatalogo.map((p) => {
                  const precio = p.precio ?? p.precioVenta ?? 0;
                  const stock = Number(p.stock ?? 0);
                  const sinStock = stock <= 0;
                  return (
                    <button
                      key={p.codigo}
                      type="button"
                      className={`vc-prod-tile ${sinStock ? "agotado" : ""}`}
                      disabled={sinStock}
                      onClick={() => sumarProductoAlCarrito(p)}
                    >
                      <span className="vc-prod-nombre">{p.nombre}</span>
                      <span className="vc-prod-meta">
                        <strong>{formatoGs(precio)} Gs.</strong>
                        <small>Stock: {stock}</small>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="detalle-section">
                <div className="vc-ticket-head">
                  <h3>Ticket actual</h3>
                  {detalles.length > 0 && (
                    <button
                      type="button"
                      className="vc-btn-secondary"
                      onClick={() => setConfirmModal({ tipo: "limpiar" })}
                    >
                      Vaciar
                    </button>
                  )}
                </div>

                {detalles.length === 0 ? (
                  <p className="sin-detalles">
                    Elegí un producto del catálogo para empezar la venta.
                  </p>
                ) : (
                  <div className="tabla-detalle">
                    <table>
                      <thead>
                        <tr>
                          <th>Producto</th>
                          <th>Cant.</th>
                          <th>Subtotal</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {detalles.map((d, idx) => (
                          <tr key={d.idDetalle || idx}>
                            <td>
                              <strong>{d.nombreProducto}</strong>
                              <div className="vc-sub-code">
                                {d.producto} · {formatoGs(d.precioUnitario)} Gs.
                              </div>
                            </td>
                            <td>
                              <div className="vc-qty-controls">
                                <button
                                  type="button"
                                  onClick={() => cambiarCantidadFila(idx, -1)}
                                >
                                  −
                                </button>
                                <span>{d.cantidad}</span>
                                <button
                                  type="button"
                                  onClick={() => cambiarCantidadFila(idx, 1)}
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td>
                              <strong>{formatoGs(d.subtotal)}</strong>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn-eliminar"
                                onClick={() => cambiarCantidadFila(idx, -d.cantidad)}
                              >
                                ×
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* DERECHA: CLIENTE + COBRO RÁPIDO */}
            <div className="vc-pos-cobro">
              <div className="cliente-campo-avanzado">
                <div className="cliente-label-fila">
                  <label>Cliente</label>
                  <button
                    type="button"
                    className="btn-nuevo-cliente-mini"
                    onClick={() => {
                      setErrorModalCliente("");
                      setModalClienteAbierto(true);
                    }}
                  >
                    <span className="material-symbols-outlined">person_add</span>
                    <span>Nuevo</span>
                  </button>
                </div>

                {clienteObjeto ? (
                  <div className="vc-cliente-chip">
                    <div>
                      <strong>
                        {clienteObjeto.nombre} {clienteObjeto.apellido || ""}
                      </strong>
                      <span>CI/RUC: {clienteObjeto.codigo}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCliente("");
                        setMostrarListaClientes(true);
                      }}
                    >
                      Cambiar
                    </button>
                  </div>
                ) : (
                  <div className="vc-autocomplete-wrap">
                    <input
                      type="text"
                      className="cliente-buscador-input"
                      placeholder="Buscar cliente por nombre o CI..."
                      value={busquedaCliente}
                      onFocus={() => setMostrarListaClientes(true)}
                      onChange={(e) => {
                        setBusquedaCliente(e.target.value);
                        setMostrarListaClientes(true);
                      }}
                    />
                    {mostrarListaClientes && (
                      <div className="vc-autocomplete-list">
                        {clientesSugeridos.length === 0 ? (
                          <div className="vc-autocomplete-empty">
                            Sin coincidencias
                          </div>
                        ) : (
                          clientesSugeridos.map((c) => (
                            <button
                              key={c.codigo}
                              type="button"
                              onClick={() => {
                                setCliente(c.codigo);
                                setBusquedaCliente("");
                                setMostrarListaClientes(false);
                              }}
                            >
                              <strong>
                                {c.nombre} {c.apellido || ""}
                              </strong>
                              <span>{c.codigo}</span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}

                {deudaClienteSeleccionado > 0 && (
                  <div className="vc-deuda-aviso">
                    ⚠ Deuda pendiente:{" "}
                    <strong>{formatoGs(deudaClienteSeleccionado)} Gs.</strong>
                  </div>
                )}
              </div>

              <div className="vc-cobro-row">
                <div className="form-group">
                  <label>Comprobante</label>
                  <select
                    value={tipoComprobante}
                    onChange={(e) =>
                      manejarCambioTipoComprobante(e.target.value)
                    }
                  >
                    <option value="TICKET">Ticket</option>
                    <option value="FACTURA">Factura</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Condición</label>
                  <select
                    value={condicionVenta}
                    onChange={(e) => setCondicionVenta(e.target.value)}
                  >
                    <option value="CONTADO">Contado</option>
                    <option value="CREDITO">Crédito / Deuda</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Medio de pago</label>
                <div className="vc-seg-buttons">
                  <button
                    type="button"
                    className={formaPago === "EFECTIVO" ? "activo" : ""}
                    onClick={() => setFormaPago("EFECTIVO")}
                  >
                    Efectivo
                  </button>
                  <button
                    type="button"
                    className={formaPago === "TRANSFERENCIA" ? "activo" : ""}
                    onClick={() => setFormaPago("TRANSFERENCIA")}
                  >
                    Transferencia
                  </button>
                </div>
              </div>

              {condicionVenta === "CONTADO" && formaPago === "EFECTIVO" && (
                <div className="vc-efectivo-box">
                  <div className="vc-cobro-row">
                    <div className="form-group">
                      <label>Recibido (Gs.)</label>
                      <input
                        type="number"
                        min="0"
                        value={montoRecibido}
                        onChange={(e) => setMontoRecibido(e.target.value)}
                        placeholder={String(totalVenta)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Vuelto</label>
                      <input
                        type="text"
                        value={`${formatoGs(vueltoCalculado)} Gs.`}
                        disabled
                      />
                    </div>
                  </div>
                  <div className="vc-billetes-row">
                    <button
                      type="button"
                      onClick={() => setMontoRecibido(String(totalVenta))}
                    >
                      Exacto
                    </button>
                    {BILLETES_GS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setMontoRecibido(String(b))}
                      >
                        {formatoGs(b)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="vc-resumen-caja">
                {condicionVenta === "CREDITO" && (
                  <div>
                    <span>Saldo a deuda:</span>
                    <strong>{formatoGs(saldoPendiente)} Gs.</strong>
                  </div>
                )}
                <div className="vc-total-final">
                  <span>Total</span>
                  <strong>{formatoGs(totalVenta)} Gs.</strong>
                </div>
              </div>

              <button
                type="submit"
                className="vc-btn-confirmar-full"
                disabled={guardandoVenta || detalles.length === 0 || !cliente}
              >
                <span className="material-symbols-outlined">check_circle</span>
                <span>{guardandoVenta ? "Cobrando..." : "Cobrar y emitir"}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* HISTORIAL */}
      {vistaActiva === "historial" && (
        <div className="venta-listado">
          <div className="vc-kpis">
            <button
              type="button"
              className={`vc-kpi ${filtroEstadoVenta === "TODOS" ? "activa" : ""}`}
              onClick={() => setFiltroEstadoVenta("TODOS")}
            >
              <span>Total</span>
              <strong>{kpisVentas.cantidad}</strong>
            </button>
            <button
              type="button"
              className={`vc-kpi ok ${
                filtroEstadoVenta === "COMPLETADA" ? "activa" : ""
              }`}
              onClick={() => setFiltroEstadoVenta("COMPLETADA")}
            >
              <span>Contado</span>
              <strong>{formatoGs(kpisVentas.contado)}</strong>
            </button>
            <button
              type="button"
              className={`vc-kpi deuda ${
                filtroEstadoVenta === "PENDIENTE" ? "activa" : ""
              }`}
              onClick={() => setFiltroEstadoVenta("PENDIENTE")}
            >
              <span>Deudas</span>
              <strong>{formatoGs(kpisVentas.creditoPendiente)}</strong>
            </button>
            <button
              type="button"
              className={`vc-kpi off ${
                filtroEstadoVenta === "ANULADA" ? "activa" : ""
              }`}
              onClick={() => setFiltroEstadoVenta("ANULADA")}
            >
              <span>Anuladas</span>
              <strong>{kpisVentas.anuladas}</strong>
            </button>
          </div>

          <div className="vc-listado-head">
            <h3>Ventas registradas</h3>
            <div className="vc-listado-controles">
              <input
                type="text"
                className="cliente-buscador-input vc-filtro-ventas"
                placeholder="Buscar por código, cliente o comprobante..."
                value={filtroVentas}
                onChange={(e) => setFiltroVentas(e.target.value)}
              />
              <button
                type="button"
                className="vc-btn-danger-sm"
                disabled={
                  indiceSeleccionado < 0 ||
                  ventas[indiceSeleccionado]?.estado === "ANULADA"
                }
                onClick={() => setConfirmModal({ tipo: "anular" })}
              >
                Anular seleccionada
              </button>
            </div>
          </div>

          <div className="tabla-container">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Comprobante</th>
                  <th>Total</th>
                  <th>Saldo</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {ventasFiltradas.map(({ v, idx }) => (
                  <tr
                    key={v.codigo || idx}
                    className={indiceSeleccionado === idx ? "fila-seleccionada" : ""}
                    onClick={() => setIndiceSeleccionado(idx)}
                  >
                    <td>{v.codigo}</td>
                    <td>{v.fechaVenta || "-"}</td>
                    <td>{v.nombreCliente || v.cliente}</td>
                    <td>{v.numeroComprobante || "-"}</td>
                    <td>{formatoGs(v.totalVenta)}</td>
                    <td>{formatoGs(v.saldoPendiente ?? 0)}</td>
                    <td>
                      <span
                        className={`estado-venta ${String(
                          v.estado || ""
                        ).toLowerCase()}`}
                      >
                        {v.estado}
                      </span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn-imprimir-fila"
                        onClick={() => abrirImpresion(v)}
                      >
                        <span className="material-symbols-outlined">print</span>
                        <span>Imprimir</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COMPROBANTE PARA IMPRESIÓN */}
      {ventaParaImprimir &&
        (() => {
          const datosCli = obtenerDatosClienteFactura(ventaParaImprimir);
          return (
            <div
              ref={comprobanteRef}
              className="comprobante-impresion-wrapper"
              data-print-mode={esFacturaImpresion ? "factura" : "ticket"}
            >
              <div className="ticket-acciones-no-print">
                <button
                  type="button"
                  className="btn-caja-abrir"
                  onClick={() => imprimirComprobante(ventaParaImprimir)}
                >
                  <span className="material-symbols-outlined">print</span>
                  <span>Imprimir</span>
                </button>
                <button
                  type="button"
                  className="btn-secundario"
                  onClick={() => setVentaParaImprimir(null)}
                >
                  Cerrar
                </button>
              </div>

              {esFacturaImpresion ? (
                <div className="factura-hoja">
                  <div className="factura-top-grid">
                    <div>
                      <div className="factura-marca">Librería Ciclo</div>
                      <div>De: Francisco Isoler Ocampos López</div>
                      <div>Cía. Potrero Guazu - Caazapá - Paraguay</div>
                    </div>
                    <div className="factura-timbrado-box">
                      <div><strong>R.U.C.:</strong> 1.767.457 - 3</div>
                      <div><strong>TIMBRADO N°:</strong> 18961024</div>
                      <div className="factura-titulo-doc">FACTURA</div>
                      <div>{ventaParaImprimir.numeroComprobante}</div>
                    </div>
                  </div>
                  <div className="factura-cliente-box">
                    <div className="factura-cliente-row">
                      <span><strong>Cliente:</strong> {datosCli.nombreRazon}</span>
                      <span><strong>RUC/CI:</strong> {datosCli.ruc}</span>
                    </div>
                    <div className="factura-cliente-row">
                      <span><strong>Fecha:</strong> {ventaParaImprimir.fechaVenta || fecha}</span>
                      <span><strong>Condición:</strong> {ventaParaImprimir.condicionVenta}</span>
                    </div>
                  </div>
                  <table className="factura-tabla">
                    <thead>
                      <tr>
                        <th className="col-cant">Cant.</th>
                        <th>Descripción</th>
                        <th className="col-precio">Unitario</th>
                        <th className="col-iva">IVA 10%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(ventaParaImprimir.detalles || []).map((item, i) => (
                        <tr key={item.idDetalle || i}>
                          <td className="col-cant">{item.cantidad}</td>
                          <td>{item.nombreProducto || item.producto}</td>
                          <td className="col-precio">{formatoGs(item.precioUnitario)}</td>
                          <td className="col-iva">{formatoGs(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="factura-totales-box">
                    <div className="factura-total-pagar">
                      <span>TOTAL A PAGAR:</span>
                      <strong>{formatoGs(totalFacturaNum)} Gs.</strong>
                    </div>
                    <div className="factura-iva-pie">
                      <span>IVA 10%: {formatoGs(iva10Factura)} Gs.</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ticket-papel">
                  <div className="ticket-cabecera-centrada">
                    <div className="ticket-negocio">SGCL · LIBRERÍA CICLO</div>
                    <div>Potrero Guazú - Caazapá</div>
                    <div>Cliente: {datosCli.nombreRazon}</div>
                  </div>
                  <div className="ticket-fila-doble ticket-espaciado-top">
                    <span>{ventaParaImprimir.numeroComprobante}</span>
                    <span>{ventaParaImprimir.fechaVenta || fecha}</span>
                  </div>
                  <div className="ticket-items">
                    {(ventaParaImprimir.detalles || []).map((item, i) => (
                      <div className="ticket-item-fila" key={item.idDetalle || i}>
                        <span className="ticket-item-desc">
                          {item.cantidad}x {item.nombreProducto || item.producto}
                        </span>
                        <span className="ticket-item-sub">
                          Gs. {formatoGs(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="ticket-total-bloque">
                    <div className="ticket-total-linea">
                      <span>TOTAL:</span>
                      <span>Gs. {formatoGs(totalFacturaNum)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

      {/* MODAL CONFIRMACIÓN */}
      {confirmModal && (
        <div className="vc-modal-backdrop" onClick={() => setConfirmModal(null)}>
          <div className="vc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="vc-modal-header">
              <div>
                <h3>
                  {confirmModal.tipo === "anular"
                    ? "Anular venta"
                    : confirmModal.tipo === "limpiar"
                    ? "Vaciar ticket"
                    : "Salir de caja"}
                </h3>
                <p>
                  {confirmModal.tipo === "anular"
                    ? `¿Anular ${ventas[indiceSeleccionado]?.codigo} y devolver stock?`
                    : confirmModal.tipo === "limpiar"
                    ? "Se quitarán todos los productos agregados."
                    : "Tenés productos en el ticket actual. ¿Querés salir?"}
                </p>
              </div>
              <button
                type="button"
                className="vc-modal-close"
                onClick={() => setConfirmModal(null)}
              >
                ×
              </button>
            </div>
            <div className="vc-modal-footer">
              <button
                type="button"
                className="vc-btn-cancelar"
                onClick={() => setConfirmModal(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="vc-btn-guardar"
                onClick={() => {
                  if (confirmModal.tipo === "anular") ejecutarAnularVenta();
                  else if (confirmModal.tipo === "limpiar") {
                    setConfirmModal(null);
                    limpiarCarritoActual();
                  } else {
                    setConfirmModal(null);
                    if (onVolver) onVolver();
                  }
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL NUEVO CLIENTE */}
      {modalClienteAbierto && (
        <div
          className="vc-modal-backdrop"
          onClick={() => !guardandoCliente && setModalClienteAbierto(false)}
        >
          <div className="vc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="vc-modal-header">
              <div>
                <h3>Nuevo cliente</h3>
                <p>Alta rápida desde caja</p>
              </div>
              <button
                type="button"
                className="vc-modal-close"
                onClick={() => setModalClienteAbierto(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={guardarNuevoClienteRapido}>
              {errorModalCliente && (
                <div className="vc-modal-error">{errorModalCliente}</div>
              )}
              <div className="vc-modal-grid">
                <div className="vc-campo">
                  <label>Cédula / RUC *</label>
                  <input
                    type="text"
                    value={nuevoCliente.codigo}
                    onChange={(e) =>
                      setNuevoCliente((p) => ({ ...p, codigo: e.target.value }))
                    }
                  />
                </div>
                <div className="vc-campo">
                  <label>Nombre *</label>
                  <input
                    type="text"
                    value={nuevoCliente.nombre}
                    onChange={(e) =>
                      setNuevoCliente((p) => ({ ...p, nombre: e.target.value }))
                    }
                  />
                </div>
                <div className="vc-campo">
                  <label>Apellido</label>
                  <input
                    type="text"
                    value={nuevoCliente.apellido}
                    onChange={(e) =>
                      setNuevoCliente((p) => ({
                        ...p,
                        apellido: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="vc-campo">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={nuevoCliente.telefono}
                    onChange={(e) =>
                      setNuevoCliente((p) => ({
                        ...p,
                        telefono: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="vc-modal-footer">
                <button
                  type="button"
                  className="vc-btn-cancelar"
                  onClick={() => setModalClienteAbierto(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="vc-btn-guardar"
                  disabled={guardandoCliente}
                >
                  {guardandoCliente ? "Guardando..." : "Guardar y elegir"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VentaCaja;