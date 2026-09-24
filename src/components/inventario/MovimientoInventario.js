import { useEffect, useRef, useState } from "react";
import "./MovimientoInventario.css";

function MovimientoInventario({
  movimientos,
  setMovimientos,
  productos,
  empleados,
  onVolver,
}) {
  const [modo, setModo] = useState("consulta");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(null);

  const [codigo, setCodigo] = useState("");
  const [producto, setProducto] = useState("");
  const [tipoMovimiento, setTipoMovimiento] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [motivo, setMotivo] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [fechaMovimiento, setFechaMovimiento] = useState("");

  const codigoRef = useRef(null);
  const productoRef = useRef(null);
  const tipoRef = useRef(null);
  const cantidadRef = useRef(null);
  const motivoRef = useRef(null);
  const empleadoRef = useRef(null);

  const obtenerFechaHora = () => {
    const ahora = new Date();

    return (
      ahora.toLocaleDateString("es-PY") +
      " " +
      ahora.toLocaleTimeString("es-PY")
    );
  };

  const limpiarFormulario = () => {
    setCodigo("");
    setProducto("");
    setTipoMovimiento("");
    setCantidad("");
    setMotivo("");
    setEmpleado("");
    setFechaMovimiento("");
    setIndiceSeleccionado(null);
  };

  const cargarMovimiento = (indice) => {
    const movimiento = movimientos[indice];

    if (!movimiento) return;

    setIndiceSeleccionado(indice);
    setCodigo(movimiento.codigo);
    setProducto(movimiento.producto);
    setTipoMovimiento(movimiento.tipoMovimiento);
    setCantidad(movimiento.cantidad);
    setMotivo(movimiento.motivo);
    setEmpleado(movimiento.empleado);
    setFechaMovimiento(movimiento.fechaMovimiento);

    setModo("consulta");
  };

  const existeCodigo = (valor, indiceExcluir = null) => {
    return movimientos.some(
      (item, index) =>
        item.codigo.toUpperCase() === valor.toUpperCase() &&
        index !== indiceExcluir
    );
  };

  const validarFormulario = () => {
    const codigoLimpio = codigo.trim().toUpperCase();
    const cantidadNumero = Number(cantidad);

    if (!codigoLimpio) {
      alert("Ingrese el código del movimiento.");
      codigoRef.current?.focus();
      return false;
    }

    if (
      existeCodigo(
        codigoLimpio,
        modo === "editar" ? indiceSeleccionado : null
      )
    ) {
      alert(`El Código ${codigoLimpio} ya existe.`);
      codigoRef.current?.focus();
      return false;
    }

    if (!producto) {
      alert("Seleccione un producto.");
      productoRef.current?.focus();
      return false;
    }

    if (!tipoMovimiento) {
      alert("Seleccione el tipo de movimiento.");
      tipoRef.current?.focus();
      return false;
    }

    if (
      cantidad === "" ||
      !Number.isInteger(cantidadNumero) ||
      cantidadNumero <= 0
    ) {
      alert("La cantidad debe ser un número entero mayor a 0.");
      cantidadRef.current?.focus();
      return false;
    }

    if (!motivo.trim()) {
      alert("Ingrese el motivo del movimiento.");
      motivoRef.current?.focus();
      return false;
    }

    if (!empleado) {
      alert("Seleccione el empleado responsable.");
      empleadoRef.current?.focus();
      return false;
    }

    return true;
  };

  const guardarMovimiento = () => {
    if (!validarFormulario()) return;

    const productoSeleccionado = productos.find(
      (item) => item.codigo === producto
    );

    const empleadoSeleccionado = empleados.find(
      (item) => item.codigo === empleado
    );

    const movimiento = {
      codigo: codigo.trim().toUpperCase(),
      producto,
      nombreProducto: productoSeleccionado?.nombre || producto,
      tipoMovimiento,
      cantidad: Number(cantidad),
      motivo: motivo.trim(),
      empleado,
      nombreEmpleado: empleadoSeleccionado
        ? `${empleadoSeleccionado.nombre} ${
            empleadoSeleccionado.apellido || ""
          }`.trim()
        : empleado,
      fechaMovimiento: fechaMovimiento || obtenerFechaHora(),
    };

    if (modo === "nuevo") {
      setMovimientos([...movimientos, movimiento]);
      alert("Movimiento de inventario registrado correctamente.");
    }

    if (modo === "editar") {
      const movimientosActualizados = [...movimientos];
      movimientosActualizados[indiceSeleccionado] = movimiento;

      setMovimientos(movimientosActualizados);
      alert("Movimiento de inventario actualizado correctamente.");
    }

    limpiarFormulario();
    setModo("consulta");
  };

  const nuevoMovimiento = () => {
    limpiarFormulario();
    setFechaMovimiento(obtenerFechaHora());
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const editarMovimiento = () => {
    if (indiceSeleccionado === null) {
      alert("Seleccione un movimiento para editar.");
      return;
    }

    setModo("editar");
    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const deshacer = () => {
    if (indiceSeleccionado !== null && modo === "consulta") {
      cargarMovimiento(indiceSeleccionado);
    } else {
      limpiarFormulario();
      setModo("consulta");
    }
  };

  const primero = () => {
    if (movimientos.length === 0) return;
    cargarMovimiento(0);
  };

  const anterior = () => {
    if (movimientos.length === 0) return;

    if (indiceSeleccionado === null) {
      cargarMovimiento(0);
      return;
    }

    const nuevoIndice = Math.max(0, indiceSeleccionado - 1);
    cargarMovimiento(nuevoIndice);
  };

  const siguiente = () => {
    if (movimientos.length === 0) return;

    if (indiceSeleccionado === null) {
      cargarMovimiento(0);
      return;
    }

    const nuevoIndice = Math.min(
      movimientos.length - 1,
      indiceSeleccionado + 1
    );

    cargarMovimiento(nuevoIndice);
  };

  const ultimo = () => {
    if (movimientos.length === 0) return;
    cargarMovimiento(movimientos.length - 1);
  };

  const seleccionarMovimiento = (indice) => {
    cargarMovimiento(indice);
  };

  const imprimir = () => {
    window.print();
  };

  const puedeEditar = indiceSeleccionado !== null;

  const productoNombre = (codigoProducto) => {
    const productoEncontrado = productos.find(
      (item) => item.codigo === codigoProducto
    );

    return productoEncontrado
      ? `${productoEncontrado.codigo} - ${productoEncontrado.nombre}`
      : codigoProducto;
  };

  const empleadoNombre = (codigoEmpleado) => {
    const empleadoEncontrado = empleados.find(
      (item) => item.codigo === codigoEmpleado
    );

    if (!empleadoEncontrado) return codigoEmpleado;

    return `${empleadoEncontrado.codigo} - ${empleadoEncontrado.nombre} ${
      empleadoEncontrado.apellido || ""
    }`.trim();
  };

  useEffect(() => {
    if (modo === "nuevo") {
      setFechaMovimiento(obtenerFechaHora());
    }
  }, [modo]);

  return (
    <div className="movimiento-inventario-container">
      <div className="form-header">
        <div>
          <h2>Movimiento de Inventario</h2>
          <p>Registro y control de movimientos de existencias</p>
        </div>

        <div className="fecha-hora">
          <span>Fecha y hora</span>
          <strong>
            {fechaMovimiento || obtenerFechaHora()}
          </strong>
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Código del Movimiento</label>
          <input
            ref={codigoRef}
            type="text"
            value={codigo}
            maxLength={15}
            disabled={modo === "consulta"}
            onChange={(e) =>
              setCodigo(
                e.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, "")
              )
            }
          />
        </div>

        <div className="form-group">
          <label>Producto</label>
          <select
            ref={productoRef}
            value={producto}
            disabled={modo === "consulta"}
            onChange={(e) => setProducto(e.target.value)}
          >
            <option value="">Seleccione un producto</option>

            {productos
              .filter((item) => item.estado !== "No")
              .map((item) => (
                <option key={item.codigo} value={item.codigo}>
                  {item.codigo} - {item.nombre}
                </option>
              ))}
          </select>
        </div>

        <div className="form-group">
          <label>Tipo de Movimiento</label>
          <select
            ref={tipoRef}
            value={tipoMovimiento}
            disabled={modo === "consulta"}
            onChange={(e) => setTipoMovimiento(e.target.value)}
          >
            <option value="">Seleccione un tipo</option>
            <option value="ENTRADA">ENTRADA</option>
            <option value="SALIDA">SALIDA</option>
            <option value="AJUSTE">AJUSTE</option>
          </select>
        </div>

        <div className="form-group">
          <label>Cantidad</label>
          <input
            ref={cantidadRef}
            type="number"
            min="1"
            value={cantidad}
            disabled={modo === "consulta"}
            onChange={(e) => setCantidad(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Motivo</label>
          <input
            ref={motivoRef}
            type="text"
            value={motivo}
            disabled={modo === "consulta"}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Motivo del movimiento"
          />
        </div>

        <div className="form-group">
          <label>Empleado Responsable</label>
          <select
            ref={empleadoRef}
            value={empleado}
            disabled={modo === "consulta"}
            onChange={(e) => setEmpleado(e.target.value)}
          >
            <option value="">Seleccione un empleado</option>

            {empleados
              .filter((item) => item.estado !== "No")
              .map((item) => (
                <option key={item.codigo} value={item.codigo}>
                  {item.codigo} - {item.nombre}{" "}
                  {item.apellido || ""}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div className="botones-navegacion">
        <button onClick={primero}>Primero</button>
        <button onClick={anterior}>Anterior</button>
        <button onClick={siguiente}>Siguiente</button>
        <button onClick={ultimo}>Último</button>
      </div>

      <div className="botones-operacion">
        <button onClick={nuevoMovimiento}>Nuevo</button>

        <button
          onClick={guardarMovimiento}
          disabled={modo === "consulta"}
        >
          Guardar
        </button>

        <button
          onClick={editarMovimiento}
          disabled={!puedeEditar || modo !== "consulta"}
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={modo === "consulta" && indiceSeleccionado === null}
        >
          Deshacer
        </button>

        <button onClick={imprimir}>Imprimir</button>
      </div>

      <div className="tabla-container">
        <h3>Movimientos registrados</h3>

        {movimientos.length === 0 ? (
          <p className="sin-registros">
            No hay movimientos de inventario registrados.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Código</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Motivo</th>
                <th>Empleado</th>
                <th>Fecha</th>
              </tr>
            </thead>

            <tbody>
              {movimientos.map((item, index) => (
                <tr
                  key={item.codigo}
                  className={
                    indiceSeleccionado === index
                      ? "fila-seleccionada"
                      : ""
                  }
                  onClick={() => seleccionarMovimiento(index)}
                >
                  <td>{index + 1}</td>
                  <td>{item.codigo}</td>
                  <td>{productoNombre(item.producto)}</td>
                  <td>
                    <span
                      className={`tipo-${item.tipoMovimiento.toLowerCase()}`}
                    >
                      {item.tipoMovimiento}
                    </span>
                  </td>
                  <td>{item.cantidad}</td>
                  <td>{item.motivo}</td>
                  <td>{empleadoNombre(item.empleado)}</td>
                  <td>{item.fechaMovimiento}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="boton-volver">
        <button onClick={onVolver}>Volver</button>
      </div>
    </div>
  );
}

export default MovimientoInventario;