import { useState, useRef, useEffect, useCallback } from "react";
import "./VentaCaja.css";

function VentaCaja({
  clientes = [],
  empleados = [],
  productos = [],
  setProductos,
  onVolver,
}) {
  // =====================================================
  // ESTADOS DE CAJA Y MOVIMIENTOS
  // =====================================================
  const [cajas, setCajas] = useState([]);
  const [movimientosCaja, setMovimientosCaja] = useState([]);
  const [codigoCajaApertura, setCodigoCajaApertura] = useState("");
  const [empleadoCajaApertura, setEmpleadoCajaApertura] = useState("");
  const [saldoInicialInput, setSaldoInicialInput] = useState("");
  const [saldoFinalCierreInput, setSaldoFinalCierreInput] = useState("");

  // Movimiento manual opcional
  const [mostrarMovManual, setMostrarMovManual] = useState(false);
  const [codMovManual, setCodMovManual] = useState("");
  const [tipoMovManual, setTipoMovManual] = useState("INGRESO");
  const [descMovManual, setDescMovManual] = useState("");
  const [montoMovManual, setMontoMovManual] = useState("");

  // =====================================================
  // ESTADOS DEL FORMULARIO DE VENTA Y COMPROBANTE
  // =====================================================
  const [ventas, setVentas] = useState([]);
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo"
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const [ventaParaImprimir, setVentaParaImprimir] = useState(null);

  const [codigo, setCodigo] = useState("");
  const [cliente, setCliente] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [tipoComprobante, setTipoComprobante] = useState("TICKET");
  const [numeroComprobante, setNumeroComprobante] = useState("");
  const [estado, setEstado] = useState("COMPLETADA");
  const [totalVenta, setTotalVenta] = useState(0);

  const [detalles, setDetalles] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState("");
  const [cantidadDetalle, setCantidadDetalle] = useState("");

  const [errores, setErrores] = useState({});
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const mostrarMensaje = useCallback((texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  }, []);

  // =====================================================
  // REFERENCIAS Y CONTROL DE FOCO
  // =====================================================
  const codigoRef = useRef(null);
  const clienteRef = useRef(null);
  const empleadoRef = useRef(null);
  const numComprobanteRef = useRef(null);
  const productoRef = useRef(null);
  const cantidadRef = useRef(null);
  const bloqueandoFocoRef = useRef(false);

  const formularioActivo = modo === "nuevo";

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // Caja abierta actual (si existe)
  const cajaAbierta =
    cajas.find((c) => String(c.estado || "").toUpperCase() === "ABIERTA") || null;

  const enfocarSinChoque = (ref) => {
    bloqueandoFocoRef.current = true;
    setTimeout(() => {
      ref.current?.focus();
      setTimeout(() => {
        bloqueandoFocoRef.current = false;
      }, 50);
    }, 0);
  };

  // =====================================================
  // CARGA INICIAL DESDE EL SERVIDOR
  // =====================================================
  const refrescarDatos = useCallback(async () => {
    try {
      const [resCajas, resMovs, resVentas] = await Promise.all([
        fetch("http://localhost:5000/api/caja"),
        fetch("http://localhost:5000/api/movimientos-caja"),
        fetch("http://localhost:5000/api/ventas"),
      ]);

      if (resCajas.ok) {
        setCajas(await resCajas.json());
      }
      if (resMovs.ok) {
        setMovimientosCaja(await resMovs.json());
      }
      if (resVentas.ok) {
        setVentas(await resVentas.json());
      }

      if (typeof setProductos === "function") {
        const resProds = await fetch("http://localhost:5000/api/productos");
        if (resProds.ok) {
          setProductos(await resProds.json());
        }
      }
    } catch (error) {
      console.error("Error al cargar datos de ventas y caja:", error);
    }
  }, [setProductos]);

  useEffect(() => {
    refrescarDatos();
  }, [refrescarDatos]);

  // =====================================================
  // OPERACIONES DE CAJA (ABRIR / CERRAR / MOVIMIENTO)
  // =====================================================
  const abrirCaja = async (e) => {
    e.preventDefault();

    if (cajaAbierta) {
      mostrarMensaje(`Ya existe una caja abierta (${cajaAbierta.codigo}).`, "error");
      return;
    }

    const cod = codigoCajaApertura.trim().toUpperCase();
    const monto = Number(saldoInicialInput);

    if (!cod || cod.length > 10) {
      mostrarMensaje("Ingrese un código de caja válido (máx. 10 caracteres).", "error");
      return;
    }
    if (!empleadoCajaApertura) {
      mostrarMensaje("Seleccione un empleado responsable para abrir la caja.", "error");
      return;
    }
    if (saldoInicialInput === "" || isNaN(monto) || monto < 0) {
      mostrarMensaje("Ingrese un saldo inicial válido (0 o mayor).", "error");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/caja/abrir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: cod,
          empleado: empleadoCajaApertura,
          saldoInicial: monto,
        }),
      });

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "No se pudo abrir la caja.", "error");
        return;
      }

      setCodigoCajaApertura("");
      setEmpleadoCajaApertura("");
      setSaldoInicialInput("");
      mostrarMensaje(`Caja ${cod} abierta correctamente.`, "exito");
      await refrescarDatos();
    } catch (error) {
      console.error("Error al abrir caja:", error);
      mostrarMensaje("Error de conexión al abrir la caja.", "error");
    }
  };

  const cerrarCaja = async () => {
    if (!cajaAbierta) {
      mostrarMensaje("No hay ninguna caja abierta para cerrar.", "error");
      return;
    }

    const bodyPayload = {};
    if (saldoFinalCierreInput !== "") {
      const montoCierre = Number(saldoFinalCierreInput);
      if (isNaN(montoCierre) || montoCierre < 0) {
        mostrarMensaje("El saldo final de cierre debe ser un número mayor o igual a 0.", "error");
        return;
      }
      bodyPayload.saldoFinal = montoCierre;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/caja/${encodeURIComponent(cajaAbierta.codigo)}/cerrar`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyPayload),
        }
      );

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "No se pudo cerrar la caja.", "error");
        return;
      }

      setSaldoFinalCierreInput("");
      mostrarMensaje(`Caja ${cajaAbierta.codigo} cerrada correctamente.`, "exito");
      await refrescarDatos();
    } catch (error) {
      console.error("Error al cerrar caja:", error);
      mostrarMensaje("Error de conexión al cerrar la caja.", "error");
    }
  };

  const registrarMovimientoManual = async (e) => {
    e.preventDefault();

    if (!cajaAbierta) {
      mostrarMensaje("Debe haber una caja ABIERTA para registrar movimientos.", "error");
      return;
    }

    const montoNum = Number(montoMovManual);
    if (!codMovManual.trim() || !descMovManual.trim() || isNaN(montoNum) || montoNum <= 0) {
      mostrarMensaje("Complete código, descripción y monto mayor a 0.", "error");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/movimientos-caja", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: codMovManual.trim().toUpperCase(),
          caja: cajaAbierta.codigo,
          tipoMovimiento: tipoMovManual,
          descripcion: descMovManual.trim(),
          monto: montoNum,
        }),
      });

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "No se pudo registrar el movimiento.", "error");
        return;
      }

      setCodMovManual("");
      setDescMovManual("");
      setMontoMovManual("");
      setMostrarMovManual(false);
      mostrarMensaje("Movimiento de caja registrado correctamente.", "exito");
      await refrescarDatos();
    } catch (error) {
      console.error("Error al registrar movimiento:", error);
      mostrarMensaje("Error de conexión al registrar movimiento.", "error");
    }
  };

  // =====================================================
  // VALIDACIONES Y CÁLCULOS DE VENTA
  // =====================================================
  const codigoExiste = (valor) => {
    return ventas.some(
      (v) =>
        String(v.codigo || "").toUpperCase().trim() ===
        String(valor || "").toUpperCase().trim()
    );
  };

  const manejarCodigo = (e) => {
    const valor = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";

    if (!codigo.trim()) {
      mensaje = "El código de venta es obligatorio.";
    } else if (codigo.length > 10) {
      mensaje = "El código de venta no puede superar 10 caracteres.";
    } else if (codigoExiste(codigo)) {
      mensaje = `El código de venta "${codigo}" ya existe.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      enfocarSinChoque(codigoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarClienteParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarCodigoParaMover()) return false;

    if (!cliente) {
      setErrores((prev) => ({ ...prev, cliente: "Debe seleccionar un cliente." }));
      enfocarSinChoque(clienteRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, cliente: "" }));
    return true;
  };

  const validarEmpleadoParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarClienteParaMover()) return false;

    if (!empleado) {
      setErrores((prev) => ({ ...prev, empleado: "Debe seleccionar un empleado." }));
      enfocarSinChoque(empleadoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, empleado: "" }));
    return true;
  };

  const validarComprobanteParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarEmpleadoParaMover()) return false;

    if (!numeroComprobante.trim()) {
      setErrores((prev) => ({
        ...prev,
        numeroComprobante: "Debe ingresar el número de comprobante.",
      }));
      enfocarSinChoque(numComprobanteRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, numeroComprobante: "" }));
    return true;
  };

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo || bloqueandoFocoRef.current) return;
    if (e.target.closest("button, input, select, textarea")) return;

    const activo = document.activeElement;
    if (activo === codigoRef.current) validarCodigoParaMover();
    else if (activo === clienteRef.current) validarClienteParaMover();
    else if (activo === empleadoRef.current) validarEmpleadoParaMover();
    else if (activo === numComprobanteRef.current) validarComprobanteParaMover();
  };

  const manejarIntentoCambio = (e, validadorPrevio) => {
    if (!formularioActivo) return;
    if (bloqueandoFocoRef.current) {
      e.preventDefault();
      return;
    }
    if (!validadorPrevio()) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const manejarTecla = (e, validador, siguienteRef) => {
    if (e.key === "Tab" || e.key === "Enter") {
      if (!validador()) {
        e.preventDefault();
      } else if (e.key === "Enter") {
        e.preventDefault();
        setTimeout(() => siguienteRef?.current?.focus(), 0);
      }
    }
  };

  const recalcularTotal = (lista) => {
    const suma = lista.reduce((acc, item) => acc + Number(item.subtotal || 0), 0);
    setTotalVenta(Number(suma.toFixed(2)));
  };

  const agregarDetalle = () => {
    if (!formularioActivo) return;

    if (!productoDetalle) {
      setErrores((prev) => ({ ...prev, producto: "Seleccione un producto." }));
      enfocarSinChoque(productoRef);
      return;
    }

    const cant = Number(cantidadDetalle);
    if (!cantidadDetalle || !Number.isInteger(cant) || cant <= 0) {
      setErrores((prev) => ({
        ...prev,
        cantidad: "Ingrese una cantidad entera mayor a 0.",
      }));
      enfocarSinChoque(cantidadRef);
      return;
    }

    const prodObj = productos.find((p) => p.codigo === productoDetalle);
    if (!prodObj) {
      mostrarMensaje("Producto no encontrado.", "error");
      return;
    }

    const stockDisp = Number(prodObj.stock ?? 0);
    const yaEnDetalle = detalles.find((d) => d.producto === productoDetalle);
    const cantidadTotalSolicitada =
      (yaEnDetalle ? Number(yaEnDetalle.cantidad) : 0) + cant;

    if (stockDisp < cantidadTotalSolicitada) {
      setErrores((prev) => ({
        ...prev,
        cantidad: `Stock insuficiente (Disponible: ${stockDisp}).`,
      }));
      enfocarSinChoque(cantidadRef);
      return;
    }

    const precioUnit = Number(prodObj.precio ?? prodObj.precioVenta ?? 0);
    let nuevaLista;

    if (yaEnDetalle) {
      nuevaLista = detalles.map((d) => {
        if (d.producto !== productoDetalle) return d;
        const nuevaCant = Number(d.cantidad) + cant;
        return {
          ...d,
          cantidad: nuevaCant,
          subtotal: Number((nuevaCant * precioUnit).toFixed(2)),
        };
      });
    } else {
      nuevaLista = [
        ...detalles,
        {
          idDetalle: `${codigo || "VTA"}-${Date.now()}`,
          producto: prodObj.codigo,
          nombreProducto: prodObj.nombre,
          cantidad: cant,
          precioUnitario: precioUnit,
          subtotal: Number((cant * precioUnit).toFixed(2)),
        },
      ];
    }

    setDetalles(nuevaLista);
    recalcularTotal(nuevaLista);
    setProductoDetalle("");
    setCantidadDetalle("");
    setErrores((prev) => ({ ...prev, producto: "", cantidad: "" }));
    enfocarSinChoque(productoRef);
  };

  const eliminarDetalle = (indexEliminar) => {
    const nuevaLista = detalles.filter((_, idx) => idx !== indexEliminar);
    setDetalles(nuevaLista);
    recalcularTotal(nuevaLista);
  };

  // =====================================================
  // CRUD, NAVEGACIÓN E IMPRESIÓN DE COMPROBANTE
  // =====================================================
  const limpiarFormulario = () => {
    setCodigo("");
    setCliente("");
    setEmpleado(cajaAbierta?.empleado || "");
    setTipoComprobante("TICKET");
    setNumeroComprobante("");
    setEstado("COMPLETADA");
    setTotalVenta(0);
    setDetalles([]);
    setProductoDetalle("");
    setCantidadDetalle("");
    setIndiceSeleccionado(-1);
    setErrores({});
  };

  const nuevaVenta = () => {
    if (!cajaAbierta) {
      mostrarMensaje("Debe abrir una caja antes de registrar una nueva venta.", "error");
      return;
    }

    limpiarFormulario();
    setEmpleado(cajaAbierta.empleado || "");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const cargarVenta = (indice) => {
    if (formularioActivo) {
      mostrarMensaje("Guarde o deshaga la venta actual antes de consultar otra.", "error");
      return;
    }
    if (indice < 0 || indice >= ventas.length) return;

    const v = ventas[indice];
    setCodigo(v.codigo || "");
    setCliente(v.cliente || "");
    setEmpleado(v.empleado || "");
    setTipoComprobante(v.tipoComprobante || "TICKET");
    setNumeroComprobante(v.numeroComprobante || "");
    setEstado(v.estado || "COMPLETADA");
    setTotalVenta(Number(v.totalVenta || 0));
    setDetalles(v.detalles || []);
    setProductoDetalle("");
    setCantidadDetalle("");
    setIndiceSeleccionado(indice);
    setErrores({});
    setModo("consulta");
  };

  const deshacer = () => {
    setErrores({});
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }
    mostrarMensaje("No hay cambios pendientes para deshacer.", "error");
  };

  const guardarVenta = async (e) => {
    if (e) e.preventDefault();

    if (!cajaAbierta) {
      mostrarMensaje("No hay una caja ABIERTA para registrar la venta.", "error");
      return;
    }

    if (!validarCodigoParaMover()) return;
    if (!validarClienteParaMover()) return;
    if (!validarEmpleadoParaMover()) return;
    if (!validarComprobanteParaMover()) return;

    if (detalles.length === 0) {
      mostrarMensaje("Debe agregar al menos un producto a la venta.", "error");
      enfocarSinChoque(productoRef);
      return;
    }

    const payload = {
      codigo: codigo.trim().toUpperCase(),
      cliente,
      empleado,
      caja: cajaAbierta.codigo,
      tipoComprobante,
      numeroComprobante: numeroComprobante.trim().toUpperCase(),
      detalles: detalles.map((d) => ({
        producto: d.producto,
        cantidad: Number(d.cantidad),
        precioUnitario: Number(d.precioUnitario),
      })),
    };

    try {
      const res = await fetch("http://localhost:5000/api/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "Error al registrar la venta.", "error");
        return;
      }

      mostrarMensaje(
        datos.mensaje || "Venta registrada, comprobante emitido y caja actualizada.",
        "exito"
      );
      limpiarFormulario();
      setModo("consulta");
      await refrescarDatos();
    } catch (error) {
      console.error("Error al guardar venta:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const anularVenta = async () => {
    if (indiceSeleccionado === -1) {
      mostrarMensaje("Seleccione una venta de la lista para anular.", "error");
      return;
    }

    const ventaActual = ventas[indiceSeleccionado];
    if (ventaActual.estado === "ANULADA") {
      mostrarMensaje("Esta venta ya se encuentra ANULADA.", "error");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/ventas/${encodeURIComponent(ventaActual.codigo)}/anular`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
        }
      );

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        mostrarMensaje(datos.mensaje || "No se pudo anular la venta.", "error");
        return;
      }

      mostrarMensaje(datos.mensaje || "Venta anulada y stock reintegrado.", "exito");
      setEstado("ANULADA");
      await refrescarDatos();
    } catch (error) {
      console.error("Error al anular venta:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const primero = () => ventas.length > 0 && cargarVenta(0);
  const anterior = () => indiceSeleccionado > 0 && cargarVenta(indiceSeleccionado - 1);
  const siguiente = () =>
    indiceSeleccionado >= 0 &&
    indiceSeleccionado < ventas.length - 1 &&
    cargarVenta(indiceSeleccionado + 1);
  const ultimo = () => ventas.length > 0 && cargarVenta(ventas.length - 1);

  const imprimirComprobanteVenta = (ventaObj, index = -1) => {
    if (!ventaObj) return;
    if (index >= 0) {
      cargarVenta(index);
    }
    setVentaParaImprimir(ventaObj);
    setTimeout(() => {
      window.print();
    }, 120);
  };

  const imprimir = () => {
    const objetivo =
      indiceSeleccionado >= 0 ? ventas[indiceSeleccionado] : ventas[0] || null;

    if (!objetivo) {
      mostrarMensaje("No hay ninguna venta registrada para imprimir.", "error");
      return;
    }

    imprimirComprobanteVenta(objetivo, indiceSeleccionado >= 0 ? indiceSeleccionado : 0);
  };

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay una venta en curso sin guardar. ¿Desea salir de todas formas?"
      );
      if (!confirmar) return;
    }
    if (onVolver) onVolver();
  };

  const formatoGs = (valor) =>
    Number(valor || 0).toLocaleString("es-PY", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  return (
    <div className="venta-caja-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Librería Ciclo</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Ventas y Caja</p>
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

      {/* PANEL DE CONTROL DE CAJA */}
      <div className="caja-panel">
        <div className="caja-cabecera">
          <div>
            <h3>Control de Caja</h3>
            <p className="caja-subtitulo">
              {cajaAbierta
                ? `Caja activa: ${cajaAbierta.codigo} · Apertura: ${cajaAbierta.fechaApertura}`
                : "No hay ninguna caja abierta actualmente. Abra una caja para operar ventas."}
            </p>
          </div>
          <span className={`estado-caja ${cajaAbierta ? "abierta" : "cerrada"}`}>
            {cajaAbierta ? "ABIERTA" : "CERRADA"}
          </span>
        </div>

        <div className="caja-resumen-grid">
          <div className="caja-kpi">
            <span>Saldo Inicial</span>
            <strong>{formatoGs(cajaAbierta?.saldoInicial)} Gs.</strong>
          </div>
          <div className="caja-kpi ingreso">
            <span>Total Ingresos</span>
            <strong>+{formatoGs(cajaAbierta?.totalIngresos)} Gs.</strong>
          </div>
          <div className="caja-kpi egreso">
            <span>Total Egresos</span>
            <strong>-{formatoGs(cajaAbierta?.totalEgresos)} Gs.</strong>
          </div>
          <div className="caja-kpi destacado">
            <span>Saldo Calculado</span>
            <strong>{formatoGs(cajaAbierta?.saldoCalculado)} Gs.</strong>
          </div>
        </div>

        {!cajaAbierta ? (
          <form className="caja-acciones-form" onSubmit={abrirCaja}>
            <div className="form-group">
              <label htmlFor="cod-caja-abrir">Código de Caja</label>
              <input
                id="cod-caja-abrir"
                type="text"
                maxLength={10}
                placeholder="Ej: CAJ001"
                value={codigoCajaApertura}
                onChange={(e) =>
                  setCodigoCajaApertura(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                  )
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="emp-caja-abrir">Cajero / Responsable</label>
              <select
                id="emp-caja-abrir"
                value={empleadoCajaApertura}
                onChange={(e) => setEmpleadoCajaApertura(e.target.value)}
              >
                <option value="">Seleccione empleado</option>
                {empleados.map((emp) => (
                  <option key={emp.codigo} value={emp.codigo}>
                    {emp.codigo} - {emp.nombre} {emp.apellido || ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="saldo-inicial-caja">Saldo Inicial (Gs.)</label>
              <input
                id="saldo-inicial-caja"
                type="number"
                min="0"
                step="0.01"
                placeholder="Ej: 100000"
                value={saldoInicialInput}
                onChange={(e) => setSaldoInicialInput(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-caja-abrir">
              <span className="material-symbols-outlined">lock_open</span> Abrir Caja
            </button>
          </form>
        ) : (
          <div className="caja-cerrar-barra">
            <div className="form-group">
              <label htmlFor="saldo-final-cierre">
                Monto Contado al Cierre (Opcional, por defecto: {formatoGs(cajaAbierta.saldoCalculado)} Gs.)
              </label>
              <input
                id="saldo-final-cierre"
                type="number"
                min="0"
                step="0.01"
                placeholder={String(cajaAbierta.saldoCalculado ?? 0)}
                value={saldoFinalCierreInput}
                onChange={(e) => setSaldoFinalCierreInput(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="btn-secundario"
              onClick={() => setMostrarMovManual((prev) => !prev)}
            >
              <span className="material-symbols-outlined">swap_horiz</span>{" "}
              {mostrarMovManual ? "Ocultar Movimiento" : "Ingreso / Egreso Manual"}
            </button>

            <button type="button" className="btn-caja-cerrar" onClick={cerrarCaja}>
              <span className="material-symbols-outlined">lock</span> Cerrar Caja
            </button>
          </div>
        )}

        {cajaAbierta && mostrarMovManual && (
          <form className="mov-manual-form" onSubmit={registrarMovimientoManual}>
            <div className="form-group">
              <label>Cód. Mov.</label>
              <input
                type="text"
                maxLength={15}
                placeholder="Ej: MOV001"
                value={codMovManual}
                onChange={(e) =>
                  setCodMovManual(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
                }
              />
            </div>
            <div className="form-group">
              <label>Tipo</label>
              <select
                value={tipoMovManual}
                onChange={(e) => setTipoMovManual(e.target.value)}
              >
                <option value="INGRESO">INGRESO</option>
                <option value="EGRESO">EGRESO</option>
              </select>
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <input
                type="text"
                maxLength={150}
                placeholder="Ej: Pago de servicio / Refuerzo"
                value={descMovManual}
                onChange={(e) => setDescMovManual(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Monto (Gs.)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                placeholder="Ej: 25000"
                value={montoMovManual}
                onChange={(e) => setMontoMovManual(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-caja-abrir">
              <span className="material-symbols-outlined">check</span> Registrar
            </button>
          </form>
        )}
      </div>

      {/* FORMULARIO DE VENTA Y COMPROBANTE */}
      <div className="venta-formulario">
        <h2>Registro de Ventas y Comprobantes</h2>

        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        <form onSubmit={guardarVenta}>
          <div className="form-grid">
            {/* CÓDIGO DE VENTA */}
            <div className="form-group">
              <label htmlFor="codigo-venta">Código de Venta</label>
              <input
                id="codigo-venta"
                ref={codigoRef}
                type="text"
                maxLength={10}
                value={codigo}
                disabled={!formularioActivo}
                placeholder="Ej: VTA0000001"
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, clienteRef)}
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && <small className="contador">{codigo.length}/10</small>}
            </div>

            {/* CLIENTE */}
            <div className="form-group">
              <label htmlFor="cliente-venta">Cliente</label>
              <select
                id="cliente-venta"
                ref={clienteRef}
                value={cliente}
                disabled={!formularioActivo}
                onChange={(e) => {
                  setCliente(e.target.value);
                  setErrores((prev) => ({ ...prev, cliente: "" }));
                }}
                onBlur={validarClienteParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCodigoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarClienteParaMover, empleadoRef)}
                className={errores.cliente ? "campo-error" : ""}
              >
                <option value="">Seleccione un cliente</option>
                {clientes.map((c) => (
                  <option key={c.codigo} value={c.codigo}>
                    {c.codigo} - {c.nombre} {c.apellido || ""}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.cliente && (
                <small className="error">⚠ {errores.cliente}</small>
              )}
            </div>

            {/* EMPLEADO */}
            <div className="form-group">
              <label htmlFor="empleado-venta">Empleado / Cajero</label>
              <select
                id="empleado-venta"
                ref={empleadoRef}
                value={empleado}
                disabled={!formularioActivo}
                onChange={(e) => {
                  setEmpleado(e.target.value);
                  setErrores((prev) => ({ ...prev, empleado: "" }));
                }}
                onBlur={validarEmpleadoParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarClienteParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarEmpleadoParaMover, numComprobanteRef)}
                className={errores.empleado ? "campo-error" : ""}
              >
                <option value="">Seleccione un empleado</option>
                {empleados.map((emp) => (
                  <option key={emp.codigo} value={emp.codigo}>
                    {emp.codigo} - {emp.nombre} {emp.apellido || ""}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.empleado && (
                <small className="error">⚠ {errores.empleado}</small>
              )}
            </div>

            {/* TIPO DE COMPROBANTE */}
            <div className="form-group">
              <label htmlFor="tipo-comprobante">Tipo de Comprobante</label>
              <select
                id="tipo-comprobante"
                value={tipoComprobante}
                disabled={!formularioActivo}
                onChange={(e) => setTipoComprobante(e.target.value)}
                onMouseDown={(e) => manejarIntentoCambio(e, validarEmpleadoParaMover)}
              >
                <option value="TICKET">TICKET</option>
                <option value="FACTURA">FACTURA</option>
              </select>
            </div>

            {/* NÚMERO DE COMPROBANTE */}
            <div className="form-group">
              <label htmlFor="numero-comprobante">Número de Comprobante</label>
              <input
                id="numero-comprobante"
                ref={numComprobanteRef}
                type="text"
                maxLength={50}
                value={numeroComprobante}
                disabled={!formularioActivo}
                placeholder="Ej: 001-001-0000123"
                onChange={(e) => {
                  setNumeroComprobante(e.target.value.toUpperCase());
                  setErrores((prev) => ({ ...prev, numeroComprobante: "" }));
                }}
                onBlur={validarComprobanteParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarEmpleadoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarComprobanteParaMover, productoRef)}
                className={errores.numeroComprobante ? "campo-error" : ""}
              />
              {formularioActivo && errores.numeroComprobante && (
                <small className="error">⚠ {errores.numeroComprobante}</small>
              )}
            </div>

            {/* TOTAL Y ESTADO */}
            <div className="form-group">
              <label>Total de Venta (Gs.) · Estado: {estado}</label>
              <input type="text" value={`${formatoGs(totalVenta)} Gs.`} disabled />
            </div>
          </div>

          {/* DETALLE DE VENTA */}
          <div className="detalle-section">
            <h3>Detalle de Venta (Productos)</h3>

            <div className="detalle-form">
              <div className="form-group">
                <label htmlFor="prod-venta">Producto</label>
                <select
                  id="prod-venta"
                  ref={productoRef}
                  value={productoDetalle}
                  disabled={!formularioActivo}
                  onChange={(e) => {
                    setProductoDetalle(e.target.value);
                    setErrores((prev) => ({ ...prev, producto: "" }));
                  }}
                  onMouseDown={(e) => manejarIntentoCambio(e, validarComprobanteParaMover)}
                  onKeyDown={(e) => manejarTecla(e, () => true, cantidadRef)}
                  className={errores.producto ? "campo-error" : ""}
                >
                  <option value="">Seleccione un producto</option>
                  {productos
                    .filter((p) => p.estado === "Sí")
                    .map((p) => {
                      const precio = p.precio ?? p.precioVenta ?? 0;
                      const stock = p.stock ?? 0;
                      return (
                        <option key={p.codigo} value={p.codigo}>
                          {p.codigo} - {p.nombre} ({formatoGs(precio)} Gs. · Stock: {stock})
                        </option>
                      );
                    })}
                </select>
                {formularioActivo && errores.producto && (
                  <small className="error">⚠ {errores.producto}</small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="cant-venta">Cantidad</label>
                <input
                  id="cant-venta"
                  ref={cantidadRef}
                  type="number"
                  min="1"
                  step="1"
                  value={cantidadDetalle}
                  disabled={!formularioActivo}
                  placeholder="Ej: 2"
                  onChange={(e) => {
                    setCantidadDetalle(e.target.value);
                    setErrores((prev) => ({ ...prev, cantidad: "" }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      agregarDetalle();
                    }
                  }}
                  className={errores.cantidad ? "campo-error" : ""}
                />
                {formularioActivo && errores.cantidad && (
                  <small className="error">⚠ {errores.cantidad}</small>
                )}
              </div>

              <div className="detalle-boton">
                <button
                  type="button"
                  onClick={agregarDetalle}
                  disabled={!formularioActivo}
                >
                  <span className="material-symbols-outlined">add_shopping_cart</span> Agregar
                </button>
              </div>
            </div>

            {detalles.length === 0 ? (
              <p className="sin-detalles">No hay productos agregados a la venta.</p>
            ) : (
              <div className="tabla-detalle">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Producto</th>
                      <th>Cant.</th>
                      <th>Precio Unit. (Gs.)</th>
                      <th>Subtotal (Gs.)</th>
                      {formularioActivo && <th>Acción</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {detalles.map((d, idx) => (
                      <tr key={d.idDetalle || idx}>
                        <td>{idx + 1}</td>
                        <td>
                          {d.producto} - {d.nombreProducto}
                        </td>
                        <td>{d.cantidad}</td>
                        <td>{formatoGs(d.precioUnitario)}</td>
                        <td>{formatoGs(d.subtotal)}</td>
                        {formularioActivo && (
                          <td>
                            <button
                              type="button"
                              className="btn-eliminar"
                              onClick={() => eliminarDetalle(idx)}
                            >
                              Quitar
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </form>
      </div>

      {/* NAVEGACIÓN */}
      <div className="botones-navegacion">
        <button
          type="button"
          onClick={primero}
          disabled={ventas.length === 0 || indiceSeleccionado === 0}
        >
          <span className="material-symbols-outlined">first_page</span> Primero
        </button>
        <button
          type="button"
          onClick={anterior}
          disabled={indiceSeleccionado <= 0}
        >
          <span className="material-symbols-outlined">navigate_before</span> Anterior
        </button>
        <button
          type="button"
          onClick={siguiente}
          disabled={indiceSeleccionado === -1 || indiceSeleccionado >= ventas.length - 1}
        >
          Siguiente <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={ventas.length === 0 || indiceSeleccionado === ventas.length - 1}
        >
          Último <span className="material-symbols-outlined">last_page</span>
        </button>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button
          type="button"
          onClick={nuevaVenta}
          disabled={formularioActivo || !cajaAbierta}
        >
          <span className="material-symbols-outlined">point_of_sale</span> Nueva Venta
        </button>
        <button type="button" onClick={guardarVenta} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">save</span> Confirmar Venta
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button
          type="button"
          onClick={anularVenta}
          disabled={
            indiceSeleccionado === -1 ||
            formularioActivo ||
            ventas[indiceSeleccionado]?.estado === "ANULADA"
          }
        >
          <span className="material-symbols-outlined">cancel</span> Anular Venta
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO DE VENTAS */}
      <div className="venta-listado">
        <h3>Ventas Registradas y Comprobantes</h3>

        {ventas.length === 0 ? (
          <p className="sin-registros">No hay ventas registradas todavía.</p>
        ) : (
          <div className="tabla-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Comprobante</th>
                  <th>Total (Gs.)</th>
                  <th>Estado</th>
                  <th>Imprimir</th>
                </tr>
              </thead>
              <tbody>
                {ventas.map((v, index) => (
                  <tr
                    key={v.codigo || index}
                    className={indiceSeleccionado === index ? "fila-seleccionada" : ""}
                    onClick={() => cargarVenta(index)}
                  >
                    <td>{index + 1}</td>
                    <td>{v.codigo}</td>
                    <td>{v.fechaVenta || "-"}</td>
                    <td>{v.nombreCliente || v.cliente}</td>
                    <td>
                      {v.tipoComprobante
                        ? `${v.tipoComprobante} ${v.numeroComprobante || ""}`
                        : "-"}
                    </td>
                    <td>{formatoGs(v.totalVenta)}</td>
                    <td>
                      <span className={`estado-venta ${String(v.estado || "").toLowerCase()}`}>
                        {v.estado}
                      </span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn-imprimir-fila"
                        onClick={() => imprimirComprobanteVenta(v, index)}
                        title="Imprimir comprobante"
                      >
                        <span className="material-symbols-outlined">print</span> Imprimir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* VISTA PREVIA / TICKET DE PAPEL PARA IMPRESIÓN */}
        {ventaParaImprimir && (
          <div className="ticket-impresion-wrapper">
            <div className="ticket-acciones-no-print">
              <button
                type="button"
                className="btn-caja-abrir"
                onClick={() => window.print()}
              >
                <span className="material-symbols-outlined">print</span> Imprimir Ticket
              </button>
              <button
                type="button"
                className="btn-secundario"
                onClick={() => setVentaParaImprimir(null)}
              >
                Cerrar
              </button>
            </div>

            <div className="ticket-papel">
              <div className="ticket-cabecera-centrada">
                <div className="ticket-negocio">SGCL · LIBRERÍA CICLO</div>
                <div className="ticket-sucursal">Potrero Guazú - Caazapá</div>
                <div className="ticket-cliente-linea">
                  Cliente: {ventaParaImprimir.nombreCliente || ventaParaImprimir.cliente}
                </div>
              </div>

              <div className="ticket-fila-doble ticket-espaciado-top">
                <span>
                  {ventaParaImprimir.tipoComprobante || "Ticket"} N°{" "}
                  {ventaParaImprimir.numeroComprobante || ventaParaImprimir.codigo}
                </span>
                <span>{ventaParaImprimir.fechaVenta || ""}</span>
              </div>

              <div className="ticket-fila-doble">
                <span>Venta: {ventaParaImprimir.codigo}</span>
                <span>Estado: {ventaParaImprimir.estado}</span>
              </div>

              <div className="ticket-items">
                {(ventaParaImprimir.detalles || []).map((item, i) => (
                  <div className="ticket-item-fila" key={item.idDetalle || i}>
                    <span className="ticket-item-desc">
                      {item.cantidad}x {item.nombreProducto || item.producto}
                    </span>
                    <span className="ticket-item-unit">a {formatoGs(item.precioUnitario)}</span>
                    <span className="ticket-item-moneda">Gs.</span>
                    <span className="ticket-item-sub">{formatoGs(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="ticket-total-bloque">
                <div className="ticket-guiones-total">----------------</div>
                <div className="ticket-total-linea">
                  <span className="ticket-total-label">Total :</span>
                  <span className="ticket-total-moneda">Gs.</span>
                  <span className="ticket-total-monto">
                    {formatoGs(ventaParaImprimir.totalVenta)}
                  </span>
                </div>
              </div>

              <div className="ticket-pie-info">
                <div>
                  Atendido por:{" "}
                  {ventaParaImprimir.nombreEmpleado || ventaParaImprimir.empleado}
                </div>
                <div className="ticket-datos-pie">
                  <div>
                    Comprobante: {ventaParaImprimir.idComprobante || ventaParaImprimir.codigo}
                  </div>
                  <div>¡Gracias por su compra!</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ÚLTIMOS MOVIMIENTOS DE CAJA */}
        <h3 className="subtitulo-movimientos">Últimos Movimientos de Caja</h3>
        {movimientosCaja.length === 0 ? (
          <p className="sin-registros">No hay movimientos de caja registrados.</p>
        ) : (
          <div className="tabla-container">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Caja</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th>Monto (Gs.)</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {movimientosCaja.slice(0, 15).map((m, idx) => (
                  <tr key={m.codigo || idx}>
                    <td>{m.codigo}</td>
                    <td>{m.caja}</td>
                    <td>
                      <span className={`tipo-mov ${String(m.tipoMovimiento || "").toLowerCase()}`}>
                        {m.tipoMovimiento}
                      </span>
                    </td>
                    <td>{m.descripcion}</td>
                    <td>{formatoGs(m.monto)}</td>
                    <td>{m.fechaMovimiento || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default VentaCaja;