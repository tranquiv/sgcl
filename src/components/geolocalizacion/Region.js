import { useState, useRef } from "react";
import "./Region.css";

function Region({ regiones, setRegiones, onVolver }) {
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

  const codigoExiste = regiones.some(
    (region, index) =>
      String(region.codigo).toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  // ============================================================
  // VALIDACIÓN DE CÓDIGO
  // ============================================================

  const codigoValido =
    codigo.length === 1 &&
    /^[A-Z0-9]$/.test(codigo) &&
    !codigoExiste;

  const manejarCodigo = (e) => {
    let valor = e.target.value;

    // Convertir a mayúsculas
    valor = valor.toUpperCase();

    // Permitir solamente letras y números
    valor = valor.replace(/[^A-Z0-9]/g, "");

    // Máximo 1 carácter
    valor = valor.slice(0, 1);

    setCodigo(valor);

    // Si el código todavía no está completo,
    // se limpia el nombre para obligar a validarlo nuevamente.
    if (valor.length !== 1) {
      setNombre("");
    }

    // Limpiar el error del código mientras se escribe
    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));
  };

  // ============================================================
  // VALIDAR CÓDIGO AL SALIR DEL CAMPO
  // ============================================================

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return;

    let mensaje = "";

    if (codigo.length === 0) {
      mensaje = "El código es obligatorio.";
    } else if (codigo.length !== 1) {
      mensaje = "El código debe tener 1 carácter.";
    } else if (!/^[A-Z0-9]$/.test(codigo)) {
      mensaje =
        "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje = `El código de región "${codigo}" ya existe.`;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: mensaje,
    }));
  };

  // ============================================================
  // VALIDAR CÓDIGO ANTES DE PERMITIR MOVER EL FOCO
  // ============================================================

  const validarCodigoParaMover = () => {
    let mensaje = "";

    if (codigo.length === 0) {
      mensaje = "El código es obligatorio.";
    } else if (codigo.length !== 1) {
      mensaje = "El código debe tener 1 carácter.";
    } else if (!/^[A-Z0-9]$/.test(codigo)) {
      mensaje =
        "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje = `El código de región "${codigo}" ya existe.`;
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
  // INTENTO DE ENTRAR AL CAMPO CÓDIGO
  // ============================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;

    // Si actualmente estamos en el campo Nombre,
    // primero debemos validar el Nombre.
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
  // INTENTO DE ENTRAR AL CAMPO NOMBRE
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
  // VALIDACIÓN DE NOMBRE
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
  // VALIDAR NOMBRE ANTES DE PERMITIR MOVER EL FOCO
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

    // Primero se valida el código
    const codigoCorrecto = validarCodigoParaMover();

    if (!codigoCorrecto) {
      e.preventDefault();

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return;
    }

    // Luego se valida el nombre
    const nombreCorrecto = validarNombreParaMover();

    if (!nombreCorrecto) {
      e.preventDefault();

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);
    }
  };

  // ============================================================
  // VALIDACIÓN CON TAB / ENTER EN CÓDIGO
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
          ? `El código de región "${codigo}" ya existe.`
          : "El código debe tener exactamente 1 carácter."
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
  // VALIDACIÓN CON TAB / ENTER EN NOMBRE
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

      alert("Debe ingresar el nombre de la región.");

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

    if (!codigo || codigo.length !== 1) {
      erroresValidacion.codigo =
        "El código debe tener exactamente 1 carácter.";
    }

    if (!nombre.trim()) {
      erroresValidacion.nombre =
        "El nombre es obligatorio.";
    }

    if (codigoExiste) {
      erroresValidacion.codigo =
        `El código de región "${codigo}" ya existe.`;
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
        "http://localhost:5000/api/regiones",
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

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            "No se pudo guardar la región."
        );
        return;
      }

      setRegiones((prev) => [
        ...prev,
        datos.region || {
          codigo,
          nombre,
          estado,
        },
      ]);

      alert("Región guardada correctamente.");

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
  // CARGAR REGIÓN
  // ============================================================

  const cargarRegion = (indice) => {
    if (
      indice < 0 ||
      indice >= regiones.length
    ) {
      return;
    }

    const region = regiones[indice];

    setCodigo(region.codigo);
    setNombre(region.nombre);
    setEstado(region.estado || "Sí");
    setIndiceActual(indice);
    setCodigoOriginal(region.codigo);
    setErrores({});
    setModo("consulta");
  };

  // ============================================================
  // PRIMERO
  // ============================================================

  const primero = () => {
    if (regiones.length === 0) return;

    cargarRegion(0);
  };

  // ============================================================
  // ANTERIOR
  // ============================================================

  const anterior = () => {
    if (regiones.length === 0) return;

    if (indiceActual > 0) {
      cargarRegion(indiceActual - 1);
    }
  };

  // ============================================================
  // SIGUIENTE
  // ============================================================

  const siguiente = () => {
    if (regiones.length === 0) return;

    if (
      indiceActual < regiones.length - 1
    ) {
      cargarRegion(indiceActual + 1);
    }
  };

  // ============================================================
  // ÚLTIMO
  // ============================================================

  const ultimo = () => {
    if (regiones.length === 0) return;

    cargarRegion(regiones.length - 1);
  };

  // ============================================================
  // EDITAR
  // ============================================================

  const editar = () => {
    if (indiceActual === -1) {
      alert(
        "Debe seleccionar una región para editar."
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

    if (!codigo || codigo.length !== 1) {
      erroresValidacion.codigo =
        "El código debe tener exactamente 1 carácter.";
    }

    if (!nombre.trim()) {
      erroresValidacion.nombre =
        "El nombre es obligatorio.";
    }

    const codigoDuplicado = regiones.some(
      (region, index) =>
        String(region.codigo).toUpperCase() ===
          codigo.toUpperCase() &&
        index !== indiceActual
    );

    if (codigoDuplicado) {
      erroresValidacion.codigo =
        `El código de región "${codigo}" ya existe.`;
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
        `http://localhost:5000/api/regiones/${codigoOriginal}`,
        {
          method: "PUT",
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
            "No se pudo actualizar la región."
        );
        return;
      }

      const regionesActualizadas = [
        ...regiones,
      ];

      regionesActualizadas[indiceActual] =
        datos.region || {
          codigo,
          nombre,
          estado,
        };

      setRegiones(regionesActualizadas);

      setCodigoOriginal(codigo);

      alert(
        "Región actualizada correctamente."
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
      const region = regiones[indiceActual];

      setCodigo(region.codigo);
      setNombre(region.nombre);
      setEstado(region.estado || "Sí");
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
        "Debe seleccionar una región."
      );
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/regiones/${codigo}/estado`,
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

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(
          datos.mensaje ||
            "No se pudo cambiar el estado."
        );
        return;
      }

      const regionesActualizadas = [
        ...regiones,
      ];

      regionesActualizadas[indiceActual] =
        datos.region || {
          ...regiones[indiceActual],
          estado: nuevoEstado,
        };

      setRegiones(regionesActualizadas);
      setEstado(nuevoEstado);

      alert(
        `Región ${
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
    <div className="region-container">

      {/* ENCABEZADO */}

      <div className="form-header">

        <div>
          <strong>Datos de la Empresa</strong>
          <p>Librería Ciclo</p>
        </div>

        <div>
          <strong>Módulo</strong>
          <p>Localización</p>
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

      <div className="region-formulario">

        <h2>Registro de Regiones</h2>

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
            placeholder="Ej: A"
            maxLength={1}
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
                El código debe tener 1 carácter.
              </small>
            )}

          {formularioActivo &&
            codigo.length === 1 &&
            codigoExiste && (
              <small className="error">
                ⚠ El código de región "{codigo}" ya existe.
              </small>
            )}

          {formularioActivo &&
            codigo.length === 1 &&
            !codigoExiste &&
            /^[A-Z0-9]$/.test(codigo) && (
              <small className="mensaje">
                ✓ Código disponible.
              </small>
            )}

          {errores.codigo &&
            !(
              codigo.length === 1 &&
              codigoExiste
            ) && (
              <small className="error">
                ⚠ {errores.codigo}
              </small>
            )}

          <div className="contador">
            {codigo.length}/1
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
                ? "Ej: Oriental"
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

      <div className="region-listado">

        <h2>Regiones Registradas</h2>

        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {regiones.length === 0 ? (
          <p>
            No hay regiones registradas.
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
              {regiones.map(
                (region, index) => (
                  <tr
                    key={index}
                    onClick={() =>
                      cargarRegion(index)
                    }
                    className={
                      index === indiceActual
                        ? "fila-seleccionada"
                        : ""
                    }
                  >
                    <td>
                      {region.codigo}
                    </td>

                    <td>
                      {region.nombre}
                    </td>

                    <td>
                      <span
                        className={
                          region.estado === "Sí"
                            ? "estado-activo"
                            : "estado-inactivo"
                        }
                      >
                        {region.estado}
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

export default Region;