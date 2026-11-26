import { useState, useRef, useEffect } from "react";
import "./PedidoProveedor.css";

function PedidoProveedor({
  pedidos = [],
  setPedidos,
  proveedores = [],
  productos = [],
  empleados = [],
  onVolver,
}) {
  // ==========================================
  // ESTADOS PRINCIPALES
  // ==========================================
  const [modo, setModo] = useState("consulta");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [codigo, setCodigo] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [estado, setEstado] = useState("REGISTRADO");
  const [observacion, setObservacion] = useState("");
  const [fechaPedido, setFechaPedido] = useState("");

  const [detalles, setDetalles] = useState([]);

  const [productoDetalle, setProductoDetalle] = useState("");
  const [cantidadDetalle, setCantidadDetalle] = useState("");

  const [errores, setErrores] = useState({});

  // Mensaje del sistema integrado
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  // ==========================================
  // FILTROS DE BÚSQUEDA
  // ==========================================
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [filtroProveedor, setFiltroProveedor] = useState("TODOS");
  const [filtroEmpleado, setFiltroEmpleado] = useState("TODOS");
  const [busquedaCodigo, setBusquedaCodigo] = useState("");

  // ==========================================
  // REFERENCIAS
  // ==========================================
  const codigoRef = useRef(null);
  const proveedorRef = useRef(null);
  const empleadoRef = useRef(null);
  const estadoRef = useRef(null);
  const observacionRef = useRef(null);
  const productoRef = useRef(null);
  const cantidadRef = useRef(null);
  const bloqueandoFocoRef = useRef(false);

  const formularioActivo = modo === "nuevo" || modo === "editar";

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const obtenerFechaHora = () => {
    const ahora = new Date();
    return (
      ahora.toLocaleDateString("es-PY") +
      " " +
      ahora.toLocaleTimeString("es-PY", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  // Carga inicial desde el backend
  useEffect(() => {
    const obtenerPedidos = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/pedidos-proveedor");
        if (res.ok) {
          const data = await res.json();
          setPedidos(data);
        }
      } catch (err) {
        console.error("Error al obtener pedidos a proveedor:", err);
      }
    };
    obtenerPedidos();
  }, [setPedidos]);

  // ==========================================
  // VALIDACIONES DE AUXILIARES
  // ==========================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return pedidos.some(
      (ped, index) =>
        index !== excluirIndice &&
        String(ped.codigo || "").toUpperCase().trim() === String(valor || "").toUpperCase().trim()
    );
  };

  const proveedorValido = (valor) => {
    const encontrado = proveedores.find(
      (item) => String(item.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
    return encontrado && encontrado.estado === "Sí";
  };

  const empleadoValido = (valor) => {
    return empleados.some(
      (item) => String(item.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
  };

  const productoValido = (valor) => {
    const encontrado = productos.find(
      (item) => String(item.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
    return encontrado && encontrado.estado === "Sí";
  };

  const enfocarSinChoque = (ref) => {
    bloqueandoFocoRef.current = true;
    setTimeout(() => {
      ref.current?.focus();
      setTimeout(() => {
        bloqueandoFocoRef.current = false;
      }, 50);
    }, 0);
  };

  // ==========================================
  // MANEJADORES DE INPUT Y VALIDACIÓN EN CASCADA
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El código del pedido es obligatorio.";
    } else if (codigo.length < 1 || codigo.length > 15) {
      mensaje = "El código debe tener entre 1 y 15 caracteres alfanuméricos.";
    } else if (codigoExiste(codigo, indiceSeleccionado)) {
      mensaje = `El código de pedido "${codigo}" ya se encuentra registrado.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      enfocarSinChoque(codigoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarProveedorParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarCodigoParaMover()) return false;

    let mensaje = "";
    if (!proveedor) {
      mensaje = "Debe seleccionar un proveedor.";
    } else if (!proveedorValido(proveedor)) {
      mensaje = "El proveedor seleccionado no existe o no se encuentra activo.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, proveedor: mensaje }));
      enfocarSinChoque(proveedorRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, proveedor: "" }));
    return true;
  };

  const validarEmpleadoParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarProveedorParaMover()) return false;

    let mensaje = "";
    if (!empleado) {
      mensaje = "Debe seleccionar un empleado responsable.";
    } else if (!empleadoValido(empleado)) {
      mensaje = "El empleado seleccionado no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, empleado: mensaje }));
      enfocarSinChoque(empleadoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, empleado: "" }));
    return true;
  };

  const validarEstadoParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarEmpleadoParaMover()) return false;

    if (!estado || !estado.trim()) {
      setErrores((prev) => ({ ...prev, estado: "El estado es obligatorio." }));
      enfocarSinChoque(estadoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, estado: "" }));
    return true;
  };

  // Solo se usa al intentar presionar "+ Agregar Producto"
  const validarProductoParaAgregar = () => {
    if (!formularioActivo) return false;

    let mensaje = "";
    if (!productoDetalle) {
      mensaje = "Debe seleccionar un producto.";
    } else if (!productoValido(productoDetalle)) {
      mensaje = "El producto seleccionado no existe o está inactivo.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, producto: mensaje }));
      enfocarSinChoque(productoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, producto: "" }));
    return true;
  };

  // Solo se usa al intentar presionar "+ Agregar Producto"
  const validarCantidadParaAgregar = () => {
    if (!formularioActivo) return false;

    const num = Number(cantidadDetalle);
    let mensaje = "";
    if (cantidadDetalle === "" || cantidadDetalle === null) {
      mensaje = "La cantidad es obligatoria.";
    } else if (!Number.isInteger(num) || num <= 0) {
      mensaje = "La cantidad debe ser un número entero mayor a 0.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, cantidad: mensaje }));
      enfocarSinChoque(cantidadRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, cantidad: "" }));
    return true;
  };

  // ==========================================
  // CONTROL DE FOCO E INTERCEPCIÓN DE CLICS
  // ==========================================

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo || bloqueandoFocoRef.current) return;
    if (e.target.closest("button, input, select, textarea")) return;

    const activo = document.activeElement;
    if (activo === codigoRef.current) validarCodigoParaMover();
    else if (activo === proveedorRef.current) validarProveedorParaMover();
    else if (activo === empleadoRef.current) validarEmpleadoParaMover();
    else if (activo === estadoRef.current) validarEstadoParaMover();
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

  // ==========================================
  // MANEJO DE DETALLES
  // ==========================================

  const agregarDetalle = () => {
    if (!validarProductoParaAgregar()) return;
    if (!validarCantidadParaAgregar()) return;

    const existeProducto = detalles.some(
      (item) => String(item.producto).toUpperCase() === String(productoDetalle).toUpperCase()
    );

    if (existeProducto) {
      setErrores((prev) => ({ ...prev, producto: "El producto ya fue agregado al pedido." }));
      enfocarSinChoque(productoRef);
      return;
    }

    const prodObj = productos.find((item) => item.codigo === productoDetalle);

    const nuevoDetalle = {
      idDetalle: `${codigo || "PED"}-${Date.now()}`,
      producto: productoDetalle,
      nombreProducto: prodObj ? prodObj.nombre : productoDetalle,
      cantidad: Number(cantidadDetalle),
    };

    setDetalles((prev) => [...prev, nuevoDetalle]);
    setProductoDetalle("");
    setCantidadDetalle("");
    setErrores((prev) => ({ ...prev, producto: "", cantidad: "" }));

    enfocarSinChoque(productoRef);
  };

  const eliminarDetalle = (indexEliminar) => {
    setDetalles((prev) => prev.filter((_, index) => index !== indexEliminar));
  };

  // ==========================================
  // OPERACIONES CRUD
  // ==========================================

  const limpiarFormulario = () => {
    setCodigo("");
    setCodigoOriginal("");
    setProveedor("");
    setEmpleado("");
    setEstado("REGISTRADO");
    setObservacion("");
    setFechaPedido("");
    setDetalles([]);
    setProductoDetalle("");
    setCantidadDetalle("");
    setIndiceSeleccionado(-1);
    setErrores({});
  };

  const nuevoPedido = () => {
    limpiarFormulario();
    setFechaPedido(obtenerFechaHora());
    setEstado("REGISTRADO");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const validarFormularioCompleto = () => {
    if (!validarCodigoParaMover()) return false;
    if (!validarProveedorParaMover()) return false;
    if (!validarEmpleadoParaMover()) return false;
    if (!validarEstadoParaMover()) return false;

    if (detalles.length === 0) {
      mostrarMensaje("Debe agregar al menos un producto al pedido.", "error");
      enfocarSinChoque(productoRef);
      return false;
    }

    return true;
  };

  const guardarPedido = async (e) => {
    if (e) e.preventDefault();
    if (!validarFormularioCompleto()) return;

    const payload = {
      codigo: codigo.trim().toUpperCase(),
      proveedor,
      empleado,
      estado,
      observacion: observacion.trim(),
      detalles: detalles.map((d) => ({
        producto: d.producto,
        cantidad: Number(d.cantidad),
      })),
    };

    try {
      let respuesta;
      if (modo === "nuevo") {
        respuesta = await fetch("http://localhost:5000/api/pedidos-proveedor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        respuesta = await fetch(
          `http://localhost:5000/api/pedidos-proveedor/${codigoOriginal}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
      }

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al guardar el pedido.", "error");
        return;
      }

      const pedidoGuardado = datos.pedido || payload;

      if (modo === "nuevo") {
        setPedidos((prev) => [...prev, pedidoGuardado]);
        mostrarMensaje("Pedido a proveedor registrado correctamente.", "exito");
      } else {
        setPedidos((prev) =>
          prev.map((item, idx) => (idx === indiceSeleccionado ? pedidoGuardado : item))
        );
        mostrarMensaje("Pedido a proveedor actualizado correctamente.", "exito");
      }

      limpiarFormulario();
      setModo("consulta");
    } catch (error) {
      console.error("Error al guardar el pedido:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const cargarPedido = (indice) => {
    if (formularioActivo) {
      mostrarMensaje("Debe guardar o deshacer los cambios antes de seleccionar otro registro.", "error");
      return;
    }
    if (indice < 0 || indice >= pedidos.length) return;

    const ped = pedidos[indice];
    setCodigo(ped.codigo || "");
    setCodigoOriginal(ped.codigo || "");
    setProveedor(ped.proveedor || "");
    setEmpleado(ped.empleado || "");
    setEstado(ped.estado || "REGISTRADO");
    setObservacion(ped.observacion || "");
    setFechaPedido(ped.fechaPedido || "");
    setDetalles(ped.detalles || []);
    setProductoDetalle("");
    setCantidadDetalle("");

    setIndiceSeleccionado(indice);
    setErrores({});
    setModo("consulta");
  };

  const editarPedido = () => {
    if (indiceSeleccionado === -1) {
      mostrarMensaje("Seleccione un pedido para editar.", "error");
      return;
    }
    setCodigoOriginal(pedidos[indiceSeleccionado].codigo);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const deshacer = () => {
    setErrores({});

    if (modo === "editar" && indiceSeleccionado !== -1) {
      cargarPedido(indiceSeleccionado);
      return;
    }
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }
    mostrarMensaje("No hay cambios para deshacer.", "error");
  };

  // ==========================================
  // FILTRADO Y NAVEGACIÓN
  // ==========================================

  const pedidosFiltrados = pedidos
    .map((pedido, indiceOriginal) => ({ pedido, indiceOriginal }))
    .filter(({ pedido }) => {
      const texto = busquedaCodigo.trim().toUpperCase();
      const coincideBusqueda =
        texto === "" || String(pedido.codigo || "").toUpperCase().includes(texto);
      const coincideEstado =
        filtroEstado === "TODOS" || String(pedido.estado || "").toUpperCase() === filtroEstado;
      const coincideProveedor =
        filtroProveedor === "TODOS" || String(pedido.proveedor || "") === filtroProveedor;
      const coincideEmpleado =
        filtroEmpleado === "TODOS" || String(pedido.empleado || "") === filtroEmpleado;

      return coincideBusqueda && coincideEstado && coincideProveedor && coincideEmpleado;
    });

  const indicesFiltrados = pedidosFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceSeleccionado);

  const primero = () => pedidosFiltrados.length > 0 && cargarPedido(pedidosFiltrados[0].indiceOriginal);
  const anterior = () => posicionActualFiltrada > 0 && cargarPedido(pedidosFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () => posicionActualFiltrada >= 0 && posicionActualFiltrada < pedidosFiltrados.length - 1 && cargarPedido(pedidosFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () => pedidosFiltrados.length > 0 && cargarPedido(pedidosFiltrados[pedidosFiltrados.length - 1].indiceOriginal);

  const limpiarFiltros = () => {
    setBusquedaCodigo("");
    setFiltroEstado("TODOS");
    setFiltroProveedor("TODOS");
    setFiltroEmpleado("TODOS");
  };

  const imprimir = () => window.print();

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );
      if (!confirmar) return;
    }
    if (onVolver) {
      onVolver();
    }
  };

  const obtenerNombreProveedor = (ped) => {
    const prov = proveedores.find((item) => item.codigo === ped.proveedor);
    return prov ? `${prov.codigo} - ${prov.nombre}` : ped.proveedor;
  };

  const obtenerNombreEmpleado = (ped) => {
    const emp = empleados.find((item) => item.codigo === ped.empleado);
    return emp ? `${emp.codigo} - ${emp.nombre} ${emp.apellido || ""}`.trim() : ped.empleado;
  };

  return (
    <div className="pedido-proveedor-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Librería Ciclo</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Pedidos a Proveedores</p>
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

      {/* FORMULARIO PRINCIPAL */}
      <div className="pedido-proveedor-formulario">
        <h2>Registro de Pedidos a Proveedores</h2>

        {/* MENSAJE DEL SISTEMA INTEGRADO */}
        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        <form onSubmit={guardarPedido}>
          <div className="form-grid">
            {/* CÓDIGO */}
            <div className="form-group">
              <label htmlFor="codigo-ped">Código del Pedido</label>
              <input
                id="codigo-ped"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, proveedorRef)}
                maxLength={15}
                disabled={!formularioActivo}
                placeholder="Ej: PED00000000001"
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && (
                <small className="contador">{codigo.length}/15</small>
              )}
            </div>

            {/* PROVEEDOR */}
            <div className="form-group">
              <label htmlFor="proveedor-ped">Proveedor</label>
              <select
                id="proveedor-ped"
                ref={proveedorRef}
                value={proveedor}
                onChange={(e) => {
                  setProveedor(e.target.value);
                  setErrores((prev) => ({ ...prev, proveedor: "" }));
                }}
                onBlur={validarProveedorParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCodigoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarProveedorParaMover, empleadoRef)}
                disabled={!formularioActivo}
                className={errores.proveedor ? "campo-error" : ""}
              >
                <option value="">Seleccione un proveedor</option>
                {proveedores
                  .filter((p) => p.estado === "Sí" || p.codigo === proveedor)
                  .map((p) => (
                    <option key={p.codigo} value={p.codigo}>
                      {p.codigo} - {p.nombre}
                    </option>
                  ))}
              </select>
              {formularioActivo && errores.proveedor && (
                <small className="error">⚠ {errores.proveedor}</small>
              )}
            </div>

            {/* EMPLEADO */}
            <div className="form-group">
              <label htmlFor="empleado-ped">Empleado Responsable</label>
              <select
                id="empleado-ped"
                ref={empleadoRef}
                value={empleado}
                onChange={(e) => {
                  setEmpleado(e.target.value);
                  setErrores((prev) => ({ ...prev, empleado: "" }));
                }}
                onBlur={validarEmpleadoParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarProveedorParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarEmpleadoParaMover, estadoRef)}
                disabled={!formularioActivo}
                className={errores.empleado ? "campo-error" : ""}
              >
                <option value="">Seleccione un empleado</option>
                {empleados.map((e) => (
                  <option key={e.codigo} value={e.codigo}>
                    {e.codigo} - {e.nombre} {e.apellido || ""}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.empleado && (
                <small className="error">⚠ {errores.empleado}</small>
              )}
            </div>

            {/* ESTADO */}
            <div className="form-group">
              <label htmlFor="estado-ped">Estado</label>
              <select
                id="estado-ped"
                ref={estadoRef}
                value={estado}
                onChange={(e) => {
                  setEstado(e.target.value);
                  setErrores((prev) => ({ ...prev, estado: "" }));
                }}
                onMouseDown={(e) => manejarIntentoCambio(e, validarEmpleadoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarEstadoParaMover, observacionRef)}
                disabled={!formularioActivo}
                className={errores.estado ? "campo-error" : ""}
              >
                <option value="REGISTRADO">REGISTRADO</option>
                <option value="ENVIADO">ENVIADO</option>
                <option value="RECIBIDO">RECIBIDO</option>
                <option value="CANCELADO">CANCELADO</option>
              </select>
              {formularioActivo && errores.estado && (
                <small className="error">⚠ {errores.estado}</small>
              )}
            </div>

            {/* OBSERVACIÓN */}
            <div className="form-group form-group-full">
              <label htmlFor="observacion-ped">Observación</label>
              <input
                id="observacion-ped"
                ref={observacionRef}
                type="text"
                value={observacion}
                onChange={(e) => setObservacion(e.target.value)}
                onMouseDown={(e) => manejarIntentoCambio(e, validarEstadoParaMover)}
                maxLength={150}
                disabled={!formularioActivo}
                placeholder="Observaciones adicionales sobre la orden de compra"
              />
              {formularioActivo && (
                <small className="contador">{observacion.length}/150</small>
              )}
            </div>

            {/* FECHA DEL PEDIDO (INFORMATIVO) */}
            {(formularioActivo || fechaPedido) && (
              <div className="form-group form-group-full">
                <label htmlFor="fecha-ped">Fecha del Pedido</label>
                <input
                  id="fecha-ped"
                  type="text"
                  value={fechaPedido || "-"}
                  disabled
                />
              </div>
            )}
          </div>

          {/* DETALLE DEL PEDIDO */}
          <div className="detalle-section">
            <h3>Detalle del Pedido (Productos)</h3>

            <div className="detalle-form">
              <div className="form-group">
                <label htmlFor="prod-detalle">Producto</label>
                <select
                  id="prod-detalle"
                  ref={productoRef}
                  value={productoDetalle}
                  onChange={(e) => {
                    setProductoDetalle(e.target.value);
                    setErrores((prev) => ({ ...prev, producto: "" }));
                  }}
                  onMouseDown={(e) => manejarIntentoCambio(e, validarEstadoParaMover)}
                  onKeyDown={(e) => manejarTecla(e, () => true, cantidadRef)}
                  disabled={!formularioActivo}
                  className={errores.producto ? "campo-error" : ""}
                >
                  <option value="">Seleccione un producto</option>
                  {productos
                    .filter((p) => p.estado === "Sí")
                    .map((p) => (
                      <option key={p.codigo} value={p.codigo}>
                        {p.codigo} - {p.nombre}
                      </option>
                    ))}
                </select>
                {formularioActivo && errores.producto && (
                  <small className="error">⚠ {errores.producto}</small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="cant-detalle">Cantidad</label>
                <input
                  id="cant-detalle"
                  ref={cantidadRef}
                  type="number"
                  min="1"
                  step="1"
                  value={cantidadDetalle}
                  onChange={(e) => {
                    setCantidadDetalle(e.target.value);
                    setErrores((prev) => ({ ...prev, cantidad: "" }));
                  }}
                  onMouseDown={(e) => manejarIntentoCambio(e, () => true)}
                  disabled={!formularioActivo}
                  placeholder="Ej: 50"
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
                  <span className="material-symbols-outlined">add</span> Agregar Producto
                </button>
              </div>
            </div>

            {detalles.length === 0 ? (
              <p className="sin-detalles">No hay productos agregados al pedido.</p>
            ) : (
              <div className="tabla-detalle">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Producto</th>
                      <th>Cantidad Solicitada</th>
                      {formularioActivo && <th>Acción</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {detalles.map((det, index) => (
                      <tr key={det.idDetalle || index}>
                        <td>{index + 1}</td>
                        <td>{det.producto} - {det.nombreProducto}</td>
                        <td>{det.cantidad}</td>
                        {formularioActivo && (
                          <td>
                            <button
                              type="button"
                              className="btn-eliminar"
                              onClick={() => eliminarDetalle(index)}
                            >
                              Eliminar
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
          disabled={pedidosFiltrados.length === 0 || posicionActualFiltrada === 0}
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
            posicionActualFiltrada >= pedidosFiltrados.length - 1
          }
        >
          Siguiente <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={
            pedidosFiltrados.length === 0 ||
            posicionActualFiltrada === pedidosFiltrados.length - 1
          }
        >
          Último <span className="material-symbols-outlined">last_page</span>
        </button>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={nuevoPedido} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button type="button" onClick={guardarPedido} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button
          type="button"
          onClick={editarPedido}
          disabled={indiceSeleccionado === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO DE PEDIDOS */}
      <div className="pedido-listado">
        <h3>Pedidos a Proveedores Registrados</h3>

        {/* FILTROS */}
        {pedidos.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Código</label>
              <input
                type="text"
                value={busquedaCodigo}
                maxLength={15}
                placeholder="Ej: PED0001"
                onChange={(e) =>
                  setBusquedaCodigo(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                  )
                }
              />
            </div>

            <div className="filtro-grupo">
              <label>Estado</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="REGISTRADO">REGISTRADO</option>
                <option value="ENVIADO">ENVIADO</option>
                <option value="RECIBIDO">RECIBIDO</option>
                <option value="CANCELADO">CANCELADO</option>
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Proveedor</label>
              <select
                value={filtroProveedor}
                onChange={(e) => setFiltroProveedor(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                {proveedores.map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.codigo} - {p.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Empleado</label>
              <select
                value={filtroEmpleado}
                onChange={(e) => setFiltroEmpleado(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                {empleados.map((e) => (
                  <option key={e.codigo} value={e.codigo}>
                    {e.codigo} - {e.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {/* TABLA DE PEDIDOS */}
        {pedidos.length === 0 ? (
          <p className="sin-registros">No hay pedidos a proveedores registrados.</p>
        ) : pedidosFiltrados.length === 0 ? (
          <p className="sin-registros">No hay resultados para los filtros aplicados.</p>
        ) : (
          <div className="tabla-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Proveedor</th>
                  <th>Empleado</th>
                  <th>Fecha</th>
                  <th>Productos</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {pedidosFiltrados.map(({ pedido, indiceOriginal }, index) => (
                  <tr
                    key={pedido.codigo || index}
                    className={indiceSeleccionado === indiceOriginal ? "fila-seleccionada" : ""}
                    onClick={() => cargarPedido(indiceOriginal)}
                  >
                    <td>{index + 1}</td>
                    <td>{pedido.codigo}</td>
                    <td>{obtenerNombreProveedor(pedido)}</td>
                    <td>{obtenerNombreEmpleado(pedido)}</td>
                    <td>{pedido.fechaPedido || "-"}</td>
                    <td>{pedido.detalles?.length || 0}</td>
                    <td>
                      <span className={`estado-${String(pedido.estado || "").toLowerCase()}`}>
                        {pedido.estado}
                      </span>
                    </td>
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

export default PedidoProveedor;