import { useEffect, useRef, useState } from "react";
import "./Inventario.css";

function Inventario({
  inventarios,
  setInventarios,
  productos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [producto, setProducto] = useState("");
  const [stockActual, setStockActual] = useState("");
  const [stockMinimo, setStockMinimo] = useState("");
  const [fechaActualizacion, setFechaActualizacion] = useState("");

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [mensaje, setMensaje] = useState("");

  const codigoRef = useRef(null);
  const productoRef = useRef(null);
  const stockActualRef = useRef(null);
  const stockMinimoRef = useRef(null);

  useEffect(() => {
    if (modo === "consulta") {
      setFechaActualizacion("");
    }
  }, [modo]);

  const limpiarFormulario = () => {
    setCodigo("");
    setProducto("");
    setStockActual("");
    setStockMinimo("");
    setFechaActualizacion("");
    setMensaje("");
    setIndiceActual(-1);
    setCodigoOriginal("");
  };

  const cargarInventario = (indice) => {
    if (indice < 0 || indice >= inventarios.length) {
      return;
    }

    const inventario = inventarios[indice];

    setCodigo(inventario.codigo);
    setProducto(inventario.producto);
    setStockActual(String(inventario.stockActual));
    setStockMinimo(String(inventario.stockMinimo));
    setFechaActualizacion(inventario.fechaActualizacion || "");

    setIndiceActual(indice);
    setCodigoOriginal(inventario.codigo);
    setMensaje("");
    setModo("consulta");
  };

  const iniciarNuevo = () => {
    limpiarFormulario();
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const iniciarEditar = () => {
    if (indiceActual === -1) {
      setMensaje("Seleccione un inventario para editar.");
      return;
    }

    setCodigoOriginal(inventarios[indiceActual].codigo);
    setModo("editar");
    setMensaje("");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const deshacer = () => {
    if (modo === "editar" && indiceActual >= 0) {
      cargarInventario(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    if (indiceActual >= 0) {
      cargarInventario(indiceActual);
    } else {
      limpiarFormulario();
      setModo("consulta");
    }
  };

  const validarFormulario = () => {
    setMensaje("");

    const codigoLimpio = codigo.trim().toUpperCase();
    const productoLimpio = producto.trim();

    if (!codigoLimpio) {
      setMensaje("Ingrese el código del inventario.");
      codigoRef.current?.focus();
      return false;
    }

    if (codigoLimpio.length > 10) {
      setMensaje("El código no puede superar los 10 caracteres.");
      codigoRef.current?.focus();
      return false;
    }

    if (!productoLimpio) {
      setMensaje("Seleccione un producto.");
      productoRef.current?.focus();
      return false;
    }

    if (stockActual === "") {
      setMensaje("Ingrese el stock actual.");
      stockActualRef.current?.focus();
      return false;
    }

    if (stockMinimo === "") {
      setMensaje("Ingrese el stock mínimo.");
      stockMinimoRef.current?.focus();
      return false;
    }

    const stockActualNumero = Number(stockActual);
    const stockMinimoNumero = Number(stockMinimo);

    if (
      !Number.isInteger(stockActualNumero) ||
      stockActualNumero < 0
    ) {
      setMensaje(
        "El stock actual debe ser un número entero mayor o igual a 0."
      );
      stockActualRef.current?.focus();
      return false;
    }

    if (
      !Number.isInteger(stockMinimoNumero) ||
      stockMinimoNumero < 0
    ) {
      setMensaje(
        "El stock mínimo debe ser un número entero mayor o igual a 0."
      );
      stockMinimoRef.current?.focus();
      return false;
    }

    if (stockMinimoNumero > stockActualNumero) {
      setMensaje(
        "El stock mínimo no puede ser mayor que el stock actual."
      );
      stockMinimoRef.current?.focus();
      return false;
    }

    const codigoExiste = inventarios.some(
      (item, index) =>
        item.codigo.toUpperCase() === codigoLimpio &&
        index !== indiceActual
    );

    if (codigoExiste) {
      setMensaje(`El código ${codigoLimpio} ya existe.`);
      codigoRef.current?.focus();
      return false;
    }

    const productoExiste = productos.some(
      (item) => item.codigo === productoLimpio
    );

    if (!productoExiste) {
      setMensaje("El producto seleccionado no existe.");
      productoRef.current?.focus();
      return false;
    }

    const productoYaTieneInventario = inventarios.some(
      (item, index) =>
        item.producto === productoLimpio &&
        index !== indiceActual
    );

    if (productoYaTieneInventario) {
      setMensaje(
        "El producto seleccionado ya posee un registro de inventario."
      );
      productoRef.current?.focus();
      return false;
    }

    return true;
  };

  const guardar = async () => {
    if (!validarFormulario()) return;

    const codigoLimpio = codigo.trim().toUpperCase();
    const productoLimpio = producto.trim();

    const datosFormulario = {
      codigo: codigoLimpio,
      producto: productoLimpio,
      stockActual: Number(stockActual),
      stockMinimo: Number(stockMinimo),
    };

    try {
      if (modo === "nuevo") {
        const respuesta = await fetch(
          "http://localhost:5000/api/inventario",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(datosFormulario),
          }
        );

        const texto = await respuesta.text();

        let datos = {};

        try {
          datos = JSON.parse(texto);
        } catch {
          datos = {};
        }

        if (!respuesta.ok) {
          setMensaje(
            datos.mensaje || "Error al registrar el inventario."
          );
          return;
        }

        const nuevoInventario = {
          codigo: datos.inventario.codigo,
          producto: datos.inventario.producto,
          stockActual: Number(datos.inventario.stockActual),
          stockMinimo: Number(datos.inventario.stockMinimo),
          fechaActualizacion: datos.inventario.fechaActualizacion,
        };

        setInventarios([...inventarios, nuevoInventario]);
        setIndiceActual(inventarios.length);
        setCodigoOriginal(nuevoInventario.codigo);
        setFechaActualizacion(
          nuevoInventario.fechaActualizacion || ""
        );
        setModo("consulta");
        setMensaje("Inventario registrado correctamente.");
      }

      if (modo === "editar") {
        const respuesta = await fetch(
          `http://localhost:5000/api/inventario/${codigoOriginal}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(datosFormulario),
          }
        );

        const texto = await respuesta.text();

        let datos = {};

        try {
          datos = JSON.parse(texto);
        } catch {
          datos = {};
        }

        if (!respuesta.ok) {
          setMensaje(
            datos.mensaje || "Error al actualizar el inventario."
          );
          return;
        }

        const inventariosActualizados = [...inventarios];

        inventariosActualizados[indiceActual] = {
          codigo: datos.inventario.codigo,
          producto: datos.inventario.producto,
          stockActual: Number(datos.inventario.stockActual),
          stockMinimo: Number(datos.inventario.stockMinimo),
          fechaActualizacion:
            datos.inventario.fechaActualizacion,
        };

        setInventarios(inventariosActualizados);
        setCodigoOriginal(datos.inventario.codigo);
        setFechaActualizacion(
          datos.inventario.fechaActualizacion || ""
        );
        setModo("consulta");
        setMensaje("Inventario actualizado correctamente.");
      }
    } catch (error) {
      console.error(error);
      setMensaje("No se pudo conectar con el servidor.");
    }
  };

  const irPrimero = () => {
    if (inventarios.length === 0) {
      setMensaje("No existen registros de inventario.");
      return;
    }

    cargarInventario(0);
  };

  const irAnterior = () => {
    if (inventarios.length === 0) {
      setMensaje("No existen registros de inventario.");
      return;
    }

    if (indiceActual <= 0) {
      cargarInventario(0);
      return;
    }

    cargarInventario(indiceActual - 1);
  };

  const irSiguiente = () => {
    if (inventarios.length === 0) {
      setMensaje("No existen registros de inventario.");
      return;
    }

    if (indiceActual === -1) {
      cargarInventario(0);
      return;
    }

    if (indiceActual >= inventarios.length - 1) {
      cargarInventario(inventarios.length - 1);
      return;
    }

    cargarInventario(indiceActual + 1);
  };

  const irUltimo = () => {
    if (inventarios.length === 0) {
      setMensaje("No existen registros de inventario.");
      return;
    }

    cargarInventario(inventarios.length - 1);
  };

  const imprimir = () => {
    window.print();
  };

  const obtenerNombreProducto = (codigoProducto) => {
    const productoEncontrado = productos.find(
      (item) => item.codigo === codigoProducto
    );

    return productoEncontrado
      ? `${productoEncontrado.codigo} - ${productoEncontrado.nombre}`
      : codigoProducto;
  };

  return (
    <div className="inventario-container">
      <div className="form-header">
        <div>
          <label>Código de Inventario</label>

          <input
            ref={codigoRef}
            type="text"
            value={codigo}
            maxLength={10}
            disabled={modo === "consulta"}
            onChange={(e) => {
              const valor = e.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, "")
                .slice(0, 10);

              setCodigo(valor);
              setMensaje("");
            }}
          />
        </div>

        <div>
          <label>Fecha de Actualización</label>

          <input
            type="text"
            value={fechaActualizacion}
            disabled
            placeholder="Se registra al guardar"
          />
        </div>
      </div>

      <div className="form-body">
        <div className="form-group">
          <label>Producto</label>

          <select
            ref={productoRef}
            value={producto}
            disabled={modo === "consulta"}
            onChange={(e) => {
              setProducto(e.target.value);
              setMensaje("");
            }}
          >
            <option value="">Seleccione un producto</option>

            {productos
              .filter((item) => item.estado === "Sí")
              .map((item) => (
                <option key={item.codigo} value={item.codigo}>
                  {item.codigo} - {item.nombre}
                </option>
              ))}
          </select>
        </div>

        <div className="form-group">
          <label>Stock Actual</label>

          <input
            ref={stockActualRef}
            type="number"
            min="0"
            step="1"
            value={stockActual}
            disabled={modo === "consulta"}
            onChange={(e) => {
              setStockActual(e.target.value);
              setMensaje("");
            }}
          />
        </div>

        <div className="form-group">
          <label>Stock Mínimo</label>

          <input
            ref={stockMinimoRef}
            type="number"
            min="0"
            step="1"
            value={stockMinimo}
            disabled={modo === "consulta"}
            onChange={(e) => {
              setStockMinimo(e.target.value);
              setMensaje("");
            }}
          />
        </div>
      </div>

      {mensaje && (
        <div className="mensaje">
          {mensaje}
        </div>
      )}

      <div className="botones-navegacion">
        <button onClick={irPrimero}>Primero</button>
        <button onClick={irAnterior}>Anterior</button>
        <button onClick={irSiguiente}>Siguiente</button>
        <button onClick={irUltimo}>Último</button>
      </div>

      <div className="botones-operacion">
        <button onClick={iniciarNuevo}>Nuevo</button>

        <button onClick={guardar} disabled={modo === "consulta"}>
          Guardar
        </button>

        <button
          onClick={iniciarEditar}
          disabled={indiceActual === -1}
        >
          Editar
        </button>

        <button onClick={deshacer}>Deshacer</button>

        <button onClick={imprimir}>Imprimir</button>
      </div>

      <div className="tabla-container">
        <h3>Registros de Inventario</h3>

        {inventarios.length === 0 ? (
          <p className="sin-registros">
            No existen registros de inventario.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Código</th>
                <th>Producto</th>
                <th>Stock Actual</th>
                <th>Stock Mínimo</th>
                <th>Estado de Stock</th>
                <th>Fecha Actualización</th>
              </tr>
            </thead>

            <tbody>
              {inventarios.map((item, index) => {
                const stockBajo =
                  Number(item.stockActual) <=
                  Number(item.stockMinimo);

                return (
                  <tr
                    key={index}
                    className={
                      indiceActual === index
                        ? "fila-seleccionada"
                        : ""
                    }
                    onClick={() => cargarInventario(index)}
                  >
                    <td>{index + 1}</td>

                    <td>{item.codigo}</td>

                    <td>
                      {obtenerNombreProducto(item.producto)}
                    </td>

                    <td>{item.stockActual}</td>

                    <td>{item.stockMinimo}</td>

                    <td>
                      <span
                        className={
                          stockBajo
                            ? "stock-bajo"
                            : "stock-normal"
                        }
                      >
                        {stockBajo
                          ? "Stock bajo"
                          : "Stock normal"}
                      </span>
                    </td>

                    <td>{item.fechaActualizacion}</td>
                  </tr>
                );
              })}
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

export default Inventario;