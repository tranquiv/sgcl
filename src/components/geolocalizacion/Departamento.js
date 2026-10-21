
import { useState, useRef } from "react";
import "./Departamento.css";

function Departamento({
  regiones,
  departamentos,
  setDepartamentos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [region, setRegion] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [errores, setErrores] = useState({});

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // ============================================================
  // ESTADO DEL FORMULARIO
  // ============================================================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ============================================================
  // VALIDACIONES
  // ============================================================

  const codigoExiste = departamentos.some(
    (departamento, index) =>
      String(departamento.codigo).toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

 

  const regionExiste = regiones.some(
    (reg) =>
      String(reg.codigo).toUpperCase() ===
      String(region).toUpperCase()
  );

  // ============================================================
  // CÓDIGO
  // ============================================================

  const manejarCodigo = (e) => {
    let valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 2);

    setCodigo(valor);

    if (valor.length !== 2) {
      setNombre("");
      setRegion("");
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));
  };

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return;

    let mensaje = "";

    if (codigo.length === 0) {
      mensaje =
        "El código de departamento es obligatorio.";
    } else if (codigo.length !== 2) {
      mensaje =
        "El código de departamento debe tener 2 caracteres.";
    } else if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      mensaje =
        "El código de departamento solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje =
        `El código de departamento "${codigo}" ya existe.`;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: mensaje,
    }));
  };

  const validarCodigoParaMover = () => {
    let mensaje = "";

    if (codigo.length === 0) {
      mensaje =
        "El código de departamento es obligatorio.";
    } else if (codigo.length !== 2) {
      mensaje =
        "El código de departamento debe tener 2 caracteres.";
    } else if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      mensaje =
        "El código de departamento solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje =
        `El código de departamento "${codigo}" ya existe.`;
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

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;

    if (document.activeElement === nombreRef.current) {
      const nombreCorrecto =
        validarNombreParaMover();

      if (!nombreCorrecto) {
        e.preventDefault();

        setTimeout(() => {
          nombreRef.current?.focus();
        }, 0);
      }
    }
  };

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;

    const codigoCorrecto =
      validarCodigoParaMover();

    if (!codigoCorrecto) {
      e.preventDefault();

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);
    }
  };

  // ============================================================
  // NOMBRE
  // ============================================================

  const validarNombreAlSalir = () => {
    if (!formularioActivo) return;

    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre:
          "El nombre de departamento es obligatorio.",
      }));
    } else {
      setErrores((prev) => ({
        ...prev,
        nombre: "",
      }));
    }
  };

  const validarNombreParaMover = () => {
    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre:
          "El nombre de departamento es obligatorio.",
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

  const validarNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    if (!formularioActivo) {
      return;
    }

    if (!nombre.trim()) {
      e.preventDefault();

      setErrores((prev) => ({
        ...prev,
        nombre:
          "El nombre de departamento es obligatorio.",
      }));

      alert(
        "Debe ingresar el nombre del departamento."
      );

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

      document
        .getElementById("regionDepartamento")
        ?.focus();
    }
  };

  // ============================================================
  // REGIÓN
  // ============================================================

  const manejarIntentoRegion = (e) => {
    if (!formularioActivo) return;

    if (!validarCodigoParaMover()) {
      e.preventDefault();

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return;
    }

    if (!validarNombreParaMover()) {
      e.preventDefault();

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);

      return;
    }
  };

  // ============================================================
  // ESTADO
  // ============================================================

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;

    if (!validarCodigoParaMover()) {
      e.preventDefault();

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return;
    }

    if (!validarNombreParaMover()) {
      e.preventDefault();

      setTimeout(() => {
        nombreRef.current?.focus();
      }, 0);

      return;
    }

    if (!region.trim()) {
      e.preventDefault();

      setErrores((prev) => ({
        ...prev,
        region: "Debe seleccionar una región.",
      }));

      setTimeout(() => {
        document
          .getElementById("regionDepartamento")
          ?.focus();
      }, 0);

      return;
    }

    if (!regionExiste) {
      e.preventDefault();

      setErrores((prev) => ({
        ...prev,
        region:
          "La región seleccionada no es válida.",
      }));

      setTimeout(() => {
        document
          .getElementById("regionDepartamento")
          ?.focus();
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

    if (!formularioActivo) {
      return;
    }

    if (!validarCodigoParaMover()) {
      e.preventDefault();

      alert(
        codigo.length === 0
          ? "Debe ingresar el código de departamento."
          : codigoExiste
          ? `El código de departamento "${codigo}" ya existe.`
          : "El código de departamento debe tener exactamente 2 caracteres."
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
  // NUEVO
  // ============================================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setRegion("");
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
    const erroresValidacion = {};

    if (!codigo || codigo.length !== 2) {
      erroresValidacion.codigo =
        "El código de departamento debe tener exactamente 2 caracteres.";
    } else if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      erroresValidacion.codigo =
        "El código de departamento solo puede contener letras y números.";
    } else if (codigoExiste) {
      erroresValidacion.codigo =
        `El código de departamento "${codigo}" ya existe.`;
    }

    if (!nombre.trim()) {
      erroresValidacion.nombre =
        "El nombre de departamento es obligatorio.";
    }

    if (!region.trim()) {
      erroresValidacion.region =
        "Debe seleccionar una región.";
    } else if (!regionExiste) {
      erroresValidacion.region =
        "La región seleccionada no es válida.";
    }

    if (!estado || !estado.trim()) {
      erroresValidacion.estado =
        "Debe seleccionar un estado.";
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);

      if (erroresValidacion.codigo) {
        codigoRef.current?.focus();
      } else if (erroresValidacion.nombre) {
        nombreRef.current?.focus();
      } else if (erroresValidacion.region) {
        document
          .getElementById("regionDepartamento")
          ?.focus();
      }

      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/departamentos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            region,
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
            datos.error ||
            "Error al guardar el departamento."
        );
        return;
      }

      const departamentoGuardado = {
        codigo:
          datos.departamento?.codigo ||
          codigo.trim(),

        nombre:
          datos.departamento?.nombre ||
          nombre.trim(),

        region:
          datos.departamento?.region ||
          region,

        estado:
          datos.departamento?.estado ||
          estado ||
          "Sí",
      };

      setDepartamentos((prev) => [
        ...prev,
        departamentoGuardado,
      ]);

      alert(
        "Departamento guardado correctamente."
      );

      setModo("consulta");
      setIndiceActual(-1);

      setCodigo("");
      setNombre("");
      setRegion("");
      setEstado("Sí");

      setCodigoOriginal("");
      setErrores({});
    } catch (error) {
      console.error(
        "Error al guardar departamento:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
  };

  // ============================================================
  // CARGAR DEPARTAMENTO
  // ============================================================

  const cargarDepartamento = (indice) => {
    if (
      indice < 0 ||
      indice >= departamentos.length
    ) {
      return;
    }

    const departamento =
      departamentos[indice];

    setCodigo(
      String(departamento.codigo).toUpperCase()
    );

    setNombre(departamento.nombre);
    setRegion(departamento.region);
    setEstado(departamento.estado || "Sí");

    setIndiceActual(indice);

    setCodigoOriginal(
      departamento.codigo
    );

    setErrores({});
    setModo("consulta");
  };

  // ============================================================
  // NAVEGACIÓN
  // ============================================================

  const primero = () => {
    if (departamentos.length > 0) {
      cargarDepartamento(0);
    }
  };

  const anterior = () => {
    if (
      departamentos.length > 0 &&
      indiceActual > 0
    ) {
      cargarDepartamento(indiceActual - 1);
    }
  };

  const siguiente = () => {
    if (
      departamentos.length > 0 &&
      indiceActual < departamentos.length - 1
    ) {
      cargarDepartamento(indiceActual + 1);
    }
  };

  const ultimo = () => {
    if (departamentos.length > 0) {
      cargarDepartamento(
        departamentos.length - 1
      );
    }
  };

  // ============================================================
  // EDITAR
  // ============================================================

  const editar = () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione un departamento para editar."
      );
      return;
    }

    setCodigoOriginal(
      departamentos[indiceActual].codigo
    );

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
    const erroresValidacion = {};

    if (!codigo || codigo.length !== 2) {
      erroresValidacion.codigo =
        "El código de departamento debe tener exactamente 2 caracteres.";
    } else if (!/^[A-Z0-9]{2}$/.test(codigo)) {
      erroresValidacion.codigo =
        "El código de departamento solo puede contener letras y números.";
    } else if (codigoExiste) {
      erroresValidacion.codigo =
        `El código de departamento "${codigo}" ya existe.`;
    }

    if (!nombre.trim()) {
      erroresValidacion.nombre =
        "El nombre de departamento es obligatorio.";
    }

    if (!region.trim()) {
      erroresValidacion.region =
        "Debe seleccionar una región.";
    } else if (!regionExiste) {
      erroresValidacion.region =
        "La región seleccionada no es válida.";
    }

    if (!estado || !estado.trim()) {
      erroresValidacion.estado =
        "Debe seleccionar un estado.";
    }

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);

      if (erroresValidacion.codigo) {
        codigoRef.current?.focus();
      } else if (erroresValidacion.nombre) {
        nombreRef.current?.focus();
      } else if (erroresValidacion.region) {
        document
          .getElementById("regionDepartamento")
          ?.focus();
      }

      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/departamentos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            region,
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
            datos.error ||
            "Error al modificar el departamento."
        );
        return;
      }

      const departamentoModificado = {
        codigo:
          datos.departamento?.codigo ||
          codigo.trim(),

        nombre:
          datos.departamento?.nombre ||
          nombre.trim(),

        region:
          datos.departamento?.region ||
          region,

        estado:
          datos.departamento?.estado ||
          estado ||
          "Sí",
      };

      const departamentosActualizados = [
        ...departamentos,
      ];

      departamentosActualizados[indiceActual] =
        departamentoModificado;

      setDepartamentos(
        departamentosActualizados
      );

      setCodigo(
        departamentoModificado.codigo
      );

      setNombre(
        departamentoModificado.nombre
      );

      setRegion(
        departamentoModificado.region
      );

      setEstado(
        departamentoModificado.estado
      );

      setCodigoOriginal(
        departamentoModificado.codigo
      );

      setModo("consulta");
      setErrores({});

      alert(
        "Departamento modificado correctamente."
      );
    } catch (error) {
      console.error(
        "Error al modificar departamento:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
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
      cargarDepartamento(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setRegion("");
      setEstado("Sí");

      setIndiceActual(-1);
      setCodigoOriginal("");
      setErrores({});
      setModo("consulta");

      return;
    }

    alert("No hay cambios para deshacer.");
  };

  // ============================================================
  // ACTIVAR / DESACTIVAR
  // ============================================================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione un departamento.");
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/departamentos/${codigo}/estado`,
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
            datos.error ||
            "Error al cambiar el estado."
        );
        return;
      }

      const estadoActualizado =
        datos.estado || nuevoEstado;

      const departamentosActualizados = [
        ...departamentos,
      ];

      departamentosActualizados[indiceActual] = {
        ...departamentosActualizados[
          indiceActual
        ],
        estado: estadoActualizado,
      };

      setDepartamentos(
        departamentosActualizados
      );

      setEstado(estadoActualizado);

      alert(
        estadoActualizado === "Sí"
          ? "Departamento activado correctamente."
          : "Departamento desactivado correctamente."
      );
    } catch (error) {
      console.error(
        "Error al cambiar estado:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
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
  // SALIR
  // ============================================================

  const volver = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar = window.confirm(
        "Hay cambios sin finalizar. ¿Desea volver sin guardar?"
      );

      if (!confirmar) {
        return;
      }
    }

    if (onVolver) {
      onVolver();
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="departamento-container">

      {/* ENCABEZADO */}

      <div className="form-header">

        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>
            SGCL - Sistema de Gestión Ciclo Librería
          </p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>
            Geolocalización - Departamentos
          </p>
        </div>

        <div>
          <strong>FECHA</strong>
          <p>{fecha}</p>
        </div>

        <div>
          <strong>HORA</strong>
          <p>{hora}</p>
        </div>

      </div>

      {/* FORMULARIO */}

      <div className="departamento-formulario">

        <h2>Registro de Departamentos</h2>

        <form
          onSubmit={(e) =>
            e.preventDefault()
          }
        >

          {/* CÓDIGO */}

          <div className="campo">

            <label htmlFor="codigoDepartamento">
              Código de Departamento
            </label>

            <input
              ref={codigoRef}
              id="codigoDepartamento"
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              onKeyDown={validarCodigo}
              onBlur={validarCodigoAlSalir}
              onMouseDown={manejarIntentoCodigo}
              placeholder="Ej: AB"
              maxLength={2}
              disabled={!formularioActivo}
              className={
                errores.codigo
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo &&
              codigo.length < 2 && (
                <small className="mensaje">
                  El código debe tener 2 caracteres.
                </small>
              )}

            {formularioActivo &&
              codigo.length === 2 &&
              codigoExiste && (
                <small className="error">
                  ⚠ El código de departamento "
                  {codigo}" ya existe.
                </small>
              )}

            {formularioActivo &&
              codigo.length === 2 &&
              !codigoExiste &&
              /^[A-Z0-9]{2}$/.test(codigo) && (
                <small className="mensaje">
                  ✓ Código disponible.
                </small>
              )}

            {errores.codigo &&
              !(
                codigo.length === 2 &&
                codigoExiste
              ) && (
                <small className="error">
                  ⚠ {errores.codigo}
                </small>
              )}

            <div className="contador">
              {codigo.length}/2
            </div>

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label htmlFor="nombreDepartamento">
              Nombre de Departamento
            </label>

            <input
              ref={nombreRef}
              id="nombreDepartamento"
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
              placeholder="Ej: Central"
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

            {formularioActivo && (
              <div className="contador">
                {nombre.length}/100
              </div>
            )}

          </div>

          {/* REGIÓN */}

          <div className="campo">

            <label htmlFor="regionDepartamento">
              Región
            </label>

            <select
              id="regionDepartamento"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);

                setErrores((prev) => ({
                  ...prev,
                  region: "",
                }));
              }}
              onMouseDown={manejarIntentoRegion}
              disabled={!formularioActivo}
              className={
                errores.region
                  ? "campo-error"
                  : ""
              }
            >

              <option value="">
                Seleccione una región
              </option>

              {regiones.map((reg) => (
                <option
                  key={reg.codigo}
                  value={reg.codigo}
                >
                  {reg.codigo} - {reg.nombre}
                </option>
              ))}

            </select>

            {formularioActivo &&
              !region && (
                <small className="mensaje">
                  Seleccione una región.
                </small>
              )}

            {errores.region && (
              <small className="error">
                ⚠ {errores.region}
              </small>
            )}

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label htmlFor="estadoDepartamento">
              Estado
            </label>

            <select
              id="estadoDepartamento"
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              onMouseDown={manejarIntentoEstado}
              disabled={!formularioActivo}
            >

              <option value="Sí">
                Sí
              </option>

              <option value="No">
                No
              </option>

            </select>

          </div>

        </form>

      </div>

      {/* NAVEGACIÓN */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={
            departamentos.length === 0
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            departamentos.length === 0 ||
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            departamentos.length === 0 ||
            indiceActual === -1 ||
            indiceActual >=
              departamentos.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            departamentos.length === 0
          }
        >
          Último ⏭
        </button>

      </div>

      {/* OPERACIONES */}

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

      <div className="departamento-listado">

        <h2>Departamentos Registrados</h2>

        <p className="descripcion-listado">
          Seleccione un registro para consultar sus datos.
        </p>

        {departamentos.length === 0 ? (

          <div className="lista-vacia">

            <p>
              No hay departamentos registrados.
            </p>

            <small>
              Presione "Nuevo" para registrar el
              primer departamento.
            </small>

          </div>

        ) : (

          <div className="tabla-contenedor">

            <table>

              <thead>

                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Región</th>
                  <th>Estado</th>
                </tr>

              </thead>

              <tbody>

                {departamentos.map(
                  (departamento, index) => {

                    const regionEncontrada =
                      regiones.find(
                        (reg) =>
                          String(reg.codigo).toUpperCase() ===
                          String(
                            departamento.region
                          ).toUpperCase()
                      );

                    return (
                      <tr
                        key={departamento.codigo}
                        onClick={() =>
                          cargarDepartamento(index)
                        }
                        className={
                          indiceActual === index
                            ? "fila-seleccionada"
                            : ""
                        }
                      >

                        <td>
                          {index + 1}
                        </td>

                        <td>
                          {departamento.codigo}
                        </td>

                        <td>
                          {departamento.nombre}
                        </td>

                        <td>
                          {regionEncontrada
                            ? `${regionEncontrada.codigo} - ${regionEncontrada.nombre}`
                            : departamento.region}
                        </td>

                        <td>
                          <span
                            className={
                              departamento.estado ===
                              "Sí"
                                ? "estado-activo"
                                : "estado-inactivo"
                            }
                          >
                            {departamento.estado}
                          </span>
                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default Departamento;
