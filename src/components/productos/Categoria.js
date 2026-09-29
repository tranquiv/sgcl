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

  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [mensaje, setMensaje] = useState("");

  const nombreRef = useRef(null);

  // =========================
  // VALIDACIÓN DEL CÓDIGO
  // =========================

  const codigoExiste = categorias.some(
    (categoria, index) =>
      categoria.codigo.toUpperCase() === codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 6 && !codigoExiste;

  // =========================
  // VALIDACIÓN DE FAMILIA
  // =========================

  const familiaValida = familias.some(
    (item) =>
      item.codigo === familia &&
      item.estado === "Sí"
  );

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
    setFamilia("");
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

  };

  // =========================
  // GUARDAR
  // =========================

  const guardar = async () => {

    if (modo !== "nuevo") {
      setMensaje(
        "Debe seleccionar Nuevo para registrar una categoría."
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
      setMensaje(
        "Ingrese el nombre de la categoría."
      );
      return;
    }

    if (!familiaValida) {

      setMensaje(
        "Seleccione una familia válida y activa."
      );

      return;
    }

    try {

      const respuesta = await fetch(
        "http://localhost:5000/api/categorias",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            familia,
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
          "Error al registrar la categoría."
        );

        return;
      }

      const nuevaCategoria = {
        codigo: codigo.toUpperCase(),
        nombre: nombre.trim(),
        familia,
        estado,
      };

      setCategorias([
        ...categorias,
        nuevaCategoria,
      ]);

      setIndiceActual(categorias.length);
      setModo("consulta");
      setCodigoOriginal("");

      setMensaje(
        "Categoría guardada correctamente."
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
        "Seleccione una categoría para editar."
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
        "Debe seleccionar Editar para modificar una categoría."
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

      setMensaje(
        "Ingrese el nombre de la categoría."
      );

      return;
    }

    if (!familiaValida) {

      setMensaje(
        "Seleccione una familia válida y activa."
      );

      return;
    }

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/categorias/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            familia,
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
          "Error al modificar la categoría."
        );

        return;
      }

      const categoriasActualizadas = [
        ...categorias,
      ];

      categoriasActualizadas[indiceActual] = {
        ...categoriasActualizadas[indiceActual],
        codigo: codigo.toUpperCase(),
        nombre: nombre.trim(),
        familia,
        estado,
      };

      setCategorias(
        categoriasActualizadas
      );

      setCodigoOriginal(
        codigo.toUpperCase()
      );

      setModo("consulta");

      setMensaje(
        "Categoría actualizada correctamente."
      );

    } catch (error) {

      console.error(error);

      setMensaje(
        "No se pudo conectar con el servidor."
      );

    }

  };

  // =========================
  // CARGAR CATEGORÍA
  // =========================

  const cargarCategoria = (indice) => {

    if (
      indice < 0 ||
      indice >= categorias.length
    ) {
      return;
    }

    const categoria =
      categorias[indice];

    setCodigo(categoria.codigo);
    setNombre(categoria.nombre);
    setFamilia(categoria.familia);
    setEstado(categoria.estado);

    setCodigoOriginal(
      categoria.codigo
    );

    setIndiceActual(indice);
    setMensaje("");

    setModo("consulta");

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

    if (
      modo === "editar" &&
      indiceActual !== -1
    ) {

      cargarCategoria(indiceActual);

      setModo("consulta");
      setMensaje("");

    }

  };

  // =========================
  // PRIMERO
  // =========================

  const primero = () => {

    if (categorias.length > 0) {
      cargarCategoria(0);
    }

  };

  // =========================
  // ANTERIOR
  // =========================

  const anterior = () => {

    if (categorias.length === 0) return;

    const indice =
      indiceActual <= 0
        ? 0
        : indiceActual - 1;

    cargarCategoria(indice);

  };

  // =========================
  // SIGUIENTE
  // =========================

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

  // =========================
  // ÚLTIMO
  // =========================

  const ultimo = () => {

    if (categorias.length > 0) {
      cargarCategoria(
        categorias.length - 1
      );
    }

  };

  // =========================
  // ACTIVAR / DESACTIVAR
  // =========================

  const activarDesactivar = async () => {

    if (indiceActual === -1) {

      setMensaje(
        "Seleccione una categoría."
      );

      return;
    }

    const nuevoEstado =
      estado === "Sí"
        ? "No"
        : "Sí";

    try {

      const respuesta = await fetch(
        `http://localhost:5000/api/categorias/${codigo}/estado`,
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

      const categoriasActualizadas = [
        ...categorias,
      ];

      categoriasActualizadas[
        indiceActual
      ] = {
        ...categoriasActualizadas[
          indiceActual
        ],
        estado: nuevoEstado,
      };

      setCategorias(
        categoriasActualizadas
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

    const valor = e.target.value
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
            disabled={
              !puedeEditarCampos ||
              !codigoValido
            }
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
            disabled={
              !puedeEditarCampos ||
              !codigoValido
            }
          >

            <option value="">
              Seleccione...
            </option>

            {familias
              .filter(
                (item) =>
                  item.estado === "Sí"
              )
              .map((item) => (

                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} - {item.nombre}
                </option>

              ))}

          </select>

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
        <p className="categoria-mensaje">
          {mensaje}
        </p>
      )}

      <div className="categoria-navegacion">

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

      <div className="categoria-operaciones">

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
                <td colSpan="5">
                  No existen categorías registradas.
                </td>
              </tr>

            ) : (

              categorias.map(
                (categoria, index) => {

                  const familiaEncontrada =
                    familias.find(
                      (item) =>
                        item.codigo ===
                        categoria.familia
                    );

                  return (

                    <tr
                      key={index}
                      className={
                        index === indiceActual
                          ? "fila-seleccionada"
                          : ""
                      }
                      onClick={() =>
                        cargarCategoria(index)
                      }
                    >

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {categoria.codigo}
                      </td>

                      <td>
                        {categoria.nombre}
                      </td>

                      <td>
                        {familiaEncontrada
                          ? `${familiaEncontrada.codigo} - ${familiaEncontrada.nombre}`
                          : categoria.familia}
                      </td>

                      <td>
                        {categoria.estado}
                      </td>

                    </tr>

                  );

                }
              )

            )}

          </tbody>

        </table>

      </div>

      <div className="categoria-salir">

        <button onClick={volver}>
          Volver
        </button>

      </div>

    </div>
  );
}

export default Categoria;