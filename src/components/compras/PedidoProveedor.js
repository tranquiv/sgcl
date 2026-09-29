import { useRef, useState } from "react";
import "./PedidoProveedor.css";

function PedidoProveedor({
  pedidos,
  setPedidos,
  proveedores,
  productos,
  empleados,
  onVolver,
}) {
  const [modo, setModo] = useState("consulta");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(null);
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

  const codigoRef = useRef(null);
  const proveedorRef = useRef(null);
  const empleadoRef = useRef(null);
  const productoRef = useRef(null);
  const cantidadRef = useRef(null);

  // ==========================================
  // FORMULARIO ACTIVO
  // ==========================================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ==========================================
  // FECHA Y HORA
  // ==========================================

  const obtenerFechaHora = () => {
    const ahora = new Date();

    return (
      ahora.toLocaleDateString("es-PY") +
      " " +
      ahora.toLocaleTimeString("es-PY")
    );
  };

  // ==========================================
  // LIMPIAR FORMULARIO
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

    setIndiceSeleccionado(null);
  };

  // ==========================================
  // VERIFICAR CÓDIGO REPETIDO
  // ==========================================

  const codigoExiste = pedidos.some(
    (pedido, index) =>
      pedido.codigo.toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceSeleccionado
  );

  // ==========================================
  // CÓDIGO VÁLIDO
  // ==========================================

  const codigoValido =
    codigo.length >= 1 &&
    codigo.length <= 10 &&
    !codigoExiste;

  // ==========================================
  // PROVEEDOR VÁLIDO
  // ==========================================

  const proveedorEncontrado = proveedores.find(
    (item) => item.codigo === proveedor
  );

  const proveedorValido =
    codigoValido &&
    proveedor !== "" &&
    proveedorEncontrado &&
    proveedorEncontrado.estado !== "No";

  // ==========================================
  // EMPLEADO VÁLIDO
  // ==========================================

  const empleadoEncontrado = empleados.find(
    (item) => item.codigo === empleado
  );

  const empleadoValido =
    proveedorValido &&
    empleado !== "" &&
    empleadoEncontrado;

  // ==========================================
  // PRODUCTO VÁLIDO
  // ==========================================

  const productoEncontrado = productos.find(
    (item) => item.codigo === productoDetalle
  );

  const productoValido =
    empleadoValido &&
    productoDetalle !== "" &&
    productoEncontrado &&
    productoEncontrado.estado !== "No";

  // ==========================================
  // CANTIDAD VÁLIDA
  // ==========================================

  const cantidadNumero = Number(cantidadDetalle);

  const cantidadValida =
    productoValido &&
    cantidadDetalle !== "" &&
    Number.isInteger(cantidadNumero) &&
    cantidadNumero > 0;

  // ==========================================
  // CONTROLAR CÓDIGO
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo = valor.slice(0, 10);

    setCodigo(nuevoCodigo);

    // Si el código deja de ser válido,
    // limpiar los campos dependientes.
    if (
      nuevoCodigo.length === 0 ||
      nuevoCodigo.length > 10
    ) {
      setProveedor("");
      setEmpleado("");
      setProductoDetalle("");
      setCantidadDetalle("");
    }

    // Si cambia el código mientras se edita,
    // también limpiamos los datos dependientes.
    if (
      nuevoCodigo !== codigo &&
      nuevoCodigo.length < 10
    ) {
      setProveedor("");
      setEmpleado("");
      setProductoDetalle("");
      setCantidadDetalle("");
    }
  };

  // ==========================================
  // CAMBIAR PROVEEDOR
  // ==========================================

  const manejarProveedor = (e) => {
    const valor = e.target.value;

    setProveedor(valor);

    // Al cambiar proveedor se reinician
    // los campos que dependen de él.
    setEmpleado("");
    setProductoDetalle("");
    setCantidadDetalle("");
  };

  // ==========================================
  // CAMBIAR EMPLEADO
  // ==========================================

  const manejarEmpleado = (e) => {
    const valor = e.target.value;

    setEmpleado(valor);

    // Al cambiar empleado se reinicia
    // la selección del detalle.
    setProductoDetalle("");
    setCantidadDetalle("");
  };

  // ==========================================
  // CARGAR PEDIDO
  // ==========================================

  const cargarPedido = (indice) => {
    const pedido = pedidos[indice];

    if (!pedido) return;

    setIndiceSeleccionado(indice);

    setCodigo(pedido.codigo);
    setCodigoOriginal(pedido.codigo);
    setProveedor(pedido.proveedor);
    setEmpleado(pedido.empleado);
    setEstado(pedido.estado);
    setObservacion(pedido.observacion || "");
    setFechaPedido(pedido.fechaPedido);
    setDetalles(pedido.detalles || []);

    setProductoDetalle("");
    setCantidadDetalle("");

    setModo("consulta");
  };

  // ==========================================
  // AGREGAR DETALLE
  // ==========================================

  const agregarDetalle = () => {
    // Producto
    if (!productoDetalle) {
      alert("Seleccione un producto.");
      productoRef.current?.focus();
      return;
    }

    if (!productoEncontrado) {
      alert(
        "El producto seleccionado no existe."
      );
      productoRef.current?.focus();
      return;
    }

    if (productoEncontrado.estado === "No") {
      alert(
        "El producto seleccionado está inactivo."
      );
      productoRef.current?.focus();
      return;
    }

    // Cantidad
    const cantidad = Number(cantidadDetalle);

    if (
      cantidadDetalle === "" ||
      !Number.isInteger(cantidad) ||
      cantidad <= 0
    ) {
      alert(
        "La cantidad debe ser un número entero mayor a 0."
      );
      cantidadRef.current?.focus();
      return;
    }

    // Producto repetido
    const existeProducto = detalles.some(
      (item) =>
        item.producto === productoDetalle
    );

    if (existeProducto) {
      alert(
        "El producto ya fue agregado al pedido."
      );
      productoRef.current?.focus();
      return;
    }

    const nuevoDetalle = {
      idDetalle: `${codigo || "DET"}${Date.now()}`
        .slice(0, 15),

      producto: productoDetalle,

      nombreProducto:
        productoEncontrado.nombre ||
        productoDetalle,

      cantidad,
    };

    setDetalles([
      ...detalles,
      nuevoDetalle,
    ]);

    setProductoDetalle("");
    setCantidadDetalle("");

    productoRef.current?.focus();
  };

  // ==========================================
  // ELIMINAR DETALLE
  // ==========================================

  const eliminarDetalle = (indice) => {
    const nuevosDetalles =
      detalles.filter(
        (_, index) => index !== indice
      );

    setDetalles(nuevosDetalles);
  };

  // ==========================================
  // VALIDAR FORMULARIO
  // ==========================================

  const validarFormulario = () => {
    const codigoLimpio =
      codigo.trim().toUpperCase();

    // Código vacío
    if (!codigoLimpio) {
      alert(
        "El campo Código del Pedido no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return false;
    }

    // Código
    if (codigoLimpio.length > 10) {
      alert(
        "El código no puede superar los 10 caracteres."
      );
      codigoRef.current?.focus();
      return false;
    }

    // Código repetido
    if (codigoExiste) {
      alert(
        `El Código ${codigoLimpio} ya existe.`
      );
      codigoRef.current?.focus();
      return false;
    }

    // Proveedor
    if (!proveedor) {
      alert(
        "Seleccione un proveedor."
      );
      proveedorRef.current?.focus();
      return false;
    }

    const proveedorExiste =
      proveedores.some(
        (item) =>
          item.codigo === proveedor &&
          item.estado !== "No"
      );

    if (!proveedorExiste) {
      alert(
        "El proveedor seleccionado no existe o está inactivo."
      );
      proveedorRef.current?.focus();
      return false;
    }

    // Empleado
    if (!empleado) {
      alert(
        "Seleccione el empleado responsable."
      );
      empleadoRef.current?.focus();
      return false;
    }

    const empleadoExiste =
      empleados.some(
        (item) =>
          item.codigo === empleado
      );

    if (!empleadoExiste) {
      alert(
        "El empleado seleccionado no existe."
      );
      empleadoRef.current?.focus();
      return false;
    }

    // Detalles
    if (detalles.length === 0) {
      alert(
        "Debe agregar al menos un producto al pedido."
      );
      productoRef.current?.focus();
      return false;
    }

    // Productos
    const productosInvalidos =
      detalles.some((detalle) => {
        const producto =
          productos.find(
            (item) =>
              item.codigo ===
              detalle.producto
          );

        return (
          !producto ||
          producto.estado === "No"
        );
      });

    if (productosInvalidos) {
      alert(
        "Uno o más productos del pedido no existen o están inactivos."
      );
      return false;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert(
        "Debe seleccionar un estado."
      );
      return false;
    }

    return true;
  };

  // ==========================================
  // GUARDAR / ACTUALIZAR EN MYSQL
  // ==========================================

  const guardarPedido = async () => {
    if (!validarFormulario()) return;

    const pedido = {
      codigo:
        codigo.trim().toUpperCase(),

      proveedor,

      empleado,

      estado,

      observacion:
        observacion.trim(),

      detalles:
        detalles.map((detalle) => ({
          producto: detalle.producto,
          cantidad:
            Number(detalle.cantidad),
        })),
    };

    try {
      let respuesta;

      // NUEVO
      if (modo === "nuevo") {
        respuesta = await fetch(
          "http://localhost:5000/api/pedidos-proveedor",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify(pedido),
          }
        );
      }

      // EDITAR
      if (modo === "editar") {
        respuesta = await fetch(
          `http://localhost:5000/api/pedidos-proveedor/${codigoOriginal}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify(pedido),
          }
        );
      }

      const texto =
        await respuesta.text();

      let datos = {};

      try {
        datos =
          JSON.parse(texto);
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            "No se pudo guardar el pedido a proveedor."
        );
        return;
      }

      // NUEVO
      if (modo === "nuevo") {
        setPedidos([
          ...pedidos,
          datos.pedido,
        ]);

        alert(
          "Pedido a proveedor registrado correctamente."
        );
      }

      // EDITAR
      if (modo === "editar") {
        const pedidosActualizados =
          [...pedidos];

        pedidosActualizados[
          indiceSeleccionado
        ] = datos.pedido;

        setPedidos(
          pedidosActualizados
        );

        alert(
          "Pedido a proveedor actualizado correctamente."
        );
      }

      limpiarFormulario();
      setModo("consulta");

    } catch (error) {
      console.error(
        "Error al guardar pedido a proveedor:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ==========================================
  // NUEVO PEDIDO
  // ==========================================

  const nuevoPedido = () => {
    limpiarFormulario();

    setFechaPedido(
      obtenerFechaHora()
    );

    setEstado("REGISTRADO");

    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // ==========================================
  // EDITAR PEDIDO
  // ==========================================

  const editarPedido = () => {
    if (indiceSeleccionado === null) {
      alert(
        "Seleccione un pedido para editar."
      );
      return;
    }

    setCodigoOriginal(
      pedidos[indiceSeleccionado]
        .codigo
    );

    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // ==========================================
  // DESHACER
  // ==========================================

  const deshacer = () => {
    if (
      modo === "editar" &&
      indiceSeleccionado !== null
    ) {
      cargarPedido(
        indiceSeleccionado
      );
      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    alert(
      "No hay cambios para deshacer."
    );
  };

  // ==========================================
  // PRIMERO
  // ==========================================

  const primero = () => {
    if (pedidos.length === 0) return;

    cargarPedido(0);
  };

  // ==========================================
  // ANTERIOR
  // ==========================================

  const anterior = () => {
    if (pedidos.length === 0) return;

    if (indiceSeleccionado === null) {
      cargarPedido(0);
      return;
    }

    const nuevoIndice =
      Math.max(
        0,
        indiceSeleccionado - 1
      );

    cargarPedido(nuevoIndice);
  };

  // ==========================================
  // SIGUIENTE
  // ==========================================

  const siguiente = () => {
    if (pedidos.length === 0) return;

    if (indiceSeleccionado === null) {
      cargarPedido(0);
      return;
    }

    const nuevoIndice =
      Math.min(
        pedidos.length - 1,
        indiceSeleccionado + 1
      );

    cargarPedido(nuevoIndice);
  };

  // ==========================================
  // ÚLTIMO
  // ==========================================

  const ultimo = () => {
    if (pedidos.length === 0) return;

    cargarPedido(
      pedidos.length - 1
    );
  };

  // ==========================================
  // IMPRIMIR
  // ==========================================

  const imprimir = () => {
    window.print();
  };

  // ==========================================
  // SELECCIONAR PEDIDO
  // ==========================================

  const seleccionarPedido = (indice) => {
    cargarPedido(indice);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="pedido-proveedor-container">

      {/* ======================================
          ENCABEZADO
      ====================================== */}

      <div className="form-header">

        <div>
          <h2>
            Pedido a Proveedor
          </h2>

          <p>
            Registro de pedidos realizados a proveedores
          </p>
        </div>

        <div className="fecha-hora">

          <span>
            Fecha y hora
          </span>

          <strong>
            {fechaPedido ||
              obtenerFechaHora()}
          </strong>

        </div>

      </div>

      {/* ======================================
          FORMULARIO
      ====================================== */}

      <div className="form-grid">

        {/* CÓDIGO */}

        <div className="form-group">

          <label>
            Código del Pedido
          </label>

          <input
            ref={codigoRef}
            type="text"
            value={codigo}
            maxLength={10}
            disabled={!formularioActivo}
            onChange={manejarCodigo}
            placeholder="Ej: PED001"
          />

          {formularioActivo &&
            codigo.length > 0 &&
            codigo.length < 1 && (
              <small className="mensaje">
                El código no puede quedar vacío.
              </small>
            )}

          {formularioActivo &&
            codigoExiste &&
            codigo.length > 0 && (
              <small className="error">
                ⚠ El código "{codigo}" ya existe.
              </small>
            )}

          {formularioActivo &&
            codigo.length > 0 &&
            !codigoExiste && (
              <small className="mensaje">
                ✓ Código disponible.
              </small>
            )}

          {formularioActivo && (
            <small className="contador">
              {codigo.length}/10 caracteres
            </small>
          )}

        </div>

        {/* PROVEEDOR */}

        <div className="form-group">

          <label>
            Proveedor
          </label>

          <select
            ref={proveedorRef}
            value={proveedor}
            disabled={
              !formularioActivo ||
              !codigoValido
            }
            onChange={manejarProveedor}
          >

            <option value="">
              Seleccione un proveedor
            </option>

            {proveedores
              .filter(
                (item) =>
                  item.estado !== "No"
              )
              .map((item) => (
                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} -{" "}
                  {item.nombre}
                </option>
              ))}

          </select>

          {formularioActivo &&
            !codigoValido && (
              <small className="mensaje">
                Complete un código válido para habilitar este campo.
              </small>
            )}

          {formularioActivo &&
            codigoValido &&
            !proveedor && (
              <small className="mensaje">
                Seleccione un proveedor.
              </small>
            )}

          {formularioActivo &&
            proveedor &&
            proveedorValido && (
              <small className="mensaje">
                ✓ Proveedor válido.
              </small>
            )}

        </div>

        {/* EMPLEADO */}

        <div className="form-group">

          <label>
            Empleado Responsable
          </label>

          <select
            ref={empleadoRef}
            value={empleado}
            disabled={
              !formularioActivo ||
              !proveedorValido
            }
            onChange={manejarEmpleado}
          >

            <option value="">
              Seleccione un empleado
            </option>

            {empleados.map((item) => (
              <option
                key={item.codigo}
                value={item.codigo}
              >
                {item.codigo} -{" "}
                {item.nombre}{" "}
                {item.apellido || ""}
              </option>
            ))}

          </select>

          {formularioActivo &&
            !proveedorValido && (
              <small className="mensaje">
                Seleccione primero un proveedor válido.
              </small>
            )}

          {formularioActivo &&
            proveedorValido &&
            !empleado && (
              <small className="mensaje">
                Seleccione el empleado responsable.
              </small>
            )}

          {formularioActivo &&
            empleado &&
            empleadoValido && (
              <small className="mensaje">
                ✓ Empleado válido.
              </small>
            )}

        </div>

        {/* ESTADO */}

        <div className="form-group">

          <label>
            Estado
          </label>

          <select
            value={estado}
            disabled={
              !formularioActivo ||
              !empleadoValido
            }
            onChange={(e) =>
              setEstado(
                e.target.value
              )
            }
          >

            <option value="REGISTRADO">
              REGISTRADO
            </option>

            <option value="ENVIADO">
              ENVIADO
            </option>

            <option value="RECIBIDO">
              RECIBIDO
            </option>

            <option value="CANCELADO">
              CANCELADO
            </option>

          </select>

          {formularioActivo &&
            !empleadoValido && (
              <small className="mensaje">
                Complete primero los datos anteriores.
              </small>
            )}

        </div>

        {/* OBSERVACIÓN */}

        <div className="form-group form-group-full">

          <label>
            Observación
          </label>

          <input
            type="text"
            value={observacion}
            disabled={
              !formularioActivo ||
              !empleadoValido
            }
            onChange={(e) =>
              setObservacion(
                e.target.value
              )
            }
            placeholder={
              empleadoValido
                ? "Observación del pedido"
                : "Complete primero los datos anteriores"
            }
            maxLength={150}
          />

          {formularioActivo &&
            empleadoValido && (
              <small className="contador">
                {observacion.length}/150 caracteres
              </small>
            )}

        </div>

      </div>

      {/* ======================================
          DETALLE DEL PEDIDO
      ====================================== */}

      <div className="detalle-section">

        <h3>
          Detalle del Pedido
        </h3>

        <div className="detalle-form">

          {/* PRODUCTO */}

          <div className="form-group">

            <label>
              Producto
            </label>

            <select
              ref={productoRef}
              value={productoDetalle}
              disabled={
                !formularioActivo ||
                !empleadoValido
              }
              onChange={(e) =>
                setProductoDetalle(
                  e.target.value
                )
              }
            >

              <option value="">
                Seleccione un producto
              </option>

              {productos
                .filter(
                  (item) =>
                    item.estado !== "No"
                )
                .map((item) => (
                  <option
                    key={item.codigo}
                    value={item.codigo}
                  >
                    {item.codigo} -{" "}
                    {item.nombre}
                  </option>
                ))}

            </select>

            {formularioActivo &&
              !empleadoValido && (
                <small className="mensaje">
                  Complete primero el empleado responsable.
                </small>
              )}

            {formularioActivo &&
              empleadoValido &&
              !productoDetalle && (
                <small className="mensaje">
                  Seleccione un producto.
                </small>
              )}

            {formularioActivo &&
              productoValido && (
                <small className="mensaje">
                  ✓ Producto válido.
                </small>
              )}

          </div>

          {/* CANTIDAD */}

          <div className="form-group">

            <label>
              Cantidad
            </label>

            <input
              ref={cantidadRef}
              type="number"
              min="1"
              step="1"
              value={cantidadDetalle}
              disabled={
                !formularioActivo ||
                !productoValido
              }
              onChange={(e) =>
                setCantidadDetalle(
                  e.target.value
                )
              }
            />

            {formularioActivo &&
              !productoValido && (
                <small className="mensaje">
                  Seleccione primero un producto válido.
                </small>
              )}

            {formularioActivo &&
              productoValido &&
              cantidadDetalle === "" && (
                <small className="mensaje">
                  Ingrese una cantidad.
                </small>
              )}

            {formularioActivo &&
              productoValido &&
              cantidadDetalle !== "" &&
              (!Number.isInteger(
                cantidadNumero
              ) ||
                cantidadNumero <= 0) && (
                <small className="error">
                  ⚠ La cantidad debe ser un número entero mayor que 0.
                </small>
              )}

            {formularioActivo &&
              cantidadValida && (
                <small className="mensaje">
                  ✓ Cantidad válida.
                </small>
              )}

          </div>

          {/* BOTÓN AGREGAR */}

          <div className="detalle-boton">

            <button
              type="button"
              onClick={agregarDetalle}
              disabled={
                !formularioActivo ||
                !cantidadValida
              }
            >
              Agregar Producto
            </button>

          </div>

        </div>

        {/* TABLA DE DETALLES */}

        {detalles.length === 0 ? (

          <p className="sin-detalles">
            No hay productos agregados al pedido.
          </p>

        ) : (

          <div className="tabla-detalle">

            <table>

              <thead>

                <tr>
                  <th>#</th>
                  <th>Producto</th>
                  <th>Cantidad</th>

                  {modo !== "consulta" && (
                    <th>Acción</th>
                  )}

                </tr>

              </thead>

              <tbody>

                {detalles.map(
                  (detalle, index) => (

                    <tr
                      key={
                        detalle.idDetalle ||
                        `${detalle.producto}-${index}`
                      }
                    >

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {detalle.producto} -{" "}
                        {detalle.nombreProducto}
                      </td>

                      <td>
                        {detalle.cantidad}
                      </td>

                      {modo !== "consulta" && (
                        <td>

                          <button
                            type="button"
                            className="btn-eliminar"
                            onClick={() =>
                              eliminarDetalle(
                                index
                              )
                            }
                          >
                            Eliminar
                          </button>

                        </td>
                      )}

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* ======================================
          NAVEGACIÓN
      ====================================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={
            pedidos.length === 0
          }
        >
          Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            pedidos.length === 0 ||
            indiceSeleccionado === 0
          }
        >
          Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            pedidos.length === 0 ||
            indiceSeleccionado === null ||
            indiceSeleccionado >=
              pedidos.length - 1
          }
        >
          Siguiente
        </button>

        <button
          onClick={ultimo}
          disabled={
            pedidos.length === 0
          }
        >
          Último
        </button>

      </div>

      {/* ======================================
          OPERACIONES
      ====================================== */}

      <div className="botones-operacion">

        <button
          onClick={nuevoPedido}
        >
          Nuevo
        </button>

        <button
          onClick={guardarPedido}
          disabled={
            !formularioActivo
          }
        >
          Guardar
        </button>

        <button
          onClick={editarPedido}
          disabled={
            indiceSeleccionado === null ||
            modo !== "consulta"
          }
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={
            !formularioActivo
          }
        >
          Deshacer
        </button>

        <button
          onClick={imprimir}
        >
          Imprimir
        </button>

      </div>

      {/* ======================================
          LISTADO
      ====================================== */}

      <div className="tabla-container">

        <h3>
          Pedidos registrados
        </h3>

        {pedidos.length === 0 ? (

          <p className="sin-registros">
            No hay pedidos a proveedores registrados.
          </p>

        ) : (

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

              {pedidos.map(
                (pedido, index) => (

                  <tr
                    key={pedido.codigo}
                    className={
                      indiceSeleccionado ===
                      index
                        ? "fila-seleccionada"
                        : ""
                    }
                    onClick={() =>
                      seleccionarPedido(
                        index
                      )
                    }
                  >

                    <td>
                      {index + 1}
                    </td>

                    <td>
                      {pedido.codigo}
                    </td>

                    <td>
                      {pedido.proveedor} -{" "}
                      {pedido.nombreProveedor}
                    </td>

                    <td>
                      {pedido.empleado} -{" "}
                      {pedido.nombreEmpleado}
                    </td>

                    <td>
                      {pedido.fechaPedido}
                    </td>

                    <td>
                      {pedido.detalles?.length ||
                        0}
                    </td>

                    <td>

                      <span
                        className={`estado-${pedido.estado.toLowerCase()}`}
                      >
                        {pedido.estado}
                      </span>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        )}

      </div>

      {/* ======================================
          VOLVER
      ====================================== */}

      <div className="boton-volver">

        <button
          onClick={onVolver}
        >
          Volver
        </button>

      </div>

    </div>
  );
}

export default PedidoProveedor;