import { useState } from "react";
import "./Compra.css";

function Compra({
  compras,
  setCompras,
  proveedores,
  empleados,
  productos,
  pedidosProveedor,
  onVolver
}) {

  const obtenerFecha = () => {
    return new Date().toLocaleDateString("es-PY");
  };

  const obtenerHora = () => {
    return new Date().toLocaleTimeString("es-PY");
  };

  const [modo, setModo] = useState("consulta");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(0);

  const [codigo, setCodigo] = useState("");
  const [pedidoProveedor, setPedidoProveedor] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [totalCompra, setTotalCompra] = useState("");
  const [estado, setEstado] = useState("REGISTRADA");

  const [detalles, setDetalles] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState("");

  /*
  ============================================================
  LIMPIAR FORMULARIO
  ============================================================
  */

  const limpiarFormulario = () => {
    setCodigo("");
    setPedidoProveedor("");
    setProveedor("");
    setEmpleado("");
    setTotalCompra("");
    setEstado("REGISTRADA");
    setDetalles([]);
    setProductoDetalle("");
  };

  /*
  ============================================================
  CARGAR COMPRA
  ============================================================
  */

  const cargarCompra = (indice) => {

    if (compras.length === 0) {
      limpiarFormulario();
      return;
    }

    const compra = compras[indice];

    if (!compra) {
      return;
    }

    setIndiceSeleccionado(indice);

    setCodigo(compra.codigo || "");
    setPedidoProveedor(
      compra.pedidoProveedor || ""
    );
    setProveedor(compra.proveedor || "");
    setEmpleado(compra.empleado || "");
    setTotalCompra(
      compra.totalCompra || ""
    );
    setEstado(
      compra.estado || "REGISTRADA"
    );

    setDetalles(
      (compra.detalles || []).map(
        (detalle) => ({
          idDetalle:
            detalle.idDetalle ||
            `${compra.codigo}-${detalle.producto}`,

          producto:
            detalle.producto || "",

          nombreProducto:
            detalle.nombreProducto ||
            detalle.producto ||
            "",

          cantidad:
            Number(
              detalle.cantidad ||
              detalle.cantidadRecibida ||
              1
            ),

          cantidadRecibida:
            Number(
              detalle.cantidadRecibida ||
              detalle.cantidad ||
              1
            ),

          precioUnitario:
            Number(
              detalle.precioUnitario || 0
            ),

          subtotal:
            Number(
              detalle.subtotal || 0
            )
        })
      )
    );

    setProductoDetalle("");
  };

  /*
  ============================================================
  NUEVA COMPRA
  ============================================================
  */

  const nuevaCompra = () => {

    limpiarFormulario();

    setIndiceSeleccionado(compras.length);

    setModo("nuevo");
  };

  /*
  ============================================================
  DESHACER
  ============================================================
  */

  const cancelarEdicion = () => {

    if (compras.length > 0) {
      cargarCompra(indiceSeleccionado);
    } else {
      limpiarFormulario();
    }

    setModo("consulta");
  };

  /*
  ============================================================
  CÓDIGO EXISTENTE
  ============================================================
  */

  const codigoExiste = () => {

    const codigoMayuscula =
      codigo.trim().toUpperCase();

    return compras.some(
      (item, index) =>
        String(item.codigo || "")
          .toUpperCase() ===
          codigoMayuscula &&
        index !== indiceSeleccionado
    );
  };

  /*
  ============================================================
  CAMBIAR PEDIDO A PROVEEDOR
  ============================================================
  */

  const seleccionarPedido = (codigoPedido) => {

    setPedidoProveedor(codigoPedido);

    if (!codigoPedido) {
      setProveedor("");
      setEmpleado("");
      setDetalles([]);
      setTotalCompra("");
      return;
    }

    const pedido =
      pedidosProveedor.find(
        item =>
          item.codigo === codigoPedido
      );

    if (!pedido) {
      setProveedor("");
      setEmpleado("");
      setDetalles([]);
      setTotalCompra("");
      return;
    }

    setProveedor(
      pedido.proveedor || ""
    );

    setEmpleado(
      pedido.empleado || ""
    );

    const nuevosDetalles =
      (pedido.detalles || []).map(
        (detalle, index) => {

          const cantidad =
            Number(
              detalle.cantidad ||
              detalle.cantidadSolicitada ||
              0
            );

          return {
            idDetalle:
              detalle.idDetalle ||
              `${codigoPedido}-${String(
                index + 1
              ).padStart(5, "0")}`,

            producto:
              detalle.producto || "",

            nombreProducto:
              detalle.nombreProducto ||
              detalle.producto ||
              "",

            cantidad:
              cantidad,

            cantidadRecibida:
              cantidad,

            precioUnitario:
              Number(
                detalle.precioUnitario || 0
              ),

            subtotal:
              Number(
                detalle.precioUnitario || 0
              ) * cantidad
          };
        }
      );

    setDetalles(nuevosDetalles);

    calcularTotal(nuevosDetalles);
  };

  /*
  ============================================================
  CALCULAR TOTAL
  ============================================================
  */

  const calcularTotal = (listaDetalles) => {

    const total =
      listaDetalles.reduce(
        (acumulado, detalle) =>
          acumulado +
          (
            Number(
              detalle.cantidadRecibida ||
              detalle.cantidad ||
              0
            ) *
            Number(
              detalle.precioUnitario || 0
            )
          ),
        0
      );

    setTotalCompra(
      total.toFixed(2)
    );

    return total;
  };

  /*
  ============================================================
  CAMBIAR CANTIDAD
  ============================================================
  */

  const cambiarCantidad = (
    indice,
    valor
  ) => {

    let cantidad =
      Number(valor);

    if (
      isNaN(cantidad) ||
      cantidad < 0
    ) {
      cantidad = 0;
    }

    const nuevosDetalles =
      [...detalles];

    const detalle =
      nuevosDetalles[indice];

    if (!detalle) {
      return;
    }

    const cantidadMaxima =
      Number(
        detalle.cantidad ||
        detalle.cantidadSolicitada ||
        0
      );

    if (
      cantidadMaxima > 0 &&
      cantidad > cantidadMaxima
    ) {
      cantidad =
        cantidadMaxima;
    }

    const precio =
      Number(
        detalle.precioUnitario || 0
      );

    nuevosDetalles[indice] = {
      ...detalle,

      cantidad:
        cantidad,

      cantidadRecibida:
        cantidad,

      subtotal:
        cantidad * precio
    };

    setDetalles(
      nuevosDetalles
    );

    calcularTotal(
      nuevosDetalles
    );
  };

  /*
  ============================================================
  CAMBIAR PRECIO
  ============================================================
  */

  const cambiarPrecio = (
    indice,
    valor
  ) => {

    let precio =
      Number(valor);

    if (
      isNaN(precio) ||
      precio < 0
    ) {
      precio = 0;
    }

    const nuevosDetalles =
      [...detalles];

    const detalle =
      nuevosDetalles[indice];

    if (!detalle) {
      return;
    }

    const cantidad =
      Number(
        detalle.cantidadRecibida ||
        detalle.cantidad ||
        0
      );

    nuevosDetalles[indice] = {
      ...detalle,

      precioUnitario:
        precio,

      subtotal:
        cantidad * precio
    };

    setDetalles(
      nuevosDetalles
    );

    calcularTotal(
      nuevosDetalles
    );
  };

  /*
  ============================================================
  AGREGAR DETALLE
  ============================================================
  */

  const agregarDetalle = () => {

    if (!productoDetalle) {
      alert(
        "Seleccione un producto."
      );
      return;
    }

    const existe =
      detalles.some(
        item =>
          item.producto ===
          productoDetalle
      );

    if (existe) {
      alert(
        "El producto ya fue agregado a esta compra."
      );
      return;
    }

    const productoEncontrado =
      productos.find(
        item =>
          item.codigo ===
          productoDetalle
      );

    const nuevoDetalle = {

      idDetalle:
        `${codigo || "DET"}${Date.now()}`,

      producto:
        productoDetalle,

      nombreProducto:
        productoEncontrado?.nombre ||
        productoDetalle,

      cantidad: 1,

      cantidadRecibida: 1,

      precioUnitario: 0,

      subtotal: 0
    };

    const nuevosDetalles = [
      ...detalles,
      nuevoDetalle
    ];

    setDetalles(
      nuevosDetalles
    );

    setProductoDetalle("");

    calcularTotal(
      nuevosDetalles
    );
  };

  /*
  ============================================================
  ELIMINAR DETALLE
  ============================================================
  */

  const eliminarDetalle = (
    idDetalle
  ) => {

    const nuevosDetalles =
      detalles.filter(
        item =>
          item.idDetalle !==
          idDetalle
      );

    setDetalles(
      nuevosDetalles
    );

    calcularTotal(
      nuevosDetalles
    );
  };

  /*
  ============================================================
  GUARDAR / MODIFICAR
  ============================================================
  */

  const guardar = async () => {

    const codigoMayuscula =
      codigo.trim().toUpperCase();

    /*
    ------------------------------------------------------------
    VALIDACIONES
    ------------------------------------------------------------
    */

    if (!codigoMayuscula) {
      alert(
        "Debe ingresar el código de la compra."
      );
      return;
    }

    if (
      codigoMayuscula.length !== 10
    ) {
      alert(
        "El código de la compra debe tener exactamente 10 caracteres."
      );
      return;
    }

    /*
    El código solamente se verifica
    como duplicado al crear.
    Durante edición se mantiene
    el código original.
    */

    if (
      modo === "nuevo" &&
      codigoExiste()
    ) {
      alert(
        `El Código ${codigoMayuscula} ya existe.`
      );
      return;
    }

    if (!pedidoProveedor) {
      alert(
        "Debe seleccionar un pedido a proveedor."
      );
      return;
    }

    if (!proveedor) {
      alert(
        "Debe seleccionar un proveedor."
      );
      return;
    }

    if (!empleado) {
      alert(
        "Debe seleccionar un empleado."
      );
      return;
    }

    if (
      detalles.length === 0
    ) {
      alert(
        "Debe agregar al menos un producto a la compra."
      );
      return;
    }

    /*
    ------------------------------------------------------------
    VALIDAR DETALLES
    ------------------------------------------------------------
    */

    for (
      const detalle of detalles
    ) {

      const cantidad =
        Number(
          detalle.cantidadRecibida ||
          detalle.cantidad ||
          0
        );

      const precio =
        Number(
          detalle.precioUnitario ||
          0
        );

      if (
        cantidad <= 0
      ) {
        alert(
          `La cantidad del producto ${detalle.nombreProducto || detalle.producto} debe ser mayor a cero.`
        );
        return;
      }

      if (
        precio <= 0
      ) {
        alert(
          `Debe ingresar un precio unitario válido para ${detalle.nombreProducto || detalle.producto}.`
        );
        return;
      }
    }

    /*
    ------------------------------------------------------------
    CALCULAR TOTAL
    ------------------------------------------------------------
    */

    const totalCalculado =
      detalles.reduce(
        (total, detalle) =>
          total +
          (
            Number(
              detalle.cantidadRecibida ||
              detalle.cantidad ||
              0
            ) *
            Number(
              detalle.precioUnitario ||
              0
            )
          ),
        0
      );

    /*
    ------------------------------------------------------------
    DATOS QUE SE ENVÍAN AL BACKEND
    ------------------------------------------------------------
    */

    const compraData = {

      codigo:
        codigoMayuscula,

      pedidoProveedor:
        pedidoProveedor,

      proveedor:
        proveedor,

      empleado:
        empleado,

      totalCompra:
        totalCalculado,

      estado:
        estado,

      detalles:
        detalles.map(
          detalle => ({

            producto:
              detalle.producto,

            cantidadRecibida:
              Number(
                detalle.cantidadRecibida ||
                detalle.cantidad ||
                0
              ),

            precioUnitario:
              Number(
                detalle.precioUnitario ||
                0
              )
          })
        )
    };

    console.log(
      "Datos enviados de Compra:",
      compraData
    );

    /*
    ============================================================
    CONEXIÓN CON BACKEND
    ============================================================
    */

    try {

      let respuesta;

      /*
      ----------------------------------------------------------
      NUEVO
      ----------------------------------------------------------
      */

      if (
        modo === "nuevo"
      ) {

        respuesta =
          await fetch(
            "http://localhost:5000/api/compras",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body:
                JSON.stringify(
                  compraData
                )
            }
          );
      }

      /*
      ----------------------------------------------------------
      EDITAR
      ----------------------------------------------------------
      */

      if (
        modo === "editar"
      ) {

        const compraOriginal =
          compras[
            indiceSeleccionado
          ];

        if (!compraOriginal) {

          alert(
            "No se encontró la compra que desea modificar."
          );

          return;
        }

        /*
        IMPORTANTE:
        Se utiliza el código original
        para localizar la compra en MySQL.
        */

        respuesta =
          await fetch(
            `http://localhost:5000/api/compras/${encodeURIComponent(
              compraOriginal.codigo
            )}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body:
                JSON.stringify(
                  compraData
                )
            }
          );
      }

      /*
      ----------------------------------------------------------
      LEER RESPUESTA DEL SERVIDOR
      ----------------------------------------------------------
      */

      const texto =
        await respuesta.text();

      let datos = {};

      try {

        datos =
          texto
            ? JSON.parse(texto)
            : {};

      } catch {

        datos = {};
      }

      console.log(
        "Respuesta servidor Compra:",
        {
          status:
            respuesta.status,

          ok:
            respuesta.ok,

          datos:
            datos
        }
      );

      /*
      ----------------------------------------------------------
      ERROR
      ----------------------------------------------------------
      */

      if (
        !respuesta.ok
      ) {

        alert(
          datos.error ||
          datos.mensaje ||
          "No se pudo guardar la compra."
        );

        return;
      }

      /*
      ----------------------------------------------------------
      VOLVER A CONSULTAR MYSQL
      ----------------------------------------------------------
      */

      const respuestaCompras =
        await fetch(
          "http://localhost:5000/api/compras"
        );

      if (
        respuestaCompras.ok
      ) {

        const comprasActualizadas =
          await respuestaCompras.json();

        console.log(
          "Compras actualizadas desde MySQL:",
          comprasActualizadas
        );

        setCompras(
          comprasActualizadas
        );

        /*
        Buscar nuevamente la compra
        modificada/creada.
        */

        const indice =
          comprasActualizadas.findIndex(
            compra =>
              compra.codigo ===
              codigoMayuscula
          );

        if (
          indice >= 0
        ) {

          setIndiceSeleccionado(
            indice
          );
        }

      } else {

        /*
        Si falla solamente la recarga,
        mantenemos la información local.
        */

        const compraRespuesta =
          datos.compra || datos;

        if (
          modo === "nuevo"
        ) {

          setCompras([
            ...compras,
            compraRespuesta
          ]);

        } else {

          const copia =
            [...compras];

          copia[
            indiceSeleccionado
          ] =
            compraRespuesta;

          setCompras(
            copia
          );
        }
      }

      /*
      ----------------------------------------------------------
      FINALIZAR
      ----------------------------------------------------------
      */

      setModo(
        "consulta"
      );

      if (
        modo === "nuevo"
      ) {

        alert(
          "Compra registrada correctamente."
        );

      } else {

        alert(
          "Compra modificada correctamente."
        );
      }

    } catch (error) {

      console.error(
        "Error al guardar/modificar compra:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  /*
  ============================================================
  EDITAR
  ============================================================
  */

  const editar = () => {

    if (
      compras.length === 0
    ) {

      alert(
        "No existen compras para editar."
      );

      return;
    }

    setModo(
      "editar"
    );
  };

  /*
  ============================================================
  ACTIVAR / DESACTIVAR
  ============================================================
  */

  const activarDesactivar = () => {

    if (
      compras.length === 0
    ) {

      alert(
        "No existen compras registradas."
      );

      return;
    }

    const compra =
      compras[
        indiceSeleccionado
      ];

    const nuevoEstado =
      compra.estado ===
      "CANCELADA"
        ? "REGISTRADA"
        : "CANCELADA";

    const copia =
      [...compras];

    copia[
      indiceSeleccionado
    ] = {

      ...compra,

      estado:
        nuevoEstado
    };

    setCompras(
      copia
    );

    setEstado(
      nuevoEstado
    );
  };

  /*
  ============================================================
  IMPRIMIR
  ============================================================
  */

  const imprimir = () => {
    window.print();
  };

  /*
  ============================================================
  NAVEGACIÓN
  ============================================================
  */

  const primero = () => {

    if (
      compras.length === 0
    ) {
      return;
    }

    cargarCompra(0);

    setModo(
      "consulta"
    );
  };

  const anterior = () => {

    if (
      compras.length === 0
    ) {
      return;
    }

    const nuevoIndice =
      indiceSeleccionado > 0
        ? indiceSeleccionado - 1
        : 0;

    cargarCompra(
      nuevoIndice
    );

    setModo(
      "consulta"
    );
  };

  const siguiente = () => {

    if (
      compras.length === 0
    ) {
      return;
    }

    const nuevoIndice =
      indiceSeleccionado <
      compras.length - 1
        ? indiceSeleccionado + 1
        : compras.length - 1;

    cargarCompra(
      nuevoIndice
    );

    setModo(
      "consulta"
    );
  };

  const ultimo = () => {

    if (
      compras.length === 0
    ) {
      return;
    }

    cargarCompra(
      compras.length - 1
    );

    setModo(
      "consulta"
    );
  };

  const seleccionarCompra = (
    indice
  ) => {

    cargarCompra(
      indice
    );

    setModo(
      "consulta"
    );
  };

  /*
  ============================================================
  INFORMACIÓN
  ============================================================
  */

  const proveedorSeleccionado =
    proveedores.find(
      item =>
        item.codigo ===
        proveedor
    );

  const empleadoSeleccionado =
    empleados.find(
      item =>
        item.codigo ===
        empleado
    );

  /*
  ============================================================
  RENDER
  ============================================================
  */

  return (
    <div className="compra-container">

      {/* =====================================================
          ENCABEZADO
      ===================================================== */}

      <div className="form-header">

        <div>
          <label>
            DATOS DE LA EMPRESA
          </label>

          <span>
            Librería Ciclo
          </span>
        </div>

        <div>
          <label>
            MÓDULO
          </label>

          <span>
            Compras
          </span>
        </div>

        <div>
          <label>
            FECHA
          </label>

          <span>
            {obtenerFecha()}
          </span>
        </div>

        <div>
          <label>
            HORA
          </label>

          <span>
            {obtenerHora()}
          </span>
        </div>

      </div>

      {/* =====================================================
          FORMULARIO
      ===================================================== */}

      <div className="form-body">

        <div className="form-group">

          <label>
            Código de Compra
          </label>

          <input
            type="text"
            value={codigo}
            maxLength={10}

            disabled={
              modo === "consulta" ||
              modo === "editar"
            }

            onChange={(e) => {

              const valor =
                e.target.value
                  .toUpperCase()
                  .replace(
                    /[^A-Z0-9]/g,
                    ""
                  );

              setCodigo(
                valor
              );
            }}
          />

        </div>

        <div className="form-group">

          <label>
            Pedido a Proveedor
          </label>

          <select
            value={
              pedidoProveedor
            }

            disabled={
              modo === "consulta" ||
              modo === "editar"
            }

            onChange={(e) =>
              seleccionarPedido(
                e.target.value
              )
            }
          >

            <option value="">
              Seleccione un pedido
            </option>

            {pedidosProveedor
              ?.filter(
                pedido =>
                  pedido.estado !==
                    "CANCELADO" &&
                  pedido.estado !==
                    "CANCELADA"
              )
              .map(
                pedido => (
                  <option
                    key={
                      pedido.codigo
                    }
                    value={
                      pedido.codigo
                    }
                  >
                    {pedido.codigo}
                  </option>
                )
              )}

          </select>

        </div>

        <div className="form-group">

          <label>
            Proveedor
          </label>

          <select
            value={
              proveedor
            }

            disabled
          >

            <option value="">
              Seleccione
            </option>

            {proveedores
              .map(
                item => (
                  <option
                    key={
                      item.codigo
                    }
                    value={
                      item.codigo
                    }
                  >
                    {item.codigo} -{" "}
                    {item.nombre}
                  </option>
                )
              )}

          </select>

        </div>

        <div className="form-group">

          <label>
            Empleado
          </label>

          <select
            value={
              empleado
            }

            disabled
          >

            <option value="">
              Seleccione
            </option>

            {empleados
              .map(
                item => (
                  <option
                    key={
                      item.codigo
                    }
                    value={
                      item.codigo
                    }
                  >
                    {item.codigo} -{" "}
                    {item.nombre}{" "}
                    {item.apellido}
                  </option>
                )
              )}

          </select>

        </div>

        <div className="form-group">

          <label>
            Total de Compra
          </label>

          <input
            type="number"
            value={
              totalCompra
            }
            disabled
          />

        </div>

        <div className="form-group">

          <label>
            Estado
          </label>

          <select
            value={
              estado
            }

            disabled={
              modo === "consulta"
            }

            onChange={(e) =>
              setEstado(
                e.target.value
              )
            }
          >

            <option value="REGISTRADA">
              REGISTRADA
            </option>

            <option value="RECIBIDA">
              RECIBIDA
            </option>

            <option value="PARCIAL">
              PARCIAL
            </option>

            <option value="CANCELADA">
              CANCELADA
            </option>

          </select>

        </div>

      </div>

      {/* =====================================================
          DETALLE DE COMPRA
      ===================================================== */}

      <div className="detalle-container">

        <h3>
          Detalle de Compra
        </h3>

        <div className="detalle-form">

          <select
            value={
              productoDetalle
            }

            disabled={
              modo === "consulta" ||
              modo === "editar"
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
                item =>
                  item.estado !==
                  "No"
              )
              .map(
                item => (
                  <option
                    key={
                      item.codigo
                    }
                    value={
                      item.codigo
                    }
                  >
                    {item.codigo} -{" "}
                    {item.nombre}
                  </option>
                )
              )}

          </select>

          <button
            type="button"
            onClick={
              agregarDetalle
            }

            disabled={
              modo === "consulta" ||
              modo === "editar"
            }
          >
            + Agregar Producto
          </button>

        </div>

        <table>

          <thead>

            <tr>
              <th>
                ID Detalle
              </th>

              <th>
                Producto
              </th>

              <th>
                Cantidad
              </th>

              <th>
                Precio Unitario
              </th>

              <th>
                Subtotal
              </th>

              <th>
                Acción
              </th>
            </tr>

          </thead>

          <tbody>

            {detalles.length === 0 ? (

              <tr>

                <td colSpan="6">
                  No existen productos agregados.
                </td>

              </tr>

            ) : (

              detalles.map(
                (
                  detalle,
                  indice
                ) => (

                  <tr
                    key={
                      detalle.idDetalle
                    }
                  >

                    <td>
                      {
                        detalle.idDetalle
                      }
                    </td>

                    <td>
                      {
                        detalle.producto
                      }{" "}
                      -{" "}
                      {
                        detalle.nombreProducto
                      }
                    </td>

                    <td>

                      <input
                        type="number"
                        min="1"

                        value={
                          detalle.cantidadRecibida ||
                          detalle.cantidad ||
                          0
                        }

                        disabled={
                          modo === "consulta"
                        }

                        onChange={
                          (e) =>
                            cambiarCantidad(
                              indice,
                              e.target.value
                            )
                        }
                      />

                    </td>

                    <td>

                      <input
                        type="number"
                        min="0"
                        step="0.01"

                        value={
                          detalle.precioUnitario
                        }

                        disabled={
                          modo === "consulta"
                        }

                        onChange={
                          (e) =>
                            cambiarPrecio(
                              indice,
                              e.target.value
                            )
                        }
                      />

                    </td>

                    <td>

                      {Number(
                        detalle.subtotal ||
                        0
                      ).toLocaleString(
                        "es-PY",
                        {
                          minimumFractionDigits: 2
                        }
                      )}

                    </td>

                    <td>

                      <button
                        type="button"

                        onClick={() =>
                          eliminarDetalle(
                            detalle.idDetalle
                          )
                        }

                        disabled={
                          modo === "consulta"
                        }
                      >
                        Eliminar
                      </button>

                    </td>

                  </tr>
                )
              )

            )}

          </tbody>

        </table>

      </div>

      {/* =====================================================
          INFORMACIÓN
      ===================================================== */}

      {proveedorSeleccionado && (

        <div className="info-mensaje">

          Proveedor seleccionado:{" "}

          <strong>
            {
              proveedorSeleccionado.nombre
            }
          </strong>

        </div>

      )}

      {empleadoSeleccionado && (

        <div className="info-mensaje">

          Empleado responsable:{" "}

          <strong>
            {
              empleadoSeleccionado.nombre
            }
          </strong>

        </div>

      )}

      {/* =====================================================
          NAVEGACIÓN
      ===================================================== */}

      <div className="navegacion-botones">

        <button
          onClick={
            primero
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={
            anterior
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={
            siguiente
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={
            ultimo
          }
        >
          Último ⏭
        </button>

      </div>

      {/* =====================================================
          OPERACIONES
      ===================================================== */}

      <div className="operaciones-botones">

        <button
          onClick={
            nuevaCompra
          }
        >
          Nuevo
        </button>

        <button
          onClick={
            guardar
          }

          disabled={
            modo === "consulta"
          }
        >
          Guardar
        </button>

        <button
          onClick={
            editar
          }

          disabled={
            modo !== "consulta" ||
            compras.length === 0
          }
        >
          Editar
        </button>

        <button
          onClick={
            cancelarEdicion
          }

          disabled={
            modo === "consulta"
          }
        >
          Deshacer
        </button>

        <button
          onClick={
            activarDesactivar
          }

          disabled={
            compras.length === 0
          }
        >
          Activar / Desactivar
        </button>

        <button
          onClick={
            imprimir
          }
        >
          Imprimir
        </button>

      </div>

      {/* =====================================================
          LISTADO
      ===================================================== */}

      <div className="listado-container">

        <h3>
          Compras Registradas
        </h3>

        <table>

          <thead>

            <tr>

              <th>
                Código
              </th>

              <th>
                Pedido
              </th>

              <th>
                Proveedor
              </th>

              <th>
                Empleado
              </th>

              <th>
                Total
              </th>

              <th>
                Estado
              </th>

              <th>
                Detalles
              </th>

            </tr>

          </thead>

          <tbody>

            {compras.length === 0 ? (

              <tr>

                <td colSpan="7">
                  No existen compras registradas.
                </td>

              </tr>

            ) : (

              compras.map(
                (
                  compra,
                  index
                ) => {

                  const proveedorFila =
                    proveedores.find(
                      item =>
                        item.codigo ===
                        compra.proveedor
                    );

                  const empleadoFila =
                    empleados.find(
                      item =>
                        item.codigo ===
                        compra.empleado
                    );

                  return (

                    <tr
                      key={
                        compra.codigo
                      }

                      onClick={() =>
                        seleccionarCompra(
                          index
                        )
                      }

                      className={
                        index ===
                        indiceSeleccionado
                          ? "fila-seleccionada"
                          : ""
                      }
                    >

                      <td>
                        {
                          compra.codigo
                        }
                      </td>

                      <td>
                        {
                          compra.pedidoProveedor ||
                          "-"
                        }
                      </td>

                      <td>
                        {
                          compra.proveedor
                        }{" "}
                        -{" "}
                        {
                          proveedorFila?.nombre ||
                          "Sin nombre"
                        }
                      </td>

                      <td>
                        {
                          compra.empleado
                        }{" "}
                        -{" "}
                        {
                          empleadoFila?.nombre ||
                          "Sin nombre"
                        }
                      </td>

                      <td>

                        {Number(
                          compra.totalCompra ||
                          0
                        ).toLocaleString(
                          "es-PY",
                          {
                            minimumFractionDigits: 2
                          }
                        )}

                      </td>

                      <td>
                        {
                          compra.estado
                        }
                      </td>

                      <td>
                        {
                          compra.detalles?.length ||
                          0
                        }
                      </td>

                    </tr>
                  );
                }
              )

            )}

          </tbody>

        </table>

      </div>

      {/* =====================================================
          VOLVER
      ===================================================== */}

      <div className="salir-container">

        <button
          onClick={
            onVolver
          }
        >
          ↩ Volver
        </button>

      </div>

    </div>
  );
}

export default Compra;