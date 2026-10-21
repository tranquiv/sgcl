import { useState, useRef } from "react";
import "./Familia.css";

function Familia({ familias, setFamilias, onVolver }) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);

  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [errores, setErrores] = useState({});

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ============================================================
  // VALIDACIÓN DE CÓDIGO DUPLICADO
  // ============================================================

  const codigoExiste = familias.some(
    (familia, index) =>
      String(familia.codigo).toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  // ============================================================
  // VALIDACIÓN DE CÓDIGO
  // ============================================================

  const codigoValido =
    codigo.length === 6 &&
    /^[A-Z0-9]{6}$/.test(codigo) &&
    !codigoExiste;

  // ============================================================
  // MANEJAR CÓDIGO
  // ============================================================

  const manejarCodigo = (e) => {
    let valor = e.target.value;

    valor = valor.toUpperCase();

    valor = valor.replace(/[^A-Z0-9]/g, "");

    valor = valor.slice(0, 6);

    setCodigo(valor);

    // Si el código no está completo,
    // se limpia el nombre.
    if (valor.length !== 6) {
      setNombre("");
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));
  };

  // ============================================================
  // VALIDAR CÓDIGO AL SALIR
  // ============================================================

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return;

    let mensaje = "";

    if (codigo.length === 0) {
      mensaje = "El código es obligatorio.";
    } else if (codigo.length !== 6) {
      mensaje = "El código debe tener 6 caracteres.";
    } else if (!/^[A-Z0-9]{6}$/.test(codigo)) {
      mensaje =
        "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje =
        `El código de familia "${codigo}" ya existe.`;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: mensaje,
    }));
  };

  // ============================================================
  // VALIDAR CÓDIGO PARA MOVER EL FOCO
  // ============================================================

  const validarCodigoParaMover = () => {
    let mensaje = "";

    if (codigo.length === 0) {
      mensaje = "El código es obligatorio.";
    } else if (codigo.length !== 6) {
      mensaje = "El código debe tener 6 caracteres.";
    } else if (!/^[A-Z0-9]{6}$/.test(codigo)) {
      mensaje =
        "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje =
        `El código de familia "${codigo}" ya existe.`;
    }

    if (mensaje) {
      setErrores((prev) => ({
        ...prev,
        codigo: mensaje,
      }));

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    return true;
  };

  // ============================================================
  // INTENTO DE ENTRAR AL CÓDIGO
  // ============================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;

    if (document.activeElement === nombreRef.current) {
      const nombreCorrecto = validarNombreParaMover();

      if (!nombreCorrecto) {
        e.preventDefault();

        setTimeout(() => {
          nombreRef.current?.focus();
        }, 0);
      }
    }
  };

  // ============================================================
  // INTENTO DE ENTRAR AL NOMBRE
  // ============================================================

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;

    const codigoCorrecto = validarCodigoParaMover();

    if (!codigoCorrecto) {
      e.preventDefault();

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);
    }
  };

  // ============================================================
  // VALIDACIÓN DEL NOMBRE
  // ============================================================

  const validarNombreAlSalir = () => {
    if (!formularioActivo) return;

    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre es obligatorio.",
      }));
    } else {
      setErrores((prev) => ({
        ...prev,
        nombre: "",
      }));
    }
  };

  // ============================================================
  // VALIDAR NOMBRE PARA MOVER EL FOCO
  // ============================================================

  const validarNombreParaMover = () => {
    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre es obligatorio.",
      }));

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      nombre: "",
    }));

    return true;
  };

  // ============================================================
  // INTENTO DE ENTRAR AL ESTADO
  // ============================================================

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;

    const codigoCorrecto = validarCodigoParaMover();

    if (!codigoCorrecto) {
      e.preventDefault();

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return;
    }

    const nombreCorrecto = validarNombreParaMover();

    if (!nombreCorrecto) {
      e.preventDefault();

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);
    }
  };

  // ============================================================
  // TAB / ENTER EN CÓDIGO
  // ============================================================

  const validarCodigo = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    const codigoCorrecto = validarCodigoParaMover();

    if (!codigoCorrecto) {
      e.preventDefault();

      alert(
        codigo.length === 0
          ? "Debe ingresar un código."
          : codigoExiste
          ? `El código de familia "${codigo}" ya existe.`
          : "El código debe tener exactamente 6 caracteres."
      );

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);
    }
  };

  // ============================================================
  // TAB / ENTER EN NOMBRE
  // ============================================================

  const validarNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    if (!nombre.trim()) {
      e.preventDefault();

      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre es obligatorio.",
      }));

      alert("Debe ingresar el nombre de la familia.");

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);

      return;
    }

    setErrores((prev) => ({
      ...prev,
      nombre: "",
    }));

    if (e.key === "Enter") {
      e.preventDefault();

      document.getElementById("estado")?.focus();
    }
  };

  // ============================================================
  // NUEVO
  // ============================================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setEstado("Sí");
    setErrores({});
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // ============================================================
  // GUARDAR
  // ============================================================

  const guardar = async () => {
    let erroresValidacion = {};

    if (!codigo || codigo.length !== 6) {
      erroresValidacion.codigo =
        "El código debe tener exactamente 6 caracteres.";
    }

    if (!nombre.trim()) {
      erroresValidacion.nombre =
        "El nombre es obligatorio.";
    }

    if (codigoExiste) {
      erroresValidacion.codigo =
        `El código de familia "${codigo}" ya existe.`;
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);

      if (erroresValidacion.codigo) {
        codigoRef.current?.focus();
      } else if (erroresValidacion.nombre) {
        nombreRef.current?.focus();
      }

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
            codigo,
            nombre,
            estado,
          }),
        }
      );

      const texto = await respuesta.text();

      let datos = {};

      try {
        datos = texto ? JSON.parse(texto) : {};
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            "No se pudo guardar la familia."
        );
        return;
      }

      setFamilias((prev) => [
        ...prev,
        datos.familia || {
          codigo,
          nombre,
          estado,
        },
      ]);

      alert("Familia guardada correctamente.");

      setModo("consulta");
      setErrores({});
    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ============================================================
  // CARGAR FAMILIA
  // ============================================================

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
    setEstado(familia.estado || "Sí");
    setIndiceActual(indice);
    setCodigoOriginal(familia.codigo);
    setErrores({});
    setModo("consulta");
  };

  // ============================================================
  // PRIMERO
  // ============================================================

  const primero = () => {
    if (familias.length === 0) return;

    cargarFamilia(0);
  };

  // ============================================================
  // ANTERIOR
  // ============================================================

  const anterior = () => {
    if (familias.length === 0) return;

    if (indiceActual > 0) {
      cargarFamilia(indiceActual - 1);
    }
  };

  // ============================================================
  // SIGUIENTE
  // ============================================================

  const siguiente = () => {
    if (familias.length === 0) return;

    if (
      indiceActual < familias.length - 1
    ) {
      cargarFamilia(indiceActual + 1);
    }
  };

  // ============================================================
  // ÚLTIMO
  // ============================================================

  const ultimo = () => {
    if (familias.length === 0) return;

    cargarFamilia(familias.length - 1);
  };

  // ============================================================
  // EDITAR
  // ============================================================

  const editar = () => {
    if (indiceActual === -1) {
      alert(
        "Debe seleccionar una familia para editar."
      );
      return;
    }

    setCodigoOriginal(codigo);
    setModo("editar");
    setErrores({});

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // ============================================================
  // ACTUALIZAR
  // ============================================================

  const actualizar = async () => {
    let erroresValidacion = {};

    if (!codigo || codigo.length !== 6) {
      erroresValidacion.codigo =
        "El código debe tener exactamente 6 caracteres.";
    }

    if (!nombre.trim()) {
      erroresValidacion.nombre =
        "El nombre es obligatorio.";
    }

    const codigoDuplicado = familias.some(
      (familia, index) =>
        String(familia.codigo).toUpperCase() ===
          codigo.toUpperCase() &&
        index !== indiceActual
    );

    if (codigoDuplicado) {
      erroresValidacion.codigo =
        `El código de familia "${codigo}" ya existe.`;
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);

      if (erroresValidacion.codigo) {
        codigoRef.current?.focus();
      } else if (erroresValidacion.nombre) {
        nombreRef.current?.focus();
      }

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
            codigo,
            nombre,
          }),
        }
      );

      const texto = await respuesta.text();

      let datos = {};

      try {
        datos = texto ? JSON.parse(texto) : {};
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            "No se pudo actualizar la familia."
        );
        return;
      }

      const familiasActualizadas = [
        ...familias,
      ];

      familiasActualizadas[indiceActual] =
        datos.familia || {
          codigo,
          nombre,
          estado,
        };

      setFamilias(familiasActualizadas);

      setCodigoOriginal(codigo);

      alert(
        "Familia actualizada correctamente."
      );

      setModo("consulta");
      setErrores({});
    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ============================================================
  // DESHACER
  // ============================================================

  const deshacer = () => {
    if (
      modo === "editar" &&
      indiceActual !== -1
    ) {
      const familia = familias[indiceActual];

      setCodigo(familia.codigo);
      setNombre(familia.nombre);
      setEstado(familia.estado || "Sí");
    } else {
      setCodigo("");
      setNombre("");
      setEstado("Sí");
    }

    setErrores({});
    setModo("consulta");
  };

  // ============================================================
  // ACTIVAR / DESACTIVAR
  // ============================================================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert(
        "Debe seleccionar una familia."
      );
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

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
        datos = texto ? JSON.parse(texto) : {};
      } catch {
        datos = {};
      }

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            "No se pudo cambiar el estado."
        );
        return;
      }

      const familiasActualizadas = [
        ...familias,
      ];

      familiasActualizadas[indiceActual] =
        datos.familia || {
          ...familias[indiceActual],
          estado: nuevoEstado,
        };

      setFamilias(familiasActualizadas);
      setEstado(nuevoEstado);

      alert(
        `Familia ${
          nuevoEstado === "Sí"
            ? "activada"
            : "desactivada"
        } correctamente.`
      );
    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ============================================================
  // IMPRIMIR
  // ============================================================

  const imprimir = () => {
    window.print();
  };

  // ============================================================
  // VOLVER
  // ============================================================

  const volver = () => {
    if (onVolver) {
      onVolver();
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="familia-container">

      {/* ENCABEZADO */}

      <div className="form-header">

        <div>
          <strong>Datos de la Empresa</strong>
          <p>Librería Ciclo</p>
        </div>

        <div>
          <strong>Módulo</strong>
          <p>Productos</p>
        </div>

        <div>
          <strong>Fecha</strong>
          <p>{fecha}</p>
        </div>

        <div>
          <strong>Hora</strong>
          <p>{hora}</p>
        </div>

      </div>

      {/* FORMULARIO */}

      <div className="familia-formulario">

        <h2>Registro de Familias</h2>

        {/* CÓDIGO */}

        <div className="campo">

          <label htmlFor="codigo">
            Código:
          </label>

          <input
            ref={codigoRef}
            id="codigo"
            type="text"
            inputMode="text"
            value={codigo}
            onChange={manejarCodigo}
            onKeyDown={validarCodigo}
            onBlur={validarCodigoAlSalir}
            onMouseDown={manejarIntentoCodigo}
            placeholder="Ej: FAM001"
            maxLength={6}
            disabled={!formularioActivo}
            className={
              errores.codigo
                ? "campo-error"
                : ""
            }
          />

          {/* VALIDACIÓN EN TIEMPO REAL */}

          {formularioActivo &&
            codigo.length === 0 && (
              <small className="mensaje">
                El código debe tener 6 caracteres.
              </small>
            )}

          {formularioActivo &&
            codigo.length > 0 &&
            codigo.length < 6 && (
              <small className="mensaje">
                El código debe tener 6 caracteres.
              </small>
            )}

          {formularioActivo &&
            codigo.length === 6 &&
            codigoExiste && (
              <small className="error">
                ⚠ El código de familia "{codigo}" ya existe.
              </small>
            )}

          {formularioActivo &&
            codigo.length === 6 &&
            !codigoExiste &&
            /^[A-Z0-9]{6}$/.test(codigo) && (
              <small className="mensaje">
                ✓ Código disponible.
              </small>
            )}

          {errores.codigo &&
            !(
              codigo.length === 6 &&
              codigoExiste
            ) && (
              <small className="error">
                ⚠ {errores.codigo}
              </small>
            )}

          <div className="contador">
            {codigo.length}/6
          </div>

        </div>

        {/* NOMBRE */}

        <div className="campo">

          <label htmlFor="nombre">
            Nombre:
          </label>

          <input
            ref={nombreRef}
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);

              setErrores((prev) => ({
                ...prev,
                nombre: "",
              }));
            }}
            onKeyDown={validarNombre}
            onBlur={validarNombreAlSalir}
            onMouseDown={manejarIntentoNombre}
            placeholder={
              codigoValido
                ? "Ej: Útiles escolares"
                : "Primero valide el código"
            }
            maxLength={100}
            disabled={!formularioActivo}
            className={
              errores.nombre
                ? "campo-error"
                : ""
            }
          />

          {errores.nombre && (
            <small className="error">
              ⚠ {errores.nombre}
            </small>
          )}

          <div className="contador">
            {nombre.length}/100
          </div>

        </div>

        {/* ESTADO */}

        <div className="campo">

          <label htmlFor="estado">
            Estado:
          </label>

          <select
            id="estado"
            value={estado}
            onChange={(e) =>
              setEstado(e.target.value)
            }
            onMouseDown={manejarIntentoEstado}
            disabled={!formularioActivo}
          >
            <option value="Sí">Sí</option>
            <option value="No">No</option>
          </select>

        </div>

      </div>

      {/* BOTONES DE NAVEGACIÓN */}

      <div className="botones-navegacion">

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

      {/* BOTONES DE OPERACIÓN */}

      <div className="botones-operacion">

        <button onClick={nuevo}>
          Nuevo
        </button>

        <button
          onClick={
            modo === "editar"
              ? actualizar
              : guardar
          }
          disabled={!formularioActivo}
        >
          Guardar
        </button>

        <button
          onClick={editar}
          disabled={
            indiceActual === -1 ||
            formularioActivo
          }
        >
          Editar
        </button>

        <button
          onClick={deshacer}
          disabled={!formularioActivo}
        >
          Deshacer
        </button>

        <button
          onClick={activarDesactivar}
          disabled={indiceActual === -1}
        >
          Activar/Desactivar
        </button>

        <button onClick={imprimir}>
          Imprimir
        </button>

        <button
          className="btn-salir"
          onClick={volver}
        >
          Salir
        </button>

      </div>

      {/* LISTADO */}

      <div className="familia-listado">

        <h2>Familias Registradas</h2>

        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {familias.length === 0 ? (
          <p>
            No hay familias registradas.
          </p>
        ) : (
          <table>

            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {familias.map(
                (familia, index) => (
                  <tr
                    key={index}
                    onClick={() =>
                      cargarFamilia(index)
                    }
                    className={
                      index === indiceActual
                        ? "fila-seleccionada"
                        : ""
                    }
                  >

                    <td>
                      {familia.codigo}
                    </td>

                    <td>
                      {familia.nombre}
                    </td>

                    <td>
                      <span
                        className={
                          familia.estado === "Sí"
                            ? "estado-activo"
                            : "estado-inactivo"
                        }
                      >
                        {familia.estado}
                      </span>
                    </td>

                  </tr>
                )
              )}
            </tbody>

          </table>
        )}

      </div>

    </div>
  );
}

export default Familia;