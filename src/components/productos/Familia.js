import { useEffect, useRef, useState } from "react";
import "./Familia.css";

function Familia({ familias, setFamilias, onVolver }) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [mensaje, setMensaje] = useState("");

  const nombreRef = useRef(null);

  const codigoExiste = familias.some(
    (familia, index) =>
      familia.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido = codigo.length === 6 && !codigoExiste;

  useEffect(() => {
    if (codigoValido && modo !== "consulta") {
      nombreRef.current?.focus();
    }
  }, [codigoValido, modo]);

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setEstado("Sí");
    setIndiceActual(-1);
    setMensaje("");
  };

  const nuevo = () => {
    limpiarFormulario();
    setModo("nuevo");
    setMensaje("");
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
      setMensaje("Ingrese el nombre de la familia.");
      return;
    }

    const nuevaFamilia = {
      codigo: codigo.toUpperCase(),
      nombre: nombre.trim(),
      estado,
    };

    setFamilias([...familias, nuevaFamilia]);
    setIndiceActual(familias.length);
    setModo("consulta");
    setMensaje("Familia guardada correctamente.");
  };

  const editar = () => {
    if (indiceActual === -1) {
      setMensaje("Seleccione una familia para editar.");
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
      setMensaje("Ingrese el nombre de la familia.");
      return;
    }

    const familiasActualizadas = [...familias];

    familiasActualizadas[indiceActual] = {
      ...familiasActualizadas[indiceActual],
      codigo: codigo.toUpperCase(),
      nombre: nombre.trim(),
      estado,
    };

    setFamilias(familiasActualizadas);
    setModo("consulta");
    setMensaje("Familia actualizada correctamente.");
  };

  const deshacer = () => {
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    if (modo === "editar" && indiceActual !== -1) {
      cargarFamilia(indiceActual);
      setModo("consulta");
      setMensaje("");
    }
  };

  const cargarFamilia = (indice) => {
    if (indice < 0 || indice >= familias.length) return;

    const familia = familias[indice];

    setCodigo(familia.codigo);
    setNombre(familia.nombre);
    setEstado(familia.estado);
    setIndiceActual(indice);
    setMensaje("");
  };

  const primero = () => {
    if (familias.length === 0) return;
    cargarFamilia(0);
  };

  const anterior = () => {
    if (familias.length === 0) return;

    const nuevoIndice = indiceActual <= 0 ? 0 : indiceActual - 1;
    cargarFamilia(nuevoIndice);
  };

  const siguiente = () => {
    if (familias.length === 0) return;

    const nuevoIndice =
      indiceActual < 0
        ? 0
        : indiceActual >= familias.length - 1
        ? familias.length - 1
        : indiceActual + 1;

    cargarFamilia(nuevoIndice);
  };

  const ultimo = () => {
    if (familias.length === 0) return;
    cargarFamilia(familias.length - 1);
  };

  const activarDesactivar = () => {
    if (indiceActual === -1) {
      setMensaje("Seleccione una familia.");
      return;
    }

    const familiasActualizadas = [...familias];

    familiasActualizadas[indiceActual].estado =
      familiasActualizadas[indiceActual].estado === "Sí" ? "No" : "Sí";

    setFamilias(familiasActualizadas);
    setEstado(familiasActualizadas[indiceActual].estado);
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
    let valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);

    setCodigo(valor);
    setMensaje("");
  };

  const puedeEditarCampos = modo === "nuevo" || modo === "editar";

  return (
    <div className="familia-container">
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

      {mensaje && <p className="familia-mensaje">{mensaje}</p>}

      <div className="familia-navegacion">
        <button onClick={primero}>Primero</button>
        <button onClick={anterior}>Anterior</button>
        <button onClick={siguiente}>Siguiente</button>
        <button onClick={ultimo}>Último</button>
      </div>

      <div className="familia-operaciones">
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

      <div className="familia-tabla-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Familia</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {familias.length === 0 ? (
              <tr>
                <td colSpan="4">No existen familias registradas.</td>
              </tr>
            ) : (
              familias.map((familia, index) => (
                <tr
                  key={index}
                  className={index === indiceActual ? "fila-seleccionada" : ""}
                  onClick={() => cargarFamilia(index)}
                >
                  <td>{index + 1}</td>
                  <td>{familia.codigo}</td>
                  <td>{familia.nombre}</td>
                  <td>{familia.estado}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="familia-salir">
        <button onClick={volver}>Volver</button>
      </div>
    </div>
  );
}

export default Familia;