import { useEffect, useRef, useState } from "react";
import "./Familia.css";

function Familia({ familias, setFamilias, onVolver }) {

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [mensaje, setMensaje] = useState("");

  const nombreRef = useRef(null);

  // =========================
  // VALIDACIÓN DEL CÓDIGO
  // =========================

  const codigoExiste = familias.some(
    (familia, index) =>
      familia.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 6 && !codigoExiste;

  // =========================
  // ENFOCAR NOMBRE
  // =========================

  useEffect(() => {
    if (codigoValido && modo !== "consulta") {
      nombreRef.current?.focus();
    }
  }, [codigoValido, modo]);

  // =========================
  // LIMPIAR FORMULARIO
  // =========================

  const limpiarFormulario = () => {

    setCodigo("");
    setNombre("");
    setEstado("Sí");
    setCodigoOriginal("");

    setIndiceActual(-1);
    setMensaje("");

  };

  // =========================
  // NUEVO
  // =========================

  const nuevo = () => {

    limpiarFormulario();

    setModo("nuevo");
    setMensaje("");

  };

  // =========================
  // GUARDAR
  // =========================

  const guardar = async () => {

    if (modo !== "nuevo") {
      setMensaje("Debe seleccionar Nuevo para registrar una familia.");
      return;
    }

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

    try {

      const respuesta = await fetch(
        "http://localhost:5000/api/familias",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            estado,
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

        setMensaje(
          datos.mensaje ||
          "Error al registrar la familia."
        );

        return;
      }

      const nuevaFamilia = {
        codigo: codigo.toUpperCase(),
        nombre: nombre.trim(),
        estado,
      };

      setFamilias([
        ...familias,
        nuevaFamilia,
      ]);

      setIndiceActual(familias.length);
      setModo("consulta");
      setCodigoOriginal("");

      setMensaje(
        "Familia guardada correctamente."
      );

    } catch (error) {

      console.error(error);

      setMensaje(
        "No se pudo conectar con el servidor."
      );

    }

  };

  // =========================
  // EDITAR
  // =========================

  const editar = () => {

    if (indiceActual === -1) {

      setMensaje(
        "Seleccione una familia para editar."
      );

      return;
    }

    setCodigoOriginal(codigo);

    setModo("editar");
    setMensaje("");

  };

  // =========================
  // ACTUALIZAR
  // =========================

  const actualizar = async () => {

    if (modo !== "editar") {

      setMensaje(
        "Debe seleccionar Editar para modificar una familia."
      );

      return;
    }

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

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/familias/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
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

        setMensaje(
          datos.mensaje ||
          "Error al modificar la familia."
        );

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

      setCodigoOriginal(codigo.toUpperCase());
      setModo("consulta");

      setMensaje(
        "Familia actualizada correctamente."
      );

    } catch (error) {

      console.error(error);

      setMensaje(
        "No se pudo conectar con el servidor."
      );

    }

  };

  // =========================
  // DESHACER
  // =========================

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

  // =========================
  // CARGAR FAMILIA
  // =========================

  const cargarFamilia = (indice) => {

    if (
      indice < 0 ||
      indice >= familias.length
    ) {
      return;
    }

    const familia = familias[indice];

    setCodigo(familia.codigo);
    setNombre(familia.nombre);
    setEstado(familia.estado);

    setCodigoOriginal(familia.codigo);

    setIndiceActual(indice);
    setMensaje("");

    setModo("consulta");

  };

  // =========================
  // PRIMERO
  // =========================

  const primero = () => {

    if (familias.length === 0) return;

    cargarFamilia(0);

  };

  // =========================
  // ANTERIOR
  // =========================

  const anterior = () => {

    if (familias.length === 0) return;

    const nuevoIndice =
      indiceActual <= 0
        ? 0
        : indiceActual - 1;

    cargarFamilia(nuevoIndice);

  };

  // =========================
  // SIGUIENTE
  // =========================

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

  // =========================
  // ÚLTIMO
  // =========================

  const ultimo = () => {

    if (familias.length === 0) return;

    cargarFamilia(
      familias.length - 1
    );

  };

  // =========================
  // ACTIVAR / DESACTIVAR
  // =========================

  const activarDesactivar = async () => {

    if (indiceActual === -1) {

      setMensaje(
        "Seleccione una familia."
      );

      return;
    }

    const nuevoEstado =
      estado === "Sí"
        ? "No"
        : "Sí";

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/familias/${codigo}/estado`,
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

        setMensaje(
          datos.mensaje ||
          "Error al actualizar el estado."
        );

        return;
      }

      const familiasActualizadas = [
        ...familias,
      ];

      familiasActualizadas[indiceActual] = {
        ...familiasActualizadas[indiceActual],
        estado: nuevoEstado,
      };

      setFamilias(
        familiasActualizadas
      );

      setEstado(nuevoEstado);

      setMensaje(
        "Estado actualizado correctamente."
      );

    } catch (error) {

      console.error(error);

      setMensaje(
        "No se pudo conectar con el servidor."
      );

    }

  };

  // =========================
  // IMPRIMIR
  // =========================

  const imprimir = () => {
    window.print();
  };

  // =========================
  // VOLVER
  // =========================

  const volver = () => {

    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {

      const confirmar =
        window.confirm(
          "Hay cambios en el formulario. ¿Desea volver sin guardar?"
        );

      if (!confirmar) return;

    }

    onVolver();

  };

  // =========================
  // MANEJAR CÓDIGO
  // =========================

  const manejarCodigo = (e) => {

    let valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);

    setCodigo(valor);
    setMensaje("");

  };

  const puedeEditarCampos =
    modo === "nuevo" ||
    modo === "editar";

  // =========================
  // RENDER
  // =========================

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
            disabled={
              !puedeEditarCampos ||
              !codigoValido
            }
          />
        </div>

        <div>
          <label>Estado</label>

          <select
            value={estado}
            onChange={(e) =>
              setEstado(e.target.value)
            }
            disabled={
              !puedeEditarCampos ||
              !codigoValido
            }
          >

            <option value="Sí">
              Sí
            </option>

            <option value="No">
              No
            </option>

          </select>
        </div>

      </div>

      {mensaje && (
        <p className="familia-mensaje">
          {mensaje}
        </p>
      )}

      <div className="familia-navegacion">

        <button onClick={primero}>
          Primero
        </button>

        <button onClick={anterior}>
          Anterior
        </button>

        <button onClick={siguiente}>
          Siguiente
        </button>

        <button onClick={ultimo}>
          Último
        </button>

      </div>

      <div className="familia-operaciones">

        <button onClick={nuevo}>
          Nuevo
        </button>

        {modo === "editar" ? (

          <button onClick={actualizar}>
            Guardar
          </button>

        ) : (

          <button
            onClick={guardar}
            disabled={modo !== "nuevo"}
          >
            Guardar
          </button>

        )}

        <button
          onClick={editar}
          disabled={
            indiceActual === -1 ||
            modo !== "consulta"
          }
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={
            modo !== "nuevo" &&
            modo !== "editar"
          }
        >
          Deshacer
        </button>

        <button
          onClick={activarDesactivar}
          disabled={
            indiceActual === -1 ||
            modo !== "consulta"
          }
        >
          Activar/Desactivar
        </button>

        <button onClick={imprimir}>
          Imprimir
        </button>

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
                <td colSpan="4">
                  No existen familias registradas.
                </td>
              </tr>

            ) : (

              familias.map((familia, index) => (

                <tr
                  key={index}
                  className={
                    index === indiceActual
                      ? "fila-seleccionada"
                      : ""
                  }
                  onClick={() =>
                    cargarFamilia(index)
                  }
                >

                  <td>
                    {index + 1}
                  </td>

                  <td>
                    {familia.codigo}
                  </td>

                  <td>
                    {familia.nombre}
                  </td>

                  <td>
                    {familia.estado}
                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      <div className="familia-salir">

        <button onClick={volver}>
          Volver
        </button>

      </div>

    </div>
  );
}

export default Familia;