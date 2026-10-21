import { useState, useRef } from "react";
import "./Distrito.css";

function Distrito({
  departamentos,
  distritos,
  setDistritos,
  onVolver
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [modo, setModo] = useState("consulta");

  const [errores, setErrores] = useState({
    codigo: "",
    nombre: "",
    departamento: ""
  });

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY")
  );

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const departamentoRef = useRef(null);
  const estadoRef = useRef(null);

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // =========================================================
  // VALIDACIONES
  // =========================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return distritos.some(
      (d, index) =>
        index !== excluirIndice &&
        d.codigo?.toUpperCase() === valor.toUpperCase()
    );
  };

  
  const departamentoExiste = (valor) => {
    return departamentos.some(
      (d) =>
        d.codigo?.toUpperCase() === valor.toUpperCase()
    );
  };

  // =========================================================
  // CÓDIGO
  // =========================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 4);

    setCodigo(valor);

    if (valor.length < 4) {
      setNombre("");
      setDepartamento("");
      setEstado("Sí");

      setErrores((prev) => ({
        ...prev,
        codigo:
          valor.length === 0
            ? ""
            : "El código debe tener 4 caracteres."
      }));

      return;
    }

    if (codigoExiste(valor, indiceActual)) {
      setErrores((prev) => ({
        ...prev,
        codigo: "Este código ya está registrado."
      }));

      return;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: ""
    }));
  };

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return true;

    if (!codigo.trim()) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código es obligatorio."
      }));

      codigoRef.current?.focus();
      return false;
    }

    if (codigo.length !== 4) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código debe tener exactamente 4 caracteres."
      }));

      codigoRef.current?.focus();
      return false;
    }

    if (codigoExiste(codigo, indiceActual)) {
      setErrores((prev) => ({
        ...prev,
        codigo: "Este código ya está registrado."
      }));

      codigoRef.current?.focus();
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: ""
    }));

    return true;
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    if (!codigo.trim()) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código es obligatorio."
      }));

      codigoRef.current?.focus();
      return false;
    }

    if (!/^[A-Z0-9]{4}$/.test(codigo)) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código debe tener exactamente 4 caracteres."
      }));

      codigoRef.current?.focus();
      return false;
    }

    if (codigoExiste(codigo, indiceActual)) {
      setErrores((prev) => ({
        ...prev,
        codigo: "Este código ya está registrado."
      }));

      codigoRef.current?.focus();
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: ""
    }));

    return true;
  };

  // =========================================================
  // NAVEGACIÓN DESDE CÓDIGO
  // =========================================================

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;

    if (!validarCodigoParaMover()) {
      e.preventDefault();
    }
  };

  // =========================================================
  // NAVEGACIÓN HACIA CÓDIGO
  // =========================================================

  const manejarIntentoCodigo = (e) => {
    if (!formularioActivo) return;

    const elementoActivo = document.activeElement;

    if (elementoActivo === nombreRef.current) {
      if (!validarNombreParaMover()) {
        e.preventDefault();
      }
    }

    if (elementoActivo === departamentoRef.current) {
      if (!validarDepartamentoParaMover()) {
        e.preventDefault();
      }
    }
  };

  // =========================================================
  // NOMBRE
  // =========================================================

  const validarNombreAlSalir = () => {
    if (!formularioActivo) return true;

    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre es obligatorio."
      }));

      nombreRef.current?.focus();
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      nombre: ""
    }));

    return true;
  };

  const validarNombreParaMover = () => {
    if (!formularioActivo) return true;

    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre es obligatorio."
      }));

      nombreRef.current?.focus();
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      nombre: ""
    }));

    return true;
  };

  // =========================================================
  // NAVEGACIÓN HACIA DEPARTAMENTO
  // =========================================================

  const manejarIntentoDepartamento = (e) => {
    if (!formularioActivo) return;

    if (!validarCodigoParaMover()) {
      e.preventDefault();
      return;
    }

    if (!validarNombreParaMover()) {
      e.preventDefault();
    }
  };

  // =========================================================
  // DEPARTAMENTO
  // =========================================================

  const validarDepartamentoAlSalir = () => {
    if (!formularioActivo) return true;

    if (!departamento.trim()) {
      setErrores((prev) => ({
        ...prev,
        departamento:
          "Debe seleccionar un departamento."
      }));

      departamentoRef.current?.focus();
      return false;
    }

    if (!departamentoExiste(departamento)) {
      setErrores((prev) => ({
        ...prev,
        departamento:
          "El departamento seleccionado no existe."
      }));

      departamentoRef.current?.focus();
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      departamento: ""
    }));

    return true;
  };

  const validarDepartamentoParaMover = () => {
    if (!formularioActivo) return true;

    if (!departamento.trim()) {
      setErrores((prev) => ({
        ...prev,
        departamento:
          "Debe seleccionar un departamento."
      }));

      departamentoRef.current?.focus();
      return false;
    }

    if (!departamentoExiste(departamento)) {
      setErrores((prev) => ({
        ...prev,
        departamento:
          "El departamento seleccionado no existe."
      }));

      departamentoRef.current?.focus();
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      departamento: ""
    }));

    return true;
  };

  // =========================================================
  // NAVEGACIÓN HACIA ESTADO
  // =========================================================

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;

    if (!validarCodigoParaMover()) {
      e.preventDefault();
      return;
    }

    if (!validarNombreParaMover()) {
      e.preventDefault();
      return;
    }

    if (!validarDepartamentoParaMover()) {
      e.preventDefault();
    }
  };

  // =========================================================
  // TECLADO CÓDIGO
  // =========================================================

  const manejarTeclaCodigo = (e) => {
    if (e.key === "Enter" || e.key === "Tab") {
      if (!validarCodigoAlSalir()) {
        e.preventDefault();
      }
    }
  };

  // =========================================================
  // TECLADO NOMBRE
  // =========================================================

  const manejarTeclaNombre = (e) => {
    if (e.key === "Enter" || e.key === "Tab") {
      if (!validarNombreAlSalir()) {
        e.preventDefault();
      }
    }
  };

  // =========================================================
  // TECLADO DEPARTAMENTO
  // =========================================================

  const manejarTeclaDepartamento = (e) => {
    if (e.key === "Enter" || e.key === "Tab") {
      if (!validarDepartamentoAlSalir()) {
        e.preventDefault();
      }
    }
  };

  // =========================================================
  // NUEVO
  // =========================================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setDepartamento("");
    setEstado("Sí");

    setCodigoOriginal("");
    setIndiceActual(-1);

    setErrores({
      codigo: "",
      nombre: "",
      departamento: ""
    });

    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // =========================================================
  // GUARDAR
  // =========================================================

  const guardar = async () => {
    const codigoCorrecto = validarCodigoParaMover();
    const nombreCorrecto = validarNombreParaMover();
    const departamentoCorrecto =
      validarDepartamentoParaMover();

    if (
      !codigoCorrecto ||
      !nombreCorrecto ||
      !departamentoCorrecto
    ) {
      return;
    }

    const nuevoDistrito = {
      codigo,
      nombre: nombre.trim(),
      departamento,
      estado
    };

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/distritos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(nuevoDistrito)
        }
      );

      const texto = await respuesta.text();

      let datos = nuevoDistrito;

      try {
        datos = texto
          ? JSON.parse(texto)
          : nuevoDistrito;
      } catch {
        datos = nuevoDistrito;
      }

      if (!respuesta.ok) {
        throw new Error(
          datos?.mensaje ||
          datos?.error ||
          "No se pudo guardar el distrito."
        );
      }

      setDistritos((prev) => [
        ...prev,
        {
          codigo: datos.codigo || codigo,
          nombre:
            datos.nombre || nombre.trim(),
          departamento:
            datos.departamento || departamento,
          estado: datos.estado || estado
        }
      ]);

      alert("Distrito guardado correctamente.");

      setCodigo("");
      setNombre("");
      setDepartamento("");
      setEstado("Sí");

      setErrores({
        codigo: "",
        nombre: "",
        departamento: ""
      });

      setIndiceActual(-1);
      setModo("consulta");

    } catch (error) {
      console.error(error);

      alert(
        error.message ||
        "Ocurrió un error al guardar el distrito."
      );
    }
  };

  // =========================================================
  // CARGAR DISTRITO
  // =========================================================

  const cargarDistrito = (indice) => {
    if (
      indice < 0 ||
      indice >= distritos.length
    ) {
      return;
    }

    const distrito = distritos[indice];

    setCodigo(distrito.codigo || "");
    setNombre(distrito.nombre || "");
    setDepartamento(
      distrito.departamento || ""
    );
    setEstado(distrito.estado || "Sí");

    setCodigoOriginal(
      distrito.codigo || ""
    );

    setIndiceActual(indice);

    setErrores({
      codigo: "",
      nombre: "",
      departamento: ""
    });

    setModo("consulta");
  };

  // =========================================================
  // NAVEGACIÓN
  // =========================================================

  const primero = () => {
    if (distritos.length > 0) {
      cargarDistrito(0);
    }
  };

  const anterior = () => {
    if (distritos.length === 0) return;

    const nuevoIndice =
      indiceActual <= 0
        ? 0
        : indiceActual - 1;

    cargarDistrito(nuevoIndice);
  };

  const siguiente = () => {
    if (distritos.length === 0) return;

    const nuevoIndice =
      indiceActual >= distritos.length - 1
        ? distritos.length - 1
        : indiceActual + 1;

    cargarDistrito(nuevoIndice);
  };

  const ultimo = () => {
    if (distritos.length > 0) {
      cargarDistrito(
        distritos.length - 1
      );
    }
  };

  // =========================================================
  // EDITAR
  // =========================================================

  const editar = () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione un distrito para editar."
      );
      return;
    }

    setCodigoOriginal(codigo);
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // =========================================================
  // DESHACER
  // =========================================================

  const deshacer = () => {
    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setDepartamento("");
      setEstado("Sí");

      setErrores({
        codigo: "",
        nombre: "",
        departamento: ""
      });

      setIndiceActual(-1);
      setModo("consulta");

      return;
    }

    if (
      modo === "editar" &&
      indiceActual !== -1
    ) {
      cargarDistrito(indiceActual);
    }
  };

  // =========================================================
  // ACTUALIZAR
  // =========================================================

  const actualizar = async () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione un distrito para actualizar."
      );
      return;
    }

    const codigoCorrecto =
      validarCodigoParaMover();

    const nombreCorrecto =
      validarNombreParaMover();

    const departamentoCorrecto =
      validarDepartamentoParaMover();

    if (
      !codigoCorrecto ||
      !nombreCorrecto ||
      !departamentoCorrecto
    ) {
      return;
    }

    const distritoActualizado = {
      codigo,
      nombre: nombre.trim(),
      departamento,
      estado
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/distritos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(
            distritoActualizado
          )
        }
      );

      const texto = await respuesta.text();

      let datos = distritoActualizado;

      try {
        datos = texto
          ? JSON.parse(texto)
          : distritoActualizado;
      } catch {
        datos = distritoActualizado;
      }

      if (!respuesta.ok) {
        throw new Error(
          datos?.mensaje ||
          datos?.error ||
          "No se pudo actualizar el distrito."
        );
      }

      setDistritos((prev) =>
        prev.map((distrito, index) =>
          index === indiceActual
            ? {
                codigo:
                  datos.codigo || codigo,
                nombre:
                  datos.nombre ||
                  nombre.trim(),
                departamento:
                  datos.departamento ||
                  departamento,
                estado:
                  datos.estado || estado
              }
            : distrito
        )
      );

      alert(
        "Distrito actualizado correctamente."
      );

      setCodigoOriginal(codigo);
      setModo("consulta");

    } catch (error) {
      console.error(error);

      alert(
        error.message ||
        "Ocurrió un error al actualizar el distrito."
      );
    }
  };

  // =========================================================
  // ACTIVAR / DESACTIVAR
  // =========================================================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione un distrito.");
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/distritos/${codigo}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            estado: nuevoEstado
          })
        }
      );

      if (!respuesta.ok) {
        throw new Error(
          "No se pudo cambiar el estado."
        );
      }

      setEstado(nuevoEstado);

      setDistritos((prev) =>
        prev.map((distrito, index) =>
          index === indiceActual
            ? {
                ...distrito,
                estado: nuevoEstado
              }
            : distrito
        )
      );

    } catch (error) {
      console.error(error);

      alert(
        error.message ||
        "Ocurrió un error al cambiar el estado."
      );
    }
  };

  // =========================================================
  // IMPRIMIR
  // =========================================================

  const imprimir = () => {
    window.print();
  };

  // =========================================================
  // SALIR
  // =========================================================

  const volver = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios sin guardar. ¿Desea salir?"
      );

      if (!confirmar) {
        return;
      }
    }

    onVolver();
  };

  // =========================================================
  // JSX
  // =========================================================

  return (
    <div className="distrito-container">

      {/* ================= HEADER ================= */}

      <div className="form-header">

        <div>
          <span>Datos de la Empresa</span>
          <strong>Librería Ciclo</strong>
        </div>

        <div>
          <span>Módulo</span>
          <strong>Localización</strong>
        </div>

        <div>
          <span>Fecha</span>
          <strong>{fecha}</strong>
        </div>

        <div>
          <span>Hora</span>
          <strong>{hora}</strong>
        </div>

      </div>

      {/* ================= FORMULARIO ================= */}

      <div className="distrito-formulario">

        <h2>Registro de Distritos</h2>

        <form
          onSubmit={(e) =>
            e.preventDefault()
          }
        >

          {/* CÓDIGO */}

          <div className="campo">

            <label htmlFor="codigo">
              Código
            </label>

            <input
              id="codigo"
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              onKeyDown={manejarTeclaCodigo}
              onMouseDown={manejarIntentoCodigo}
              disabled={!formularioActivo}
              maxLength={4}
              placeholder="Ej: 0001"
              className={
                errores.codigo
                  ? "campo-error"
                  : ""
              }
            />

            {errores.codigo && (
              <small className="mensaje-error">
                {errores.codigo}
              </small>
            )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label htmlFor="nombre">
              Nombre
            </label>

            <input
              id="nombre"
              ref={nombreRef}
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);

                if (
                  e.target.value.trim()
                ) {
                  setErrores((prev) => ({
                    ...prev,
                    nombre: ""
                  }));
                }
              }}
              onKeyDown={manejarTeclaNombre}
              onMouseDown={
                manejarIntentoNombre
              }
              disabled={!formularioActivo}
              placeholder="Ingrese el nombre"
              className={
                errores.nombre
                  ? "campo-error"
                  : ""
              }
            />

            {errores.nombre && (
              <small className="mensaje-error">
                {errores.nombre}
              </small>
            )}

          </div>

          {/* DEPARTAMENTO */}

          <div className="campo">

            <label htmlFor="departamento">
              Departamento
            </label>

            <select
              id="departamento"
              ref={departamentoRef}
              value={departamento}
              onChange={(e) => {
                setDepartamento(
                  e.target.value
                );

                if (e.target.value) {
                  setErrores((prev) => ({
                    ...prev,
                    departamento: ""
                  }));
                }
              }}
              onKeyDown={
                manejarTeclaDepartamento
              }
              onMouseDown={
                manejarIntentoDepartamento
              }
              disabled={!formularioActivo}
              className={
                errores.departamento
                  ? "campo-error"
                  : ""
              }
            >

              <option value="">
                Seleccione un departamento
              </option>

              {departamentos
                .filter(
                  (d) => d.estado === "Sí"
                )
                .map((d) => (
                  <option
                    key={d.codigo}
                    value={d.codigo}
                  >
                    {d.codigo} - {d.nombre}
                  </option>
                ))}

            </select>

            {errores.departamento && (
              <small className="mensaje-error">
                {errores.departamento}
              </small>
            )}

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label htmlFor="estado">
              Estado
            </label>

            <select
              id="estado"
              ref={estadoRef}
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              onMouseDown={
                manejarIntentoEstado
              }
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

      {/* ================= NAVEGACIÓN ================= */}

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

      {/* ================= OPERACIONES ================= */}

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
        >
          Guardar
        </button>

        <button onClick={editar}>
          Editar
        </button>

        <button onClick={deshacer}>
          Deshacer
        </button>

        <button
          onClick={activarDesactivar}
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

      {/* ================= LISTADO ================= */}

      <div className="distrito-listado">

        <h2>
          Distritos Registrados
        </h2>

        <p className="descripcion-listado">
          Seleccione un registro para consultar
          sus datos.
        </p>

        {distritos.length === 0 ? (

          <div className="lista-vacia">

            <p>
              No hay distritos registrados.
            </p>

            <small>
              Presione "Nuevo" para registrar
              el primer distrito.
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
                  <th>Departamento</th>
                  <th>Estado</th>
                </tr>

              </thead>

              <tbody>

                {distritos.map(
                  (distrito, index) => (

                    <tr
                      key={index}
                      className={
                        index === indiceActual
                          ? "fila-seleccionada"
                          : ""
                      }
                      onClick={() =>
                        cargarDistrito(index)
                      }
                    >

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {distrito.codigo}
                      </td>

                      <td>
                        {distrito.nombre}
                      </td>

                      <td>
                        {distrito.departamento}
                      </td>

                      <td>

                        <span
                          className={
                            distrito.estado === "Sí"
                              ? "estado-activo"
                              : "estado-inactivo"
                          }
                        >
                          {distrito.estado}
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default Distrito;