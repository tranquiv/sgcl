import { useEffect, useRef, useState } from "react";
import "./Producto.css";

function Producto({
  categorias,
  productos,
  setProductos,
  proveedores,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [categoria, setCategoria] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [mensaje, setMensaje] = useState("");

  const nombreRef = useRef(null);

  const codigoExiste = productos.some(
    (producto, index) =>
      producto.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido = codigo.length === 10 && !codigoExiste;

  const categoriaValida = categorias.some(
    (item) => item.codigo === categoria && item.estado === "Sí"
  );

  const proveedorValido = proveedores.some(
    (item) => item.codigo === proveedor && item.estado === "Sí"
  );

  useEffect(() => {
    if (codigoValido && modo !== "consulta") {
      nombreRef.current?.focus();
    }
  }, [codigoValido, modo]);

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setCategoria("");
    setProveedor("");
    setEstado("Sí");
    setIndiceActual(-1);
    setCodigoOriginal("");
    setMensaje("");
  };

  const nuevo = () => {
    limpiarFormulario();
    setModo("nuevo");
    setMensaje("");
  };

  const validarFormulario = () => {
    if (!codigoValido) {
      setMensaje(
        codigoExiste
          ? `El Código ${codigo.toUpperCase()} ya existe`
          : "El código debe tener 10 caracteres."
      );
      return false;
    }

    if (!nombre.trim()) {
      setMensaje("Ingrese el nombre del producto.");
      return false;
    }

    if (!descripcion.trim()) {
      setMensaje("Ingrese la descripción del producto.");
      return false;
    }

    if (!precio || Number(precio) <= 0) {
      setMensaje("Ingrese un precio de venta válido.");
      return false;
    }

    if (!categoriaValida) {
      setMensaje("Seleccione una categoría válida y activa.");
      return false;
    }

    if (!proveedorValido) {
      setMensaje("Seleccione un proveedor válido y activo.");
      return false;
    }

    return true;
  };

  const guardar = async () => {
    if (!validarFormulario()) return;

    try {
      const respuesta = await fetch("http://localhost:5000/api/productos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          codigo: codigo.toUpperCase(),
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          precio: Number(precio),
          categoria,
          proveedor,
          estado,
        }),
      });

      const texto = await respuesta.text();

      let datos = {};

      try {
        datos = JSON.parse(texto);
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        setMensaje(datos.mensaje || "Error al guardar el producto.");
        return;
      }

      const productoGuardado = {
        codigo: datos.producto.codigo,
        nombre: datos.producto.nombre,
        descripcion: datos.producto.descripcion,
        precio: Number(datos.producto.precio),
        categoria: datos.producto.categoria,
        proveedor: datos.producto.proveedor,
        estado: datos.producto.estado,
      };

      setProductos([...productos, productoGuardado]);
      setIndiceActual(productos.length);
      setModo("consulta");
      setMensaje("Producto guardado correctamente.");
    } catch (error) {
      console.error(error);
      setMensaje("No se pudo conectar con el servidor.");
    }
  };

  const editar = () => {
    if (indiceActual === -1) {
      setMensaje("Seleccione un producto para editar.");
      return;
    }

    setCodigoOriginal(productos[indiceActual].codigo);
    setModo("editar");
    setMensaje("");
  };

  const actualizar = async () => {
    if (!validarFormulario()) return;

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/productos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            precio: Number(precio),
            categoria,
            proveedor,
          }),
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
        setMensaje(datos.mensaje || "Error al modificar el producto.");
        return;
      }

      const productosActualizados = [...productos];

      productosActualizados[indiceActual] = {
        ...productosActualizados[indiceActual],
        codigo: datos.producto.codigo,
        nombre: datos.producto.nombre,
        descripcion: datos.producto.descripcion,
        precio: Number(datos.producto.precio),
        categoria: datos.producto.categoria,
        proveedor: datos.producto.proveedor,
        estado: datos.producto.estado,
      };

      setProductos(productosActualizados);
      setCodigoOriginal(datos.producto.codigo);
      setModo("consulta");
      setMensaje("Producto actualizado correctamente.");
    } catch (error) {
      console.error(error);
      setMensaje("No se pudo conectar con el servidor.");
    }
  };

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      setMensaje("Seleccione un producto.");
      return;
    }

    const productoActual = productos[indiceActual];

    const nuevoEstado = productoActual.estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/productos/${productoActual.codigo}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            estado: nuevoEstado,
          }),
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
        setMensaje(datos.mensaje || "Error al actualizar el estado.");
        return;
      }

      const productosActualizados = [...productos];

      productosActualizados[indiceActual] = {
        ...productosActualizados[indiceActual],
        estado: nuevoEstado,
      };

      setProductos(productosActualizados);
      setEstado(nuevoEstado);
      setMensaje("Estado actualizado correctamente.");
    } catch (error) {
      console.error(error);
      setMensaje("No se pudo conectar con el servidor.");
    }
  };

  const cargarProducto = (indice) => {
    if (indice < 0 || indice >= productos.length) return;

    const producto = productos[indice];

    setCodigo(producto.codigo);
    setNombre(producto.nombre);
    setDescripcion(producto.descripcion);
    setPrecio(producto.precio);
    setCategoria(producto.categoria);
    setProveedor(producto.proveedor);
    setEstado(producto.estado);
    setIndiceActual(indice);
    setCodigoOriginal(producto.codigo);
    setMensaje("");
  };

  const deshacer = () => {
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    if (modo === "editar" && indiceActual !== -1) {
      cargarProducto(indiceActual);
      setModo("consulta");
      setMensaje("");
    }
  };

  const primero = () => {
    if (productos.length > 0) {
      cargarProducto(0);
    }
  };

  const anterior = () => {
    if (productos.length === 0) return;

    const indice = indiceActual <= 0 ? 0 : indiceActual - 1;
    cargarProducto(indice);
  };

  const siguiente = () => {
    if (productos.length === 0) return;

    const indice =
      indiceActual < 0
        ? 0
        : indiceActual >= productos.length - 1
        ? productos.length - 1
        : indiceActual + 1;

    cargarProducto(indice);
  };

  const ultimo = () => {
    if (productos.length > 0) {
      cargarProducto(productos.length - 1);
    }
  };

  const imprimir = () => {
    window.print();
  };

  const volver = () => {
    if (modo === "nuevo" || modo === "editar") {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea volver sin guardar?"
      );

      if (!confirmar) return;
    }

    onVolver();
  };

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);

    setCodigo(valor);
    setMensaje("");
  };

  const puedeEditarCampos = modo === "nuevo" || modo === "editar";

  return (
    <div className="producto-container">
      <div className="form-header">
        <div>
          <label>Código</label>
          <input
            type="text"
            value={codigo}
            onChange={manejarCodigo}
            disabled={!puedeEditarCampos}
            maxLength={10}
          />
        </div>

        <div>
          <label>Nombre</label>
          <input
            ref={nombreRef}
            type="text"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              setMensaje("");
            }}
            disabled={!puedeEditarCampos || !codigoValido}
          />
        </div>

        <div>
          <label>Descripción</label>
          <input
            type="text"
            value={descripcion}
            onChange={(e) => {
              setDescripcion(e.target.value);
              setMensaje("");
            }}
            disabled={!puedeEditarCampos || !codigoValido}
          />
        </div>

        <div>
          <label>Precio de venta</label>
          <input
            type="number"
            min="0"
            step="1"
            value={precio}
            onChange={(e) => {
              setPrecio(e.target.value);
              setMensaje("");
            }}
            disabled={!puedeEditarCampos || !codigoValido}
          />
        </div>

        <div>
          <label>Categoría</label>
          <select
            value={categoria}
            onChange={(e) => {
              setCategoria(e.target.value);
              setMensaje("");
            }}
            disabled={!puedeEditarCampos || !codigoValido}
          >
            <option value="">Seleccione...</option>

            {categorias
              .filter((item) => item.estado === "Sí")
              .map((item) => (
                <option key={item.codigo} value={item.codigo}>
                  {item.codigo} - {item.nombre}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label>Proveedor</label>
          <select
            value={proveedor}
            onChange={(e) => {
              setProveedor(e.target.value);
              setMensaje("");
            }}
            disabled={!puedeEditarCampos || !codigoValido}
          >
            <option value="">Seleccione...</option>

            {proveedores
              .filter((item) => item.estado === "Sí")
              .map((item) => (
                <option key={item.codigo} value={item.codigo}>
                  {item.codigo} - {item.nombre}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label>Estado</label>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            disabled={!puedeEditarCampos || !codigoValido}
          >
            <option value="Sí">Sí</option>
            <option value="No">No</option>
          </select>
        </div>
      </div>

      {mensaje && <p className="producto-mensaje">{mensaje}</p>}

      <div className="producto-navegacion">
        <button onClick={primero}>Primero</button>
        <button onClick={anterior}>Anterior</button>
        <button onClick={siguiente}>Siguiente</button>
        <button onClick={ultimo}>Último</button>
      </div>

      <div className="producto-operaciones">
        <button onClick={nuevo}>Nuevo</button>

        {modo === "editar" ? (
          <button onClick={actualizar}>Guardar</button>
        ) : (
          <button onClick={guardar} disabled={modo !== "nuevo"}>
            Guardar
          </button>
        )}

        <button
          onClick={editar}
          disabled={indiceActual === -1 || modo !== "consulta"}
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={modo !== "nuevo" && modo !== "editar"}
        >
          Deshacer
        </button>

        <button
          onClick={activarDesactivar}
          disabled={indiceActual === -1 || modo !== "consulta"}
        >
          Activar/Desactivar
        </button>

        <button onClick={imprimir}>Imprimir</button>
      </div>

      <div className="producto-tabla-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Producto</th>
              <th>Precio</th>
              <th>Categoría</th>
              <th>Proveedor</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {productos.length === 0 ? (
              <tr>
                <td colSpan="7">No existen productos registrados.</td>
              </tr>
            ) : (
              productos.map((producto, index) => {
                const categoriaEncontrada = categorias.find(
                  (item) => item.codigo === producto.categoria
                );

                const proveedorEncontrado = proveedores.find(
                  (item) => item.codigo === producto.proveedor
                );

                return (
                  <tr
                    key={index}
                    className={
                      index === indiceActual ? "fila-seleccionada" : ""
                    }
                    onClick={() => cargarProducto(index)}
                  >
                    <td>{index + 1}</td>
                    <td>{producto.codigo}</td>
                    <td>{producto.nombre}</td>
                    <td>
                      {Number(producto.precio).toLocaleString("es-PY")}
                    </td>
                    <td>
                      {categoriaEncontrada
                        ? `${categoriaEncontrada.codigo} - ${categoriaEncontrada.nombre}`
                        : producto.categoria}
                    </td>
                    <td>
                      {proveedorEncontrado
                        ? `${proveedorEncontrado.codigo} - ${proveedorEncontrado.nombre}`
                        : producto.proveedor}
                    </td>
                    <td>{producto.estado}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="producto-salir">
        <button onClick={volver}>Volver</button>
      </div>
    </div>
  );
}

export default Producto;