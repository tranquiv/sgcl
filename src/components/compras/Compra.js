import { useState, useRef, useEffect } from "react";
import "./Compra.css";

function Compra({
  compras = [],
  setCompras,
  proveedores = [],
  empleados = [],
  productos = [],
  pedidosProveedor = [],
  onVolver,
}) {
  // =====================================================
  // ESTADOS DEL FORMULARIO
  // =====================================================
  const [modo, setModo] = useState("consulta");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [codigo, setCodigo] = useState("");
  const [pedidoProveedor, setPedidoProveedor] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [totalCompra, setTotalCompra] = useState("0.00");
  const [estado, setEstado] = useState("REGISTRADA");

  const [detalles, setDetalles] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState("");
  const [errores, setErrores] = useState({});

  // Mensaje del sistema integrado
  const [mensajeSistema, setMensajeSistema] = useState({ texto: "", tipo: "" });

  const mostrarMensaje = (texto, tipo = "exito") => {
    setMensajeSistema({ texto, tipo });
    setTimeout(() => {
      setMensajeSistema({ texto: "", tipo: "" });
    }, 4000);
  };

  // =====================================================
  // REFERENCIAS PARA NAVEGACIÓN Y CONTROL DE FOCO
  // =====================================================
  const codigoRef = useRef(null);
  const pedidoRef = useRef(null);
  const estadoRef = useRef(null);
  const productoRef = useRef(null);
  const bloqueandoFocoRef = useRef(false);

  const formularioActivo = modo === "nuevo" || modo === "editar";

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // Carga inicial de compras desde el servidor
  useEffect(() => {
    const obtenerCompras = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/compras");
        if (res.ok) {
          const data = await res.json();
          setCompras(data);
        }
      } catch (err) {
        console.error("Error al obtener compras desde el servidor:", err);
      }
    };
    obtenerCompras();
  }, [setCompras]);

  // =====================================================
  // VALIDACIONES BÁSICAS
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return compras.some(
      (item, index) =>
        index !== excluirIndice &&
        String(item.codigo || "").toUpperCase().trim() === String(valor || "").toUpperCase().trim()
    );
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

  // =====================================================
  // MANEJADORES DE ENTRADA Y VALIDACIÓN EN CASCADA
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15);
    setCodigo(valor);
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El código de compra es obligatorio.";
    } else if (codigo.length < 1 || codigo.length > 15) {
      mensaje = "El código debe tener entre 1 y 15 caracteres alfanuméricos.";
    } else if (codigoExiste(codigo, indiceSeleccionado)) {
      mensaje = `El código de compra "${codigo}" ya se encuentra registrado.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      enfocarSinChoque(codigoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarPedidoParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarCodigoParaMover()) return false;

    if (!pedidoProveedor) {
      setErrores((prev) => ({ ...prev, pedido: "Debe seleccionar un pedido a proveedor." }));
      enfocarSinChoque(pedidoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, pedido: "" }));
    return true;
  };

  const validarEstadoParaMover = () => {
    if (!formularioActivo) return true;
    if (!validarPedidoParaMover()) return false;

    if (!estado || !estado.trim()) {
      setErrores((prev) => ({ ...prev, estado: "El estado de la compra es obligatorio." }));
      enfocarSinChoque(estadoRef);
      return false;
    }

    setErrores((prev) => ({ ...prev, estado: "" }));
    return true;
  };

  // =====================================================
  // CONTROL DE FOCO E INTERCEPCIÓN DE CLICS
  // =====================================================

  const prevenirDesenfoque = (e) => {
    if (!formularioActivo || bloqueandoFocoRef.current) return;
    if (e.target.closest("button, input, select, textarea")) return;

    const activo = document.activeElement;
    if (activo === codigoRef.current) validarCodigoParaMover();
    else if (activo === pedidoRef.current) validarPedidoParaMover();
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

  // =====================================================
  // CÁLCULOS Y SELECCIÓN DE PEDIDO
  // =====================================================

  const calcularTotal = (listaDetalles) => {
    const total = listaDetalles.reduce((acumulado, det) => {
      const cant = Number(det.cantidadRecibida || det.cantidad || 0);
      const precio = Number(det.precioUnitario || 0);
      return acumulado + cant * precio;
    }, 0);

    setTotalCompra(total.toFixed(2));
    return total;
  };

  const seleccionarPedido = (codigoPedido) => {
    setPedidoProveedor(codigoPedido);
    setErrores((prev) => ({ ...prev, pedido: "" }));

    if (!codigoPedido) {
      setProveedor("");
      setEmpleado("");
      setDetalles([]);
      setTotalCompra("0.00");
      return;
    }

    const ped = pedidosProveedor.find((item) => item.codigo === codigoPedido);

    if (!ped) {
      setProveedor("");
      setEmpleado("");
      setDetalles([]);
      setTotalCompra("0.00");
      return;
    }

    setProveedor(ped.proveedor || "");
    setEmpleado(ped.empleado || "");

    const nuevosDetalles = (ped.detalles || []).map((det, index) => {
      const cantidad = Number(det.cantidad || det.cantidadSolicitada || 0);
      const pUnit = Number(det.precioUnitario || 0);

      return {
        idDetalle: det.idDetalle || `${codigoPedido}-${String(index + 1).padStart(5, "0")}`,
        producto: det.producto || "",
        nombreProducto: det.nombreProducto || det.producto || "",
        cantidad: cantidad,
        cantidadRecibida: cantidad,
        precioUnitario: pUnit,
        subtotal: cantidad * pUnit,
      };
    });

    setDetalles(nuevosDetalles);
    calcularTotal(nuevosDetalles);
  };

  // =====================================================
  // GESTIÓN DE DETALLES (CANTIDAD, PRECIO, AGREGAR, ELIMINAR)
  // =====================================================

  const cambiarCantidad = (index, valor) => {
    let cantidad = Number(valor);
    if (isNaN(cantidad) || cantidad < 0) cantidad = 0;

    const copia = [...detalles];
    const det = copia[index];
    if (!det) return;

    const cantidadMaxima = Number(det.cantidad || 0);
    if (cantidadMaxima > 0 && cantidad > cantidadMaxima) {
      cantidad = cantidadMaxima;
    }

    const precio = Number(det.precioUnitario || 0);

    copia[index] = {
      ...det,
      cantidadRecibida: cantidad,
      subtotal: cantidad * precio,
    };

    setDetalles(copia);
    calcularTotal(copia);
  };

  const cambiarPrecio = (index, valor) => {
    let precio = Number(valor);
    if (isNaN(precio) || precio < 0) precio = 0;

    const copia = [...detalles];
    const det = copia[index];
    if (!det) return;

    const cantidad = Number(det.cantidadRecibida || det.cantidad || 0);

    copia[index] = {
      ...det,
      precioUnitario: precio,
      subtotal: cantidad * precio,
    };

    setDetalles(copia);
    calcularTotal(copia);
  };

  const agregarDetalle = () => {
    if (!productoDetalle) {
      mostrarMensaje("Seleccione un producto para agregar al detalle.", "error");
      enfocarSinChoque(productoRef);
      return;
    }

    const existe = detalles.some((d) => d.producto === productoDetalle);
    if (existe) {
      mostrarMensaje("El producto ya se encuentra en el detalle de la compra.", "error");
      enfocarSinChoque(productoRef);
      return;
    }

    const prodObj = productos.find((p) => p.codigo === productoDetalle);

    const nuevoDetalle = {
      idDetalle: `${codigo || "COMP"}-${Date.now()}`,
      producto: productoDetalle,
      nombreProducto: prodObj ? prodObj.nombre : productoDetalle,
      cantidad: 1,
      cantidadRecibida: 1,
      precioUnitario: 0,
      subtotal: 0,
    };

    const copia = [...detalles, nuevoDetalle];
    setDetalles(copia);
    setProductoDetalle("");
    calcularTotal(copia);
    enfocarSinChoque(productoRef);
  };

  const eliminarDetalle = (idDetalle) => {
    const copia = detalles.filter((d) => d.idDetalle !== idDetalle);
    setDetalles(copia);
    calcularTotal(copia);
  };

  // =====================================================
  // OPERACIONES CRUD Y LIMPIEZA
  // =====================================================

  const limpiarFormulario = () => {
    setCodigo("");
    setCodigoOriginal("");
    setPedidoProveedor("");
    setProveedor("");
    setEmpleado("");
    setTotalCompra("0.00");
    setEstado("REGISTRADA");
    setDetalles([]);
    setProductoDetalle("");
    setIndiceSeleccionado(-1);
    setErrores({});
  };

  const nuevaCompra = () => {
    limpiarFormulario();
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const cargarCompra = (indice) => {
    if (formularioActivo) {
      mostrarMensaje(
        "Debe guardar o deshacer los cambios antes de seleccionar otro registro.",
        "error"
      );
      return;
    }
    if (indice < 0 || indice >= compras.length) return;

    const comp = compras[indice];
    setCodigo(comp.codigo || "");
    setCodigoOriginal(comp.codigo || "");
    setPedidoProveedor(comp.pedidoProveedor || "");
    setProveedor(comp.proveedor || "");
    setEmpleado(comp.empleado || "");
    setTotalCompra(Number(comp.totalCompra || 0).toFixed(2));
    setEstado(comp.estado || "REGISTRADA");

    setDetalles(
      (comp.detalles || []).map((det) => ({
        idDetalle: det.idDetalle || `${comp.codigo}-${det.producto}`,
        producto: det.producto || "",
        nombreProducto: det.nombreProducto || det.producto || "",
        cantidad: Number(det.cantidad || det.cantidadRecibida || 1),
        cantidadRecibida: Number(det.cantidadRecibida || det.cantidad || 1),
        precioUnitario: Number(det.precioUnitario || 0),
        subtotal: Number(det.subtotal || 0),
      }))
    );

    setProductoDetalle("");
    setIndiceSeleccionado(indice);
    setErrores({});
    setModo("consulta");
  };

  const validarFormularioCompleto = () => {
    if (!validarCodigoParaMover()) return false;
    if (!validarPedidoParaMover()) return false;
    if (!validarEstadoParaMover()) return false;

    if (detalles.length === 0) {
      mostrarMensaje("Debe agregar al menos un producto a la compra.", "error");
      enfocarSinChoque(productoRef);
      return false;
    }

    for (const d of detalles) {
      const cant = Number(d.cantidadRecibida || 0);
      const precio = Number(d.precioUnitario || 0);

      if (cant <= 0) {
        mostrarMensaje(
          `La cantidad recibida para ${d.nombreProducto || d.producto} debe ser mayor a 0.`,
          "error"
        );
        return false;
      }
      if (precio <= 0) {
        mostrarMensaje(
          `Debe ingresar un precio unitario mayor a 0 para ${d.nombreProducto || d.producto}.`,
          "error"
        );
        return false;
      }
    }

    return true;
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();
    if (!validarFormularioCompleto()) return;

    const payload = {
      codigo: codigo.trim().toUpperCase(),
      pedidoProveedor,
      proveedor,
      empleado,
      totalCompra: Number(totalCompra),
      estado,
      detalles: detalles.map((d) => ({
        producto: d.producto,
        cantidadRecibida: Number(d.cantidadRecibida || d.cantidad || 0),
        precioUnitario: Number(d.precioUnitario || 0),
      })),
    };

    try {
      let respuesta;
      if (modo === "nuevo") {
        respuesta = await fetch("http://localhost:5000/api/compras", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        respuesta = await fetch(
          `http://localhost:5000/api/compras/${encodeURIComponent(codigoOriginal)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
      }

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "No se pudo guardar la compra.", "error");
        return;
      }

      const compraGuardada = datos.compra || payload;

      if (modo === "nuevo") {
        setCompras((prev) => [...prev, compraGuardada]);
        mostrarMensaje("Compra registrada correctamente y stock actualizado.", "exito");
      } else {
        setCompras((prev) =>
          prev.map((c, idx) => (idx === indiceSeleccionado ? compraGuardada : c))
        );
        mostrarMensaje("Compra actualizada correctamente.", "exito");
      }

      limpiarFormulario();
      setModo("consulta");
    } catch (error) {
      console.error("Error al guardar/actualizar compra:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  const editar = () => {
    if (compras.length === 0 || indiceSeleccionado === -1) {
      mostrarMensaje("Seleccione una compra para editar.", "error");
      return;
    }
    setCodigoOriginal(compras[indiceSeleccionado].codigo);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      estadoRef.current?.focus();
    }, 100);
  };

  const deshacer = () => {
    setErrores({});

    if (modo === "editar" && indiceSeleccionado !== -1) {
      cargarCompra(indiceSeleccionado);
      return;
    }
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }
    mostrarMensaje("No hay cambios para deshacer.", "error");
  };

  const activarDesactivar = async () => {
    if (indiceSeleccionado === -1) {
      mostrarMensaje("Debe seleccionar una compra de la lista.", "error");
      return;
    }

    const compraActual = compras[indiceSeleccionado];
    const nuevoEstado = compraActual.estado === "CANCELADA" ? "REGISTRADA" : "CANCELADA";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/compras/${encodeURIComponent(compraActual.codigo)}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || datos.error || "Error al actualizar el estado.", "error");
        return;
      }

      setCompras((prev) =>
        prev.map((c, idx) => (idx === indiceSeleccionado ? { ...c, estado: nuevoEstado } : c))
      );
      setEstado(nuevoEstado);
      mostrarMensaje(`Estado de la compra actualizado a ${nuevoEstado}.`, "exito");
    } catch (error) {
      console.error("Error al cambiar estado:", error);
      mostrarMensaje("No se pudo conectar con el servidor.", "error");
    }
  };

  // NAVEGACIÓN
  const primero = () => compras.length > 0 && cargarCompra(0);
  const anterior = () => indiceSeleccionado > 0 && cargarCompra(indiceSeleccionado - 1);
  const siguiente = () =>
    indiceSeleccionado >= 0 &&
    indiceSeleccionado < compras.length - 1 &&
    cargarCompra(indiceSeleccionado + 1);
  const ultimo = () => compras.length > 0 && cargarCompra(compras.length - 1);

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

  const obtenerNombreProveedor = (codigoProv) => {
    const prov = proveedores.find((p) => p.codigo === codigoProv);
    return prov ? `${prov.codigo} - ${prov.nombre}` : codigoProv;
  };

  const obtenerNombreEmpleado = (codigoEmp) => {
    const emp = empleados.find((e) => e.codigo === codigoEmp);
    return emp ? `${emp.codigo} - ${emp.nombre} ${emp.apellido || ""}`.trim() : codigoEmp;
  };

  return (
    <div className="compra-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Librería Ciclo</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Gestión de Compras</p>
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

      {/* FORMULARIO */}
      <div className="compra-formulario">
        <h2>Registro de Compras de Mercadería</h2>

        {/* MENSAJE DEL SISTEMA INTEGRADO */}
        {mensajeSistema.texto && (
          <div className={`alerta-sistema ${mensajeSistema.tipo}`}>
            <span className="material-symbols-outlined">
              {mensajeSistema.tipo === "exito" ? "check_circle" : "error"}
            </span>
            <span>{mensajeSistema.texto}</span>
          </div>
        )}

        <form onSubmit={guardar}>
          <div className="campos-grid">
            {/* CÓDIGO DE COMPRA */}
            <div className="campo">
              <label htmlFor="codigo-compra">Código de Compra</label>
              <input
                id="codigo-compra"
                ref={codigoRef}
                type="text"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, pedidoRef)}
                maxLength={15}
                disabled={!formularioActivo || modo === "editar"}
                placeholder="Ej: COM00000000001"
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && (
                <small className="contador">{codigo.length}/15</small>
              )}
            </div>

            {/* PEDIDO A PROVEEDOR */}
            <div className="campo">
              <label htmlFor="pedido-compra">Pedido a Proveedor</label>
              <select
                id="pedido-compra"
                ref={pedidoRef}
                value={pedidoProveedor}
                onChange={(e) => seleccionarPedido(e.target.value)}
                onBlur={validarPedidoParaMover}
                onMouseDown={(e) => manejarIntentoCambio(e, validarCodigoParaMover)}
                onKeyDown={(e) => manejarTecla(e, validarPedidoParaMover, estadoRef)}
                disabled={!formularioActivo || modo === "editar"}
                className={errores.pedido ? "campo-error" : ""}
              >
                <option value="">Seleccione un pedido</option>
                {pedidosProveedor
                  ?.filter((p) => p.estado !== "CANCELADO" && p.estado !== "CANCELADA")
                  .map((p) => (
                    <option key={p.codigo} value={p.codigo}>
                      {p.codigo} - {p.nombreProveedor || p.proveedor}
                    </option>
                  ))}
              </select>
              {formularioActivo && errores.pedido && (
                <small className="error">⚠ {errores.pedido}</small>
              )}
            </div>

            {/* PROVEEDOR (HEREDADO) */}
            <div className="campo">
              <label>Proveedor</label>
              <input
                type="text"
                value={obtenerNombreProveedor(proveedor)}
                disabled
                placeholder="Heredado del pedido"
              />
            </div>

            {/* EMPLEADO (HEREDADO) */}
            <div className="campo">
              <label>Empleado Responsable</label>
              <input
                type="text"
                value={obtenerNombreEmpleado(empleado)}
                disabled
                placeholder="Heredado del pedido"
              />
            </div>

            {/* TOTAL DE COMPRA */}
            <div className="campo">
              <label>Total de Compra (Gs.)</label>
              <input
                type="text"
                value={Number(totalCompra).toLocaleString("es-PY", {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 2,
                })}
                disabled
              />
            </div>

            {/* ESTADO */}
            <div className="campo">
              <label htmlFor="estado-compra">Estado</label>
              <select
                id="estado-compra"
                ref={estadoRef}
                value={estado}
                onChange={(e) => {
                  setEstado(e.target.value);
                  setErrores((prev) => ({ ...prev, estado: "" }));
                }}
                onMouseDown={(e) => manejarIntentoCambio(e, validarPedidoParaMover)}
                disabled={!formularioActivo}
                className={errores.estado ? "campo-error" : ""}
              >
                <option value="REGISTRADA">REGISTRADA</option>
                <option value="RECIBIDA">RECIBIDA</option>
                <option value="PARCIAL">PARCIAL</option>
                <option value="CANCELADA">CANCELADA</option>
              </select>
              {formularioActivo && errores.estado && (
                <small className="error">⚠ {errores.estado}</small>
              )}
            </div>
          </div>

          {/* DETALLE DE COMPRA */}
          <div className="detalle-section">
            <h3>Detalle de Compra (Recepción de Productos)</h3>

            <div className="detalle-form">
              <div className="campo">
                <label>Agregar Producto</label>
                <select
                  ref={productoRef}
                  value={productoDetalle}
                  onChange={(e) => setProductoDetalle(e.target.value)}
                  disabled={!formularioActivo}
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

            <div className="tabla-contenedor">
              <table>
                <thead>
                  <tr>
                    <th>Código Prod.</th>
                    <th>Producto</th>
                    <th>Cant. Solicitada</th>
                    <th>Cant. Recibida</th>
                    <th>Precio Costo (Gs.)</th>
                    <th>Subtotal (Gs.)</th>
                    {formularioActivo && <th>Acción</th>}
                  </tr>
                </thead>
                <tbody>
                  {detalles.length === 0 ? (
                    <tr>
                      <td colSpan={formularioActivo ? "7" : "6"} className="sin-detalles">
                        No hay productos en el detalle de esta compra.
                      </td>
                    </tr>
                  ) : (
                    detalles.map((det, index) => (
                      <tr key={det.idDetalle || index}>
                        <td>{det.producto}</td>
                        <td>{det.nombreProducto}</td>
                        <td>{det.cantidad}</td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            max={det.cantidad}
                            value={det.cantidadRecibida}
                            disabled={!formularioActivo}
                            onChange={(e) => cambiarCantidad(index, e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={det.precioUnitario}
                            disabled={!formularioActivo}
                            onChange={(e) => cambiarPrecio(index, e.target.value)}
                          />
                        </td>
                        <td>
                          {Number(det.subtotal || 0).toLocaleString("es-PY", {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        {formularioActivo && (
                          <td>
                            <button
                              type="button"
                              className="btn-eliminar"
                              onClick={() => eliminarDetalle(det.idDetalle)}
                            >
                              Eliminar
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </form>
      </div>

      {/* NAVEGACIÓN */}
      <div className="botones-navegacion">
        <button
          type="button"
          onClick={primero}
          disabled={compras.length === 0 || indiceSeleccionado === 0}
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
          disabled={indiceSeleccionado === -1 || indiceSeleccionado >= compras.length - 1}
        >
          Siguiente <span className="material-symbols-outlined">navigate_next</span>
        </button>
        <button
          type="button"
          onClick={ultimo}
          disabled={compras.length === 0 || indiceSeleccionado === compras.length - 1}
        >
          Último <span className="material-symbols-outlined">last_page</span>
        </button>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={nuevaCompra} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button type="button" onClick={guardar} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button
          type="button"
          onClick={editar}
          disabled={indiceSeleccionado === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button
          type="button"
          onClick={activarDesactivar}
          disabled={indiceSeleccionado === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">sync_alt</span> Activar / Desactivar
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO DE COMPRAS */}
      <div className="compra-listado">
        <div className="listado-header">
          <h2>Compras Registradas</h2>
          <p className="descripcion-listado">
            Seleccione una compra para consultar o editar sus datos.
          </p>
        </div>

        {compras.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay compras registradas.</p>
          </div>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Pedido Prov.</th>
                  <th>Proveedor</th>
                  <th>Empleado</th>
                  <th>Total (Gs.)</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {compras.map((comp, index) => (
                  <tr
                    key={comp.codigo || index}
                    className={indiceSeleccionado === index ? "fila-seleccionada" : ""}
                    onClick={() => cargarCompra(index)}
                  >
                    <td>{index + 1}</td>
                    <td>{comp.codigo}</td>
                    <td>{comp.pedidoProveedor || "-"}</td>
                    <td>{obtenerNombreProveedor(comp.proveedor)}</td>
                    <td>{obtenerNombreEmpleado(comp.empleado)}</td>
                    <td>
                      {Number(comp.totalCompra || 0).toLocaleString("es-PY", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td>
                      <span className={`estado-${String(comp.estado || "").toLowerCase()}`}>
                        {comp.estado}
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

export default Compra;