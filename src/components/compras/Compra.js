import { useState } from "react";
import "./Compra.css";

function Compra({
  compras,
  setCompras,
  proveedores,
  empleados,
  productos,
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
  const [proveedor, setProveedor] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [totalCompra, setTotalCompra] = useState("");
  const [estado, setEstado] = useState("REGISTRADA");

  const [detalles, setDetalles] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState("");

  const limpiarFormulario = () => {
    setCodigo("");
    setProveedor("");
    setEmpleado("");
    setTotalCompra("");
    setEstado("REGISTRADA");
    setDetalles([]);
    setProductoDetalle("");
  };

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
    setProveedor(compra.proveedor || "");
    setEmpleado(compra.empleado || "");
    setTotalCompra(compra.totalCompra || "");
    setEstado(compra.estado || "REGISTRADA");

    setDetalles(compra.detalles || []);
    setProductoDetalle("");
  };

  const nuevaCompra = () => {

    limpiarFormulario();

    setIndiceSeleccionado(compras.length);
    setModo("nuevo");
  };

  const cancelarEdicion = () => {

    if (compras.length > 0) {
      cargarCompra(indiceSeleccionado);
    } else {
      limpiarFormulario();
    }

    setModo("consulta");
  };

  const codigoExiste = () => {

    return compras.some(
      (item, index) =>
        item.codigo === codigo &&
        index !== indiceSeleccionado
    );
  };

  const guardar = () => {

    if (!codigo.trim()) {
      alert("Debe ingresar el código de la compra.");
      return;
    }

    if (!proveedor) {
      alert("Debe seleccionar un proveedor.");
      return;
    }

    if (!empleado) {
      alert("Debe seleccionar un empleado.");
      return;
    }

    if (!totalCompra || Number(totalCompra) <= 0) {
      alert("Debe ingresar un total de compra válido.");
      return;
    }

    if (detalles.length === 0) {
      alert("Debe agregar al menos un producto a la compra.");
      return;
    }

    if (codigoExiste()) {
      alert(`El Código ${codigo} ya existe.`);
      return;
    }

    const nuevaCompraData = {
      codigo: codigo.toUpperCase(),
      proveedor,
      empleado,
      totalCompra: Number(totalCompra),
      estado,
      detalles
    };

    if (modo === "nuevo") {

      setCompras([
        ...compras,
        nuevaCompraData
      ]);

      setIndiceSeleccionado(compras.length);

      alert("Compra registrada correctamente.");

    } else if (modo === "editar") {

      const copia = [...compras];

      copia[indiceSeleccionado] = nuevaCompraData;

      setCompras(copia);

      alert("Compra modificada correctamente.");
    }

    setModo("consulta");
  };

  const editar = () => {

    if (compras.length === 0) {
      alert("No existen compras para editar.");
      return;
    }

    setModo("editar");
  };

  const agregarDetalle = () => {

    if (!productoDetalle) {
      alert("Seleccione un producto.");
      return;
    }

    const existe = detalles.some(
      item => item.producto === productoDetalle
    );

    if (existe) {
      alert("El producto ya fue agregado a esta compra.");
      return;
    }

    const productoEncontrado = productos.find(
      item => item.codigo === productoDetalle
    );

    const nuevoDetalle = {
      idDetalle:
        `${codigo || "DET"}${Date.now()}`,
      producto: productoDetalle,
      nombreProducto:
        productoEncontrado?.nombre || productoDetalle
    };

    setDetalles([
      ...detalles,
      nuevoDetalle
    ]);

    setProductoDetalle("");
  };

  const eliminarDetalle = (idDetalle) => {

    setDetalles(
      detalles.filter(
        item => item.idDetalle !== idDetalle
      )
    );
  };

  const activarDesactivar = () => {

    if (compras.length === 0) {
      alert("No existen compras registradas.");
      return;
    }

    const copia = [...compras];

    copia[indiceSeleccionado] = {
      ...copia[indiceSeleccionado],
      estado:
        copia[indiceSeleccionado].estado === "CANCELADA"
          ? "REGISTRADA"
          : "CANCELADA"
    };

    setCompras(copia);

    setEstado(copia[indiceSeleccionado].estado);
  };

  const imprimir = () => {
    window.print();
  };

  const primero = () => {

    if (compras.length === 0) {
      return;
    }

    cargarCompra(0);
    setModo("consulta");
  };

  const anterior = () => {

    if (compras.length === 0) {
      return;
    }

    const nuevoIndice =
      indiceSeleccionado > 0
        ? indiceSeleccionado - 1
        : 0;

    cargarCompra(nuevoIndice);
    setModo("consulta");
  };

  const siguiente = () => {

    if (compras.length === 0) {
      return;
    }

    const nuevoIndice =
      indiceSeleccionado < compras.length - 1
        ? indiceSeleccionado + 1
        : compras.length - 1;

    cargarCompra(nuevoIndice);
    setModo("consulta");
  };

  const ultimo = () => {

    if (compras.length === 0) {
      return;
    }

    cargarCompra(compras.length - 1);
    setModo("consulta");
  };

  const seleccionarCompra = (indice) => {

    cargarCompra(indice);
    setModo("consulta");
  };

  const proveedorSeleccionado =
    proveedores.find(
      item => item.codigo === proveedor
    );

  const empleadoSeleccionado =
    empleados.find(
      item => item.codigo === empleado
    );

  return (
    <div className="compra-container">

      {/* =====================================================
          ENCABEZADO
      ===================================================== */}

      <div className="form-header">

        <div>
          <label>DATOS DE LA EMPRESA</label>
          <span>Librería Ciclo</span>
        </div>

        <div>
          <label>MÓDULO</label>
          <span>Compras</span>
        </div>

        <div>
          <label>FECHA</label>
          <span>{obtenerFecha()}</span>
        </div>

        <div>
          <label>HORA</label>
          <span>{obtenerHora()}</span>
        </div>

      </div>

      {/* =====================================================
          FORMULARIO
      ===================================================== */}

      <div className="form-body">

        <div className="form-group">

          <label>Código de Compra</label>

          <input
            type="text"
            value={codigo}
            maxLength={10}
            disabled={modo === "consulta"}
            onChange={(e) => {

              const valor =
                e.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, "");

              setCodigo(valor);
            }}
          />

        </div>

        <div className="form-group">

          <label>Proveedor</label>

          <select
            value={proveedor}
            disabled={modo === "consulta"}
            onChange={(e) =>
              setProveedor(e.target.value)
            }
          >

            <option value="">
              Seleccione un proveedor
            </option>

            {proveedores
              .filter(item => item.estado !== "No")
              .map(item => (
                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} - {item.nombre}
                </option>
              ))}

          </select>

        </div>

        <div className="form-group">

          <label>Empleado</label>

          <select
            value={empleado}
            disabled={modo === "consulta"}
            onChange={(e) =>
              setEmpleado(e.target.value)
            }
          >

            <option value="">
              Seleccione un empleado
            </option>

            {empleados
              .filter(item => item.estado !== "No")
              .map(item => (
                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} - {item.nombre}
                </option>
              ))}

          </select>

        </div>

        <div className="form-group">

          <label>Total de Compra</label>

          <input
            type="number"
            min="0"
            step="0.01"
            value={totalCompra}
            disabled={modo === "consulta"}
            onChange={(e) =>
              setTotalCompra(e.target.value)
            }
          />

        </div>

        <div className="form-group">

          <label>Estado</label>

          <select
            value={estado}
            disabled={modo === "consulta"}
            onChange={(e) =>
              setEstado(e.target.value)
            }
          >

            <option value="REGISTRADA">
              REGISTRADA
            </option>

            <option value="RECIBIDA">
              RECIBIDA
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

        <h3>Detalle de Compra</h3>

        <div className="detalle-form">

          <select
            value={productoDetalle}
            disabled={modo === "consulta"}
            onChange={(e) =>
              setProductoDetalle(e.target.value)
            }
          >

            <option value="">
              Seleccione un producto
            </option>

            {productos
              .filter(item => item.estado !== "No")
              .map(item => (
                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} - {item.nombre}
                </option>
              ))}

          </select>

          <button
            type="button"
            onClick={agregarDetalle}
            disabled={modo === "consulta"}
          >
            + Agregar Producto
          </button>

        </div>

        <table>

          <thead>
            <tr>
              <th>ID Detalle</th>
              <th>Producto</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>

            {detalles.length === 0 ? (

              <tr>
                <td colSpan="3">
                  No existen productos agregados.
                </td>
              </tr>

            ) : (

              detalles.map((detalle) => (
                <tr key={detalle.idDetalle}>

                  <td>
                    {detalle.idDetalle}
                  </td>

                  <td>
                    {detalle.producto} -{" "}
                    {detalle.nombreProducto}
                  </td>

                  <td>

                    <button
                      type="button"
                      onClick={() =>
                        eliminarDetalle(
                          detalle.idDetalle
                        )
                      }
                      disabled={modo === "consulta"}
                    >
                      Eliminar
                    </button>

                  </td>

                </tr>
              ))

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
            {proveedorSeleccionado.nombre}
          </strong>
        </div>
      )}

      {empleadoSeleccionado && (
        <div className="info-mensaje">
          Empleado responsable:{" "}
          <strong>
            {empleadoSeleccionado.nombre}
          </strong>
        </div>
      )}

      {/* =====================================================
          NAVEGACIÓN
      ===================================================== */}

      <div className="navegacion-botones">

        <button onClick={primero}>
          ⏮ Primero
        </button>

        <button onClick={anterior}>
          ◀ Anterior
        </button>

        <button onClick={siguiente}>
          Siguiente ▶
        </button>

        <button onClick={ultimo}>
          Último ⏭
        </button>

      </div>

      {/* =====================================================
          OPERACIONES
      ===================================================== */}

      <div className="operaciones-botones">

        <button onClick={nuevaCompra}>
          Nuevo
        </button>

        <button
          onClick={guardar}
          disabled={modo === "consulta"}
        >
          Guardar
        </button>

        <button
          onClick={editar}
          disabled={
            modo !== "consulta" ||
            compras.length === 0
          }
        >
          Editar
        </button>

        <button
          onClick={cancelarEdicion}
          disabled={modo === "consulta"}
        >
          Deshacer
        </button>

        <button
          onClick={activarDesactivar}
          disabled={compras.length === 0}
        >
          Activar / Desactivar
        </button>

        <button onClick={imprimir}>
          Imprimir
        </button>

      </div>

      {/* =====================================================
          LISTADO
      ===================================================== */}

      <div className="listado-container">

        <h3>Compras Registradas</h3>

        <table>

          <thead>

            <tr>
              <th>Código</th>
              <th>Proveedor</th>
              <th>Empleado</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Detalles</th>
            </tr>

          </thead>

          <tbody>

            {compras.length === 0 ? (

              <tr>
                <td colSpan="6">
                  No existen compras registradas.
                </td>
              </tr>

            ) : (

              compras.map((compra, index) => {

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
                    key={compra.codigo}
                    onClick={() =>
                      seleccionarCompra(index)
                    }
                    className={
                      index === indiceSeleccionado
                        ? "fila-seleccionada"
                        : ""
                    }
                  >

                    <td>
                      {compra.codigo}
                    </td>

                    <td>
                      {compra.proveedor}
                      {" - "}
                      {proveedorFila?.nombre ||
                        "Sin nombre"}
                    </td>

                    <td>
                      {compra.empleado}
                      {" - "}
                      {empleadoFila?.nombre ||
                        "Sin nombre"}
                    </td>

                    <td>
                      {Number(
                        compra.totalCompra || 0
                      ).toLocaleString(
                        "es-PY",
                        {
                          minimumFractionDigits: 2
                        }
                      )}
                    </td>

                    <td>
                      {compra.estado}
                    </td>

                    <td>
                      {compra.detalles?.length || 0}
                    </td>

                  </tr>
                );
              })

            )}

          </tbody>

        </table>

      </div>

      {/* =====================================================
          VOLVER
      ===================================================== */}

      <div className="salir-container">

        <button onClick={onVolver}>
          ↩ Volver
        </button>

      </div>

    </div>
  );
}

export default Compra;