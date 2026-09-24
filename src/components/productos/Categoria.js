import { useEffect, useRef, useState } from "react";
import "./Categoria.css";

function Categoria({
  familias,
  categorias,
  setCategorias,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [familia, setFamilia] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [mensaje, setMensaje] = useState("");

  const nombreRef = useRef(null);

  const codigoExiste = categorias.some(
    (categoria, index) =>
      categoria.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido = codigo.length === 6 && !codigoExiste;

  const familiaValida = familias.some(
    (item) => item.codigo === familia && item.estado === "Sí"
  );

  useEffect(() => {
    if (codigoValido && modo !== "consulta") {
      nombreRef.current?.focus();
    }
  }, [codigoValido, modo]);

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setFamilia("");
    setEstado("Sí");
    setIndiceActual(-1);
    setMensaje("");
  };

  const nuevo = () => {
    limpiarFormulario();
    setModo("nuevo");
  };

  const guardar = () => {
    if (!codigoValido) {
      setMensaje(
        codigoExiste
          ? `El Código ${codigo.toUpperCase()} ya existe`
          : "El código debe tener 6 caracteres."
      );
      return;
    }

    if (!nombre.trim()) {
      setMensaje("Ingrese el nombre de la categoría.");
      return;
    }

    if (!familiaValida) {
      setMensaje("Seleccione una familia válida y activa.");
      return;
    }

    const nuevaCategoria = {
      codigo: codigo.toUpperCase(),
      nombre: nombre.trim(),
      familia,
      estado,
    };

    setCategorias([...categorias, nuevaCategoria]);
    setIndiceActual(categorias.length);
    setModo("consulta");
    setMensaje("Categoría guardada correctamente.");
  };

  const editar = () => {
    if (indiceActual === -1) {
      setMensaje("Seleccione una categoría para editar.");
      return;
    }

    setModo("editar");
    setMensaje("");
  };

  const actualizar = () => {
    if (!codigoValido) {
      setMensaje(
        codigoExiste
          ? `El Código ${codigo.toUpperCase()} ya existe`
          : "El código debe tener 6 caracteres."
      );
      return;
    }

    if (!nombre.trim()) {
      setMensaje("Ingrese el nombre de la categoría.");
      return;
    }

    if (!familiaValida) {
      setMensaje("Seleccione una familia válida y activa.");
      return;
    }

    const categoriasActualizadas = [...categorias];

    categoriasActualizadas[indiceActual] = {
      ...categoriasActualizadas[indiceActual],
      codigo: codigo.toUpperCase(),
      nombre: nombre.trim(),
      familia,
      estado,
    };

    setCategorias(categoriasActualizadas);
    setModo("consulta");
    setMensaje("Categoría actualizada correctamente.");
  };

  const cargarCategoria = (indice) => {
    if (indice < 0 || indice >= categorias.length) return;

    const categoria = categorias[indice];

    setCodigo(categoria.codigo);
    setNombre(categoria.nombre);
    setFamilia(categoria.familia);
    setEstado(categoria.estado);
    setIndiceActual(indice);
    setMensaje("");
  };

  const deshacer = () => {
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    if (modo === "editar" && indiceActual !== -1) {
      cargarCategoria(indiceActual);
      setModo("consulta");
    }
  };

  const primero = () => {
    if (categorias.length > 0) cargarCategoria(0);
  };

  const anterior = () => {
    if (categorias.length === 0) return;

    const indice = indiceActual <= 0 ? 0 : indiceActual - 1;
    cargarCategoria(indice);
  };

  const siguiente = () => {
    if (categorias.length === 0) return;

    const indice =
      indiceActual < 0
        ? 0
        : indiceActual >= categorias.length - 1
        ? categorias.length - 1
        : indiceActual + 1;

    cargarCategoria(indice);
  };

  const ultimo = () => {
    if (categorias.length > 0) {
      cargarCategoria(categorias.length - 1);
    }
  };

  const activarDesactivar = () => {
    if (indiceActual === -1) {
      setMensaje("Seleccione una categoría.");
      return;
    }

    const categoriasActualizadas = [...categorias];

    categoriasActualizadas[indiceActual].estado =
      categoriasActualizadas[indiceActual].estado === "Sí" ? "No" : "Sí";

    setCategorias(categoriasActualizadas);
    setEstado(categoriasActualizadas[indiceActual].estado);
    setMensaje("Estado actualizado correctamente.");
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
      .slice(0, 6);

    setCodigo(valor);
    setMensaje("");
  };

  const puedeEditarCampos = modo === "nuevo" || modo === "editar";

  return (
    <div className="categoria-container">
      <div className="form-header">
        <div>
          <label>Código</label>
          <input
            type="text"
            value={codigo}
            onChange={manejarCodigo}
            disabled={!puedeEditarCampos}
            maxLength={6}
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
          <label>Familia</label>
          <select
            value={familia}
            onChange={(e) => {
              setFamilia(e.target.value);
              setMensaje("");
            }}
            disabled={!puedeEditarCampos || !codigoValido}
          >
            <option value="">Seleccione...</option>

            {familias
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

      {mensaje && <p className="categoria-mensaje">{mensaje}</p>}

      <div className="categoria-navegacion">
        <button onClick={primero}>Primero</button>
        <button onClick={anterior}>Anterior</button>
        <button onClick={siguiente}>Siguiente</button>
        <button onClick={ultimo}>Último</button>
      </div>

      <div className="categoria-operaciones">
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

      <div className="categoria-tabla-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Categoría</th>
              <th>Familia</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {categorias.length === 0 ? (
              <tr>
                <td colSpan="5">No existen categorías registradas.</td>
              </tr>
            ) : (
              categorias.map((categoria, index) => {
                const familiaEncontrada = familias.find(
                  (item) => item.codigo === categoria.familia
                );

                return (
                  <tr
                    key={index}
                    className={
                      index === indiceActual ? "fila-seleccionada" : ""
                    }
                    onClick={() => cargarCategoria(index)}
                  >
                    <td>{index + 1}</td>
                    <td>{categoria.codigo}</td>
                    <td>{categoria.nombre}</td>
                    <td>
                      {familiaEncontrada
                        ? `${familiaEncontrada.codigo} - ${familiaEncontrada.nombre}`
                        : categoria.familia}
                    </td>
                    <td>{categoria.estado}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="categoria-salir">
        <button onClick={volver}>Volver</button>
      </div>
    </div>
  );
}

export default Categoria;