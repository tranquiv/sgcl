import { useState, useRef, useEffect, useCallback } from "react";
import "./VentaCaja.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function VentaCaja({
  clientes = [],
  setClientes,
  distritos = [],
  empleados = [],
  productos = [],
  setProductos,
  pedidosCliente = [],
  onRecargarPedidos,
  onVolver,
}) {
  // =====================================================
  // ESTADOS DEL FORMULARIO DE VENTA Y COMPROBANTE
  // =====================================================
  const [ventas, setVentas] = useState([]);
  const [pedidosLocales, setPedidosLocales] = useState(pedidosCliente);
  const [clientesLocales, setClientesLocales] = useState(clientes);
  const [modo, setModo] = useState("consulta"); // "consulta" | "nuevo"
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const [ventaParaImprimir, setVentaParaImprimir] = useState(null);

  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [codigo, setCodigo] = useState("");
  const [pedidoClienteSeleccionado, setPedidoClienteSeleccionado] = useState("");
  const [cliente, setCliente] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [tipoComprobante, setTipoComprobante] = useState("TICKET");
  const [numeroComprobante, setNumeroComprobante] = useState("");
  const [formaPago, setFormaPago] = useState("EFECTIVO");
  const [estado, setEstado] = useState("COMPLETADA");
  const [totalVenta, setTotalVenta] = useState(0);

  const [detalles, setDetalles] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState("");
  const [cantidadDetalle, setCantidadDetalle] = useState("");

  // ESTADOS MODAL NUEVO CLIENTE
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
    distrito: "",
    estado: "Sí",
  });

  const [errores, setErrores] = useState({});
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  useEffect(() => {
    setClientesLocales(clientes);
  }, [clientes]);

  useEffect(() => {
    setPedidosLocales(pedidosCliente);
  }, [pedidosCliente]);

  const listaClientes =
    typeof setClientes === "function" ? clientes : clientesLocales;

  const listaPedidosCliente =
    pedidosCliente.length > 0 ? pedidosCliente : pedidosLocales;

  const pedidosPendientes = listaPedidosCliente.filter((p) => {
    const est = String(p.estado || "").toUpperCase();
    return est === "REGISTRADO" || est === "PARCIAL";
  });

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
  const pedidoClienteRef = useRef(null);
  const clienteRef = useRef(null);
  const empleadoRef = useRef(null);
  const tipoComprobanteRef = useRef(null);
  const numComprobanteRef = useRef(null);
  const formaPagoRef = useRef(null);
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
  const recargarPedidosInterno = useCallback(async () => {
    if (typeof onRecargarPedidos === "function") {
      await onRecargarPedidos();
      return;
    }
    try {
      const resPed = await fetch(`${API_URL}/api/pedidos-cliente`);
      if (resPed.ok) {
        setPedidosLocales(await resPed.json());
      }
    } catch (error) {
      console.error("Error al recargar pedidos de cliente:", error);
    }
  }, [onRecargarPedidos]);

  const refrescarDatos = useCallback(async () => {
    try {
      const resVentas = await fetch(`${API_URL}/api/ventas`);
      if (resVentas.ok) {
        setVentas(await resVentas.json());
      }

      if (typeof setProductos === "function") {
        const resProds = await fetch(`${API_URL}/api/productos`);
        if (resProds.ok) {
          setProductos(await resProds.json());
        }
      }

      await recargarPedidosInterno();
    } catch (error) {
      console.error("Error al cargar datos de ventas:", error);
    }
  }, [setProductos, recargarPedidosInterno]);

  useEffect(() => {
    refrescarDatos();
  }, [refrescarDatos]);

  // =====================================================
  // VINCULAR PEDIDO DE CLIENTE A LA VENTA
  // =====================================================
  const recalcularTotal = (lista) => {
    const suma = lista.reduce((acc, item) => acc + Number(item.subtotal || 0), 0);
    setTotalVenta(Number(suma.toFixed(2)));
  };

  const manejarSeleccionPedidoCliente = (codPedidoElegido) => {
    setPedidoClienteSeleccionado(codPedidoElegido);
    setErrores((prev) => ({ ...prev, cliente: "", empleado: "" }));

    if (!codPedidoElegido) {
      setDetalles([]);
      recalcularTotal([]);
      return;
    }

    const ped = listaPedidosCliente.find(
      (p) => String(p.codigo || "").toUpperCase() === String(codPedidoElegido).toUpperCase()
    );
    if (!ped) return;

    if (ped.cliente) {
      setCliente(ped.cliente);
      setBusquedaCliente("");
    }
    if (ped.empleado) {
      setEmpleado(ped.empleado);
    }

    const itemsPedido = Array.isArray(ped.detalles) ? ped.detalles : [];
    const detallesCargados = [];
    let huboAjusteStock = false;

    for (let i = 0; i < itemsPedido.length; i++) {
      const item = itemsPedido[i];
      const prodObj = productos.find(
        (p) => String(p.codigo) === String(item.producto)
      );
      const stockDisp = Number(prodObj?.stock ?? 0);
      const cantSolicitada = Number(item.cantidad || 0);

      if (!prodObj || prodObj.estado === "No" || stockDisp <= 0) {
        huboAjusteStock = true;
        continue;
      }

      const cantTomada = Math.min(cantSolicitada, stockDisp);
      if (cantTomada < cantSolicitada) {
        huboAjusteStock = true;
      }

      const precioUnit = Number(
        prodObj.precio ?? prodObj.precioVenta ?? item.precioUnitario ?? 0
      );

      detallesCargados.push({
        idDetalle: `${ped.codigo}-${item.producto}-${i}`,
        producto: prodObj.codigo,
        nombreProducto: prodObj.nombre || item.nombreProducto || prodObj.codigo,
        cantidad: cantTomada,
        precioUnitario: precioUnit,
        subtotal: Number((cantTomada * precioUnit).toFixed(2)),
      });
    }

    setDetalles(detallesCargados);
    recalcularTotal(detallesCargados);

    if (huboAjusteStock) {
      mostrarMensaje(
        `Pedido ${ped.codigo} cargado: algunas cantidades se ajustaron al stock disponible.`,
        "error"
      );
    } else if (detallesCargados.length > 0) {
      mostrarMensaje(
        `Pedido ${ped.codigo} vinculado con ${detallesCargados.length} producto(s).`,
        "exito"
      );
    }
  };

  // =====================================================
  // BÚSQUEDA DE CLIENTES POR NOMBRE O CI / CÓDIGO
  // =====================================================
  const clientesFiltrados = listaClientes.filter((c) => {
    if (!busquedaCliente.trim()) return true;
    const termino = busquedaCliente.trim().toLowerCase();
    const codigoCli = String(c.codigo || "").toLowerCase();
    const nombreCli = `${c.nombre || ""} ${c.apellido || ""}`.toLowerCase();
    const rucCli = String(c.ruc || "").toLowerCase();
    return (
      codigoCli.includes(termino) ||
      nombreCli.includes(termino) ||
      rucCli.includes(termino)
    );
  });

  // =====================================================
  // MODAL NUEVO CLIENTE RÁPIDO
  // =====================================================
  const abrirModalNuevoCliente = () => {
    const distritoPorDefecto =
      distritos.length > 0 ? distritos[0].codigo ?? distritos[0].id_distrito ?? "" : "";
    setErrorModalCliente("");
    setNuevoCliente({
      codigo: "",
      nombre: "",
      apellido: "",
      fechaNacimiento: "1995-01-01",
      fechaIngreso: new Date().toISOString().split("T")[0],
      telefono: "",
      correo: "",
      direccion: "",
      distrito: distritoPorDefecto,
      estado: "Sí",
    });
    setModalClienteAbierto(true);
  };

  const cerrarModalCliente = () => {
    if (guardandoCliente) return;
    setModalClienteAbierto(false);
    setErrorModalCliente("");
  };

  const handleCambioNuevoCliente = (campo, valor) => {
    setNuevoCliente((prev) => ({ ...prev, [campo]: valor }));
    if (errorModalCliente) setErrorModalCliente("");
  };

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
      distrito: nuevoCliente.distrito || "DST001",
      estado: nuevoCliente.estado || "Sí",
    };

    if (!payloadCliente.codigo) {
      setErrorModalCliente("Ingrese la Cédula / RUC / Código del cliente.");
      return;
    }
    if (!payloadCliente.nombre) {
      setErrorModalCliente("Ingrese el nombre del cliente.");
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
        setErrorModalCliente(datos.mensaje || "No se pudo registrar el cliente.");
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
      setErrores((prev) => ({ ...prev, cliente: "" }));
      setModalClienteAbierto(false);
      mostrarMensaje(
        `Cliente "${cliCreado.nombre} ${cliCreado.apellido || ""}" registrado y seleccionado.`
      );
    } catch (error) {
      console.error("Error al registrar cliente rápido:", error);
      setErrorModalCliente("Error de conexión con el servidor.");
    } finally {
      setGuardandoCliente(false);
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
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);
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

  const validarFormaPagoParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarComprobanteParaMover()) return false;

    if (!formaPago) {
      setErrores((prev) => ({
        ...prev,
        formaPago: "Debe seleccionar una forma de pago.",
      }));
      enfocarSinChoque(formaPagoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, formaPago: "" }));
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
    else if (activo === formaPagoRef.current) validarFormaPagoParaMover();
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
    setPedidoClienteSeleccionado("");
    setCliente("");
    setBusquedaCliente("");
    setEmpleado("");
    setTipoComprobante("TICKET");
    setNumeroComprobante("");
    setFormaPago("EFECTIVO");
    setEstado("COMPLETADA");
    setTotalVenta(0);
    setDetalles([]);
    setProductoDetalle("");
    setCantidadDetalle("");
    setIndiceSeleccionado(-1);
    setErrores({});
  };

  const nuevaVenta = () => {
    limpiarFormulario();
    setModo("nuevo");
    recargarPedidosInterno();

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
    setPedidoClienteSeleccionado(v.pedidoCliente || "");
    setCliente(v.cliente || "");
    setEmpleado(v.empleado || "");
    setTipoComprobante(v.tipoComprobante || "TICKET");
    setNumeroComprobante(v.numeroComprobante || "");
    setFormaPago(v.formaPago || "EFECTIVO");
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

    if (!validarCodigoParaMover()) return;
    if (!validarClienteParaMover()) return;
    if (!validarEmpleadoParaMover()) return;
    if (!validarComprobanteParaMover()) return;
    if (!validarFormaPagoParaMover()) return;

    if (detalles.length === 0) {
      mostrarMensaje("Debe agregar al menos un producto a la venta.", "error");
      enfocarSinChoque(productoRef);
      return;
    }

    const payload = {
      codigo: codigo.trim().toUpperCase(),
      cliente,
      empleado,
      pedidoCliente: pedidoClienteSeleccionado || null,
      tipoComprobante,
      numeroComprobante: numeroComprobante.trim().toUpperCase(),
      formaPago,
      detalles: detalles.map((d) => ({
        producto: d.producto,
        cantidad: Number(d.cantidad),
        precioUnitario: Number(d.precioUnitario),
      })),
    };

    try {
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

      const avisoEstadoPedido = datos.estadoPedido
        ? ` · Pedido ${payload.pedidoCliente}: ${datos.estadoPedido}`
        : "";

      mostrarMensaje(
        (datos.mensaje || "Venta registrada y comprobante emitido correctamente.") +
          avisoEstadoPedido,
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
        `${API_URL}/api/ventas/${encodeURIComponent(ventaActual.codigo)}/anular`,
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
    }, 140);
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

  const obtenerDatosClienteFactura = (v) => {
    const encontrado = listaClientes.find(
      (c) => String(c.codigo) === String(v?.cliente || "")
    );
    const nombreCompleto =
      v?.nombreCliente ||
      (encontrado
        ? `${encontrado.nombre || ""} ${encontrado.apellido || ""}`.trim()
        : v?.cliente || "-");

    return {
      nombreRazon: nombreCompleto,
      ruc: v?.rucCliente || encontrado?.codigo || v?.cliente || "-",
      direccion: v?.direccionCliente || encontrado?.direccion || "-",
    };
  };

  const esFacturaImpresion =
    String(ventaParaImprimir?.tipoComprobante || "").toUpperCase() === "FACTURA";

  const totalFacturaNum = Number(ventaParaImprimir?.totalVenta || 0);
  const iva10Factura = Math.round(totalFacturaNum / 11);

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
          <p>Ventas y Comprobantes</p>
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
                onKeyDown={(e) =>
                  manejarTecla(e, validarCodigoParaMover, pedidoClienteRef)
                }
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && <small className="contador">{codigo.length}/10</small>}
            </div>

            {/* PEDIDO DE CLIENTE ASOCIADO (OPCIONAL) */}
            <div className="form-group">
              <label htmlFor="pedido-cliente-venta">Pedido de Cliente (Opcional)</label>
              <select
                id="pedido-cliente-venta"
                ref={pedidoClienteRef}
                value={pedidoClienteSeleccionado}
                disabled={!formularioActivo}
                onChange={(e) => manejarSeleccionPedidoCliente(e.target.value)}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCodigoParaMover)}
                onKeyDown={(e) => manejarTecla(e, () => true, clienteRef)}
              >
                <option value="">Venta directa (sin pedido previo)</option>
                {pedidosPendientes.map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.codigo} - {p.nombreCliente || p.cliente} [{p.estado}]
                  </option>
                ))}
              </select>
            </div>

            {/* CLIENTE CON BUSCADOR POR NOMBRE O CI + ATAJO NUEVO CLIENTE */}
            <div className="form-group cliente-campo-avanzado">
              <div className="cliente-label-fila">
                <label htmlFor="cliente-venta">Cliente</label>
                {formularioActivo && (
                  <button
                    type="button"
                    className="btn-nuevo-cliente-mini"
                    onClick={abrirModalNuevoCliente}
                  >
                    <span className="material-symbols-outlined">person_add</span>
                    <span>Nuevo Cliente</span>
                  </button>
                )}
              </div>

              {formularioActivo && (
                <input
                  type="text"
                  className="cliente-buscador-input"
                  placeholder="Buscar cliente por nombre o CI / código..."
                  value={busquedaCliente}
                  onChange={(e) => {
                    const texto = e.target.value;
                    setBusquedaCliente(texto);
                    if (texto.trim()) {
                      const t = texto.trim().toLowerCase();
                      const coincidencia = listaClientes.filter((c) => {
                        const cod = String(c.codigo || "").toLowerCase();
                        const nom = `${c.nombre || ""} ${c.apellido || ""}`.toLowerCase();
                        return cod.includes(t) || nom.includes(t);
                      });
                      if (coincidencia.length === 1) {
                        setCliente(coincidencia[0].codigo);
                        setErrores((prev) => ({ ...prev, cliente: "" }));
                      }
                    }
                  }}
                />
              )}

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
                <option value="">
                  {clientesFiltrados.length === 0
                    ? "Sin coincidencias de cliente"
                    : "Seleccione un cliente"}
                </option>
                {clientesFiltrados.map((c) => (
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
              <label htmlFor="empleado-venta">Empleado / Vendedor</label>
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
                onKeyDown={(e) =>
                  manejarTecla(e, validarEmpleadoParaMover, tipoComprobanteRef)
                }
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
                ref={tipoComprobanteRef}
                value={tipoComprobante}
                disabled={!formularioActivo}
                onChange={(e) => setTipoComprobante(e.target.value)}
                onMouseDown={(e) => manejarIntentoCambio(e, validarEmpleadoParaMover)}
                onKeyDown={(e) => manejarTecla(e, () => true, numComprobanteRef)}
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
                placeholder="Ej: 001-001-0000251"
                onChange={(e) => {
                  setNumeroComprobante(e.target.value.toUpperCase());
                  setErrores((prev) => ({ ...prev, numeroComprobante: "" }));
                }}
                onBlur={validarComprobanteParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarEmpleadoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarComprobanteParaMover, formaPagoRef)}
                className={errores.numeroComprobante ? "campo-error" : ""}
              />
              {formularioActivo && errores.numeroComprobante && (
                <small className="error">⚠ {errores.numeroComprobante}</small>
              )}
            </div>

            {/* FORMA DE PAGO */}
            <div className="form-group">
              <label htmlFor="forma-pago">Forma de Pago</label>
              <select
                id="forma-pago"
                ref={formaPagoRef}
                value={formaPago}
                disabled={!formularioActivo}
                onChange={(e) => {
                  setFormaPago(e.target.value);
                  setErrores((prev) => ({ ...prev, formaPago: "" }));
                }}
                onBlur={validarFormaPagoParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarComprobanteParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarFormaPagoParaMover, productoRef)}
                className={errores.formaPago ? "campo-error" : ""}
              >
                <option value="EFECTIVO">EFECTIVO</option>
                <option value="TRANSFERENCIA">TRANSFERENCIA</option>
              </select>
              {formularioActivo && errores.formaPago && (
                <small className="error">⚠ {errores.formaPago}</small>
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
                  onMouseDown={(e) => manejarIntentoCambio(e, validarFormaPagoParaMover)}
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
        <button type="button" onClick={nuevaVenta} disabled={formularioActivo}>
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
                  <th>Pedido</th>
                  <th>Comprobante</th>
                  <th>Pago</th>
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
                    <td>{v.pedidoCliente || "-"}</td>
                    <td>
                      {v.tipoComprobante
                        ? `${v.tipoComprobante} ${v.numeroComprobante || ""}`
                        : "-"}
                    </td>
                    <td>{v.formaPago || "EFECTIVO"}</td>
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

        {/* VISTA PREVIA / COMPROBANTE PARA IMPRESIÓN (TICKET O FACTURA) */}
        {ventaParaImprimir && (() => {
          const datosCli = obtenerDatosClienteFactura(ventaParaImprimir);

          if (esFacturaImpresion) {
            return (
              <div className="comprobante-impresion-wrapper">
                <div className="ticket-acciones-no-print">
                  <button
                    type="button"
                    className="btn-caja-abrir"
                    onClick={() => window.print()}
                  >
                    <span className="material-symbols-outlined">print</span> Imprimir Factura
                  </button>
                  <button
                    type="button"
                    className="btn-secundario"
                    onClick={() => setVentaParaImprimir(null)}
                  >
                    Cerrar
                  </button>
                </div>

                <div className="factura-hoja">
                  <div className="factura-top-grid">
                    <div className="factura-emisor">
                      <div className="factura-marca">Librería Ciclo</div>
                      <div className="factura-de">
                        De: <strong>Francisco Isoler Ocampos López</strong>
                      </div>
                      <div className="factura-rubros">
                        Comercio al por menor de libros, periódicos y artículos de papelería ·
                        Calzados, prendas de vestir y mercaderías · Servicios de impresión.
                      </div>
                      <div className="factura-contacto">
                        Tel.: (021) 228 921 · Cía. Potrero Guazu - Caazapá - Paraguay
                      </div>
                    </div>

                    <div className="factura-timbrado-box">
                      <div><strong>R.U.C.:</strong> 1.767.457 - 3</div>
                      <div><strong>TIMBRADO N°:</strong> 18961024</div>
                      <div className="factura-titulo-doc">FACTURA</div>
                      <div className="factura-vigencia">
                        Vigencia: 02/07/2026 al 31/07/2027
                      </div>
                      <div className="factura-nro-doc">
                        {ventaParaImprimir.numeroComprobante || "001-001-0000251"}
                      </div>
                    </div>
                  </div>

                  <div className="factura-cliente-box">
                    <div className="factura-cliente-row">
                      <div>
                        <strong>Fecha de Emisión:</strong>{" "}
                        {ventaParaImprimir.fechaVenta || fecha}
                      </div>
                      <div>
                        <strong>Condición / Pago:</strong> Contado (
                        {ventaParaImprimir.formaPago || "EFECTIVO"})
                      </div>
                    </div>
                    <div className="factura-cliente-row">
                      <div>
                        <strong>Nombre o Razón Social:</strong> {datosCli.nombreRazon}
                      </div>
                      <div>
                        <strong>R.U.C. / Cédula:</strong> {datosCli.ruc}
                      </div>
                    </div>
                    <div className="factura-cliente-row">
                      <div>
                        <strong>Dirección:</strong> {datosCli.direccion}
                      </div>
                      <div>
                        <strong>Venta N°:</strong> {ventaParaImprimir.codigo} ·{" "}
                        <strong>Estado:</strong> {ventaParaImprimir.estado}
                      </div>
                    </div>
                  </div>

                  <table className="factura-tabla">
                    <thead>
                      <tr>
                        <th className="col-cant">Cant.</th>
                        <th className="col-desc">Descripción</th>
                        <th className="col-precio">Precio Unitario</th>
                        <th className="col-iva">EXENTAS</th>
                        <th className="col-iva">IVA 5%</th>
                        <th className="col-iva">IVA 10%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(ventaParaImprimir.detalles || []).map((item, i) => (
                        <tr key={item.idDetalle || i}>
                          <td className="col-cant">{item.cantidad}</td>
                          <td className="col-desc">
                            {item.nombreProducto || item.producto}
                          </td>
                          <td className="col-precio">
                            {formatoGs(item.precioUnitario)}
                          </td>
                          <td className="col-iva">0</td>
                          <td className="col-iva">0</td>
                          <td className="col-iva">{formatoGs(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="factura-totales-box">
                    <div className="factura-subtotales-linea">
                      <span>SUB-TOTALES:</span>
                      <span>0</span>
                      <span>0</span>
                      <strong>{formatoGs(totalFacturaNum)}</strong>
                    </div>

                    <div className="factura-total-pagar">
                      <span>TOTAL A PAGAR Gs.:</span>
                      <strong>{formatoGs(totalFacturaNum)} Gs.</strong>
                    </div>

                    <div className="factura-iva-pie">
                      <span>LIQUIDACIÓN DEL IVA: (5%) 0</span>
                      <span>(10%) {formatoGs(iva10Factura)}</span>
                      <strong>TOTAL IVA: {formatoGs(iva10Factura)} Gs.</strong>
                    </div>
                  </div>

                  <div className="factura-pie-legal">
                    Atendido por:{" "}
                    {ventaParaImprimir.nombreEmpleado || ventaParaImprimir.empleado} ·
                    Imprenta Pyxel - Caazapá - Paraguay
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div className="comprobante-impresion-wrapper">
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
                    Cliente: {datosCli.nombreRazon}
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
                  <span>Pago: {ventaParaImprimir.formaPago || "EFECTIVO"}</span>
                </div>

                <div className="ticket-items">
                  {(ventaParaImprimir.detalles || []).map((item, i) => (
                    <div className="ticket-item-fila" key={item.idDetalle || i}>
                      <span className="ticket-item-desc">
                        {item.cantidad}x {item.nombreProducto || item.producto}
                      </span>
                      <span className="ticket-item-unit">
                        a {formatoGs(item.precioUnitario)}
                      </span>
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
                      Comprobante:{" "}
                      {ventaParaImprimir.idComprobante || ventaParaImprimir.codigo} ·{" "}
                      {ventaParaImprimir.estado}
                    </div>
                    <div>¡Gracias por su compra!</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* MODAL ACCESO RÁPIDO: NUEVO CLIENTE */}
      {modalClienteAbierto && (
        <div className="vc-modal-backdrop" onClick={cerrarModalCliente}>
          <div className="vc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="vc-modal-header">
              <div>
                <h3>Registrar Nuevo Cliente</h3>
                <p>Alta rápida desde Ventas · Librería Ciclo</p>
              </div>
              <button
                type="button"
                className="vc-modal-close"
                onClick={cerrarModalCliente}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarNuevoClienteRapido}>
              {errorModalCliente && (
                <div className="vc-modal-error">
                  <span className="material-symbols-outlined">error</span>
                  <span>{errorModalCliente}</span>
                </div>
              )}

              <div className="vc-modal-grid">
                <div className="vc-campo">
                  <label>Cédula / RUC / Código *</label>
                  <input
                    type="text"
                    value={nuevoCliente.codigo}
                    onChange={(e) =>
                      handleCambioNuevoCliente("codigo", e.target.value)
                    }
                    placeholder="Ej: 4123456"
                  />
                </div>

                <div className="vc-campo">
                  <label>Nombre *</label>
                  <input
                    type="text"
                    value={nuevoCliente.nombre}
                    onChange={(e) =>
                      handleCambioNuevoCliente("nombre", e.target.value)
                    }
                    placeholder="Ej: Ana"
                  />
                </div>

                <div className="vc-campo">
                  <label>Apellido</label>
                  <input
                    type="text"
                    value={nuevoCliente.apellido}
                    onChange={(e) =>
                      handleCambioNuevoCliente("apellido", e.target.value)
                    }
                    placeholder="Ej: Gómez"
                  />
                </div>

                <div className="vc-campo">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={nuevoCliente.telefono}
                    onChange={(e) =>
                      handleCambioNuevoCliente("telefono", e.target.value)
                    }
                    placeholder="Ej: 0981123456"
                  />
                </div>

                <div className="vc-campo">
                  <label>Correo</label>
                  <input
                    type="email"
                    value={nuevoCliente.correo}
                    onChange={(e) =>
                      handleCambioNuevoCliente("correo", e.target.value)
                    }
                    placeholder="Ej: cliente@correo.com"
                  />
                </div>

                <div className="vc-campo">
                  <label>Distrito</label>
                  <select
                    value={nuevoCliente.distrito}
                    onChange={(e) =>
                      handleCambioNuevoCliente("distrito", e.target.value)
                    }
                  >
                    <option value="">Seleccione distrito</option>
                    {distritos.map((d) => (
                      <option
                        key={d.codigo ?? d.id_distrito}
                        value={d.codigo ?? d.id_distrito}
                      >
                        {d.nombre ?? d.nombre_distrito}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="vc-campo vc-campo-full">
                  <label>Dirección</label>
                  <input
                    type="text"
                    value={nuevoCliente.direccion}
                    onChange={(e) =>
                      handleCambioNuevoCliente("direccion", e.target.value)
                    }
                    placeholder="Ej: Potrero Guazú - Caazapá"
                  />
                </div>
              </div>

              <div className="vc-modal-footer">
                <button
                  type="button"
                  className="vc-btn-cancelar"
                  onClick={cerrarModalCliente}
                  disabled={guardandoCliente}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="vc-btn-guardar"
                  disabled={guardandoCliente}
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>
                    {guardandoCliente ? "Guardando..." : "Guardar Cliente"}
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

export default VentaCaja;