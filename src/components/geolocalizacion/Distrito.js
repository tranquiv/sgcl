import { useState, useRef } from "react";
import "./Distrito.css";

function Distrito({
  departamentos,
  distritos,
  setDistritos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [departamento, setDepartamento] =
    useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);

  // Código original para poder modificar el código
  const [codigoOriginal, setCodigoOriginal] =
    useState("");

  // CONSULTA / NUEVO / EDITAR
  const [modo, setModo] = useState("consulta");

  // Referencia al campo Código
  const codigoRef = useRef(null);

  // Referencia al campo Nombre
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

  // ==========================================
  // ESTADOS DEL FORMULARIO
  // ==========================================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ==========================================
  // VERIFICAR CÓDIGO REPETIDO
  // ==========================================

  const codigoExiste = distritos.some(
    (distrito, index) =>
      distrito.codigo.toString().toUpperCase() ===
        codigo.toString().toUpperCase() &&
      index !== indiceActual
  );

  // Código válido
  const codigoValido =
    codigo.length === 4 &&
    /^[A-Z0-9]{4}$/.test(codigo) &&
    !codigoExiste;

  // ==========================================
  // CONTROLAR CÓDIGO
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo = valor.slice(0, 4);

    setCodigo(nuevoCodigo);

    // Si cambia el código, limpiar campos dependientes
    if (nuevoCodigo.length !== 4) {
      setNombre("");
      setDepartamento("");
    }
  };

  // ==========================================
  // CONTROLAR TAB Y ENTER EN CÓDIGO
  // ==========================================

  const manejarTabCodigo = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    if (!formularioActivo) {
      return;
    }

    // Código incompleto
    if (codigo.length !== 4) {
      e.preventDefault();

      alert(
        "El código de distrito debe tener exactamente 4 caracteres."
      );

      codigoRef.current?.focus();

      return;
    }

    // Código con caracteres no permitidos
    if (!/^[A-Z0-9]{4}$/.test(codigo)) {
      e.preventDefault();

      alert(
        "El código de distrito debe contener solamente letras o números."
      );

      codigoRef.current?.focus();

      return;
    }

    // Código repetido
    if (codigoExiste) {
      e.preventDefault();

      alert(
        `El código de distrito "${codigo}" ya existe.`
      );

      codigoRef.current?.focus();

      return;
    }

    // Si presiona Enter con código válido,
    // pasar directamente al campo Nombre
    if (e.key === "Enter") {
      e.preventDefault();

      nombreRef.current?.focus();
    }

    // Si presiona Tab con código válido,
    // continúa normalmente al siguiente campo.
  };

  // ==========================================
  // CONTROLAR TAB Y ENTER EN NOMBRE
  // ==========================================

  const manejarTabNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") {
      return;
    }

    if (!formularioActivo) {
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      e.preventDefault();

      alert(
        "El campo Nombre de Distrito no puede quedar vacío."
      );

      nombreRef.current?.focus();

      return;
    }

    // Si presiona Enter con nombre válido,
    // se permite el comportamiento normal del formulario.
  };

  // ==========================================
  // NUEVO
  // ==========================================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setDepartamento("");
    setEstado("Sí");
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // GUARDAR
  // ==========================================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    // Solo guardar en modo nuevo
    if (modo !== "nuevo") {
      alert(
        "Presione Nuevo para registrar un nuevo distrito."
      );
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Distrito no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 4) {
      alert(
        "El código de distrito debe tener exactamente 4 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Formato
    if (!/^[A-Z0-9]{4}$/.test(codigo)) {
      alert(
        "El código de distrito debe contener solamente letras o números."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(
        `El código de distrito "${codigo}" ya existe.`
      );
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Distrito no puede quedar vacío."
      );
      nombreRef.current?.focus();
      return;
    }

    // Departamento
    if (
      !departamento ||
      departamento.trim() === ""
    ) {
      alert("Debe seleccionar un departamento.");
      return;
    }

    // Verificar que el departamento exista
    const departamentoExiste = departamentos.some(
      (dep) =>
        dep.codigo.toString().toUpperCase() ===
        departamento.toString().toUpperCase()
    );

    if (!departamentoExiste) {
      alert(
        "El departamento seleccionado no es válido."
      );
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/distritos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            departamento: departamento,
            estado: estado,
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
        alert(
          datos.mensaje ||
            datos.error ||
            "Error al guardar el distrito."
        );
        return;
      }

      const distritoGuardado =
        datos.distrito || {
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          departamento: departamento,
          estado: estado,
        };

      setDistritos([
        ...distritos,
        distritoGuardado,
      ]);

      alert(
        datos.mensaje ||
          "Distrito guardado correctamente."
      );

      // Volver a modo consulta
      setModo("consulta");
      setIndiceActual(-1);
      setCodigo("");
      setNombre("");
      setDepartamento("");
      setEstado("Sí");
      setCodigoOriginal("");

    } catch (error) {
      console.error(
        "Error al guardar distrito:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
  };

  // ==========================================
  // CARGAR DISTRITO
  // ==========================================

  const cargarDistrito = (indice) => {
    const distrito = distritos[indice];

    setCodigo(
      String(distrito.codigo).toUpperCase()
    );

    setNombre(distrito.nombre);
    setDepartamento(distrito.departamento);
    setEstado(distrito.estado || "Sí");

    // Guardamos el código original
    setCodigoOriginal(distrito.codigo);

    setIndiceActual(indice);

    // Siempre queda en consulta
    setModo("consulta");
  };

  // ==========================================
  // PRIMERO
  // ==========================================

  const primero = () => {
    if (distritos.length > 0) {
      cargarDistrito(0);
    }
  };

  // ==========================================
  // ANTERIOR
  // ==========================================

  const anterior = () => {
    if (indiceActual > 0) {
      cargarDistrito(indiceActual - 1);
    }
  };

  // ==========================================
  // SIGUIENTE
  // ==========================================

  const siguiente = () => {
    if (indiceActual < distritos.length - 1) {
      cargarDistrito(indiceActual + 1);
    }
  };

  // ==========================================
  // ÚLTIMO
  // ==========================================

  const ultimo = () => {
    if (distritos.length > 0) {
      cargarDistrito(distritos.length - 1);
    }
  };

  // ==========================================
  // EDITAR
  // ==========================================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un distrito para editar.");
      return;
    }

    // Guardar nuevamente el código original
    setCodigoOriginal(
      distritos[indiceActual].codigo
    );

    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // ACTUALIZAR DISTRITO
  // ==========================================

  const actualizar = async () => {
    if (modo !== "editar") {
      return;
    }

    // Código vacío
    if (!codigo || codigo.trim() === "") {
      alert(
        "El campo Código de Distrito no puede quedar vacío."
      );
      codigoRef.current?.focus();
      return;
    }

    // Longitud
    if (codigo.length !== 4) {
      alert(
        "El código de distrito debe tener exactamente 4 caracteres."
      );
      codigoRef.current?.focus();
      return;
    }

    // Formato
    if (!/^[A-Z0-9]{4}$/.test(codigo)) {
      alert(
        "El código de distrito debe contener solamente letras o números."
      );
      codigoRef.current?.focus();
      return;
    }

    // Código repetido
    if (codigoExiste) {
      alert(
        `El código de distrito "${codigo}" ya existe.`
      );
      codigoRef.current?.focus();
      return;
    }

    // Nombre vacío
    if (!nombre || nombre.trim() === "") {
      alert(
        "El campo Nombre de Distrito no puede quedar vacío."
      );
      nombreRef.current?.focus();
      return;
    }

    // Departamento
    if (
      !departamento ||
      departamento.trim() === ""
    ) {
      alert("Debe seleccionar un departamento.");
      return;
    }

    // Verificar que el departamento exista
    const departamentoExiste = departamentos.some(
      (dep) =>
        dep.codigo.toString().toUpperCase() ===
        departamento.toString().toUpperCase()
    );

    if (!departamentoExiste) {
      alert(
        "El departamento seleccionado no es válido."
      );
      return;
    }

    // Estado
    if (!estado || estado.trim() === "") {
      alert("Debe seleccionar un estado.");
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/distritos/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            departamento: departamento,
            estado: estado,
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
        alert(
          datos.mensaje ||
            datos.error ||
            "Error al modificar el distrito."
        );
        return;
      }

      const distritoActualizado =
        datos.distrito || {
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          departamento: departamento,
          estado: estado,
        };

      const distritosActualizados = [
        ...distritos,
      ];

      distritosActualizados[indiceActual] =
        distritoActualizado;

      setDistritos(distritosActualizados);

      // Actualizar todos los campos
      setCodigo(
        distritoActualizado.codigo
      );

      setNombre(
        distritoActualizado.nombre
      );

      setDepartamento(
        distritoActualizado.departamento
      );

      setEstado(
        distritoActualizado.estado || estado
      );

      // Actualizar el código original
      setCodigoOriginal(
        distritoActualizado.codigo
      );

      alert(
        datos.mensaje ||
          "Distrito modificado correctamente."
      );

      setModo("consulta");

    } catch (error) {
      console.error(
        "Error al modificar distrito:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
  };

  // ==========================================
  // DESHACER
  // ==========================================

  const deshacer = () => {
    // Si estamos editando
    if (
      modo === "editar" &&
      indiceActual !== -1
    ) {
      cargarDistrito(indiceActual);
      return;
    }

    // Si estamos creando
    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setDepartamento("");
      setEstado("Sí");
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
  };

  // ==========================================
  // ACTIVAR / DESACTIVAR
  // ==========================================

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
        alert(
          datos.mensaje ||
            datos.error ||
            "Error al cambiar el estado."
        );
        return;
      }

      const estadoActualizado =
        datos.estado || nuevoEstado;

      const distritosActualizados = [
        ...distritos,
      ];

      distritosActualizados[indiceActual] = {
        ...distritosActualizados[indiceActual],
        estado: estadoActualizado,
      };

      setDistritos(
        distritosActualizados
      );

      setEstado(estadoActualizado);

      alert(
        estadoActualizado === "Sí"
          ? "Distrito activado correctamente."
          : "Distrito desactivado correctamente."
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

  // ==========================================
  // IMPRIMIR
  // ==========================================

  const imprimir = () => {
    window.print();
  };

  // ==========================================
  // VOLVER
  // ==========================================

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

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="distrito-container">

      {/* ======================================
          ENCABEZADO
      ====================================== */}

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
            Geolocalización - Distritos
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

      {/* ======================================
          FORMULARIO
      ====================================== */}

      <div className="distrito-formulario">

        <h2>Registro de Distritos</h2>

        <form onSubmit={guardar}>

          {/* CÓDIGO */}

          <div className="campo">

            <label htmlFor="codigoDistrito">
              Código de Distrito
            </label>

            <input
              ref={codigoRef}
              id="codigoDistrito"
              type="text"
              inputMode="text"
              value={codigo}
              onChange={manejarCodigo}
              onKeyDown={manejarTabCodigo}
              placeholder="Ej: A1B2"
              maxLength={4}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              codigo.length > 0 &&
              codigo.length < 4 && (
                <small className="mensaje">
                  El código debe tener 4 caracteres.
                </small>
              )}

            {formularioActivo &&
              codigoExiste &&
              codigo.length === 4 && (
                <small className="error">
                  ⚠ El código "{codigo}" ya existe.
                </small>
              )}

            {formularioActivo &&
              codigoValido && (
                <small className="mensaje">
                  ✓ Código disponible.
                </small>
              )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label htmlFor="nombreDistrito">
              Nombre de Distrito
            </label>

            <input
              ref={nombreRef}
              id="nombreDistrito"
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              onKeyDown={manejarTabNombre}
              placeholder={
                codigoValido
                  ? "Ej: Villarrica"
                  : "Primero valide el código"
              }
              maxLength={100}
              disabled={
                !formularioActivo ||
                !codigoValido
              }
            />

            {!formularioActivo && (
              <small className="mensaje">
                Presione "Nuevo" o "Editar" para modificar los datos.
              </small>
            )}

            {formularioActivo &&
              !codigoValido && (
                <small className="mensaje">
                  Complete un código válido de 4 caracteres para habilitar este campo.
                </small>
              )}

            {formularioActivo &&
              codigoValido &&
              nombre.length > 0 &&
              nombre.trim() === "" && (
                <small className="error">
                  ⚠ El campo Nombre de Distrito no puede estar vacío.
                </small>
              )}

            {formularioActivo &&
              codigoValido && (
                <small className="contador">
                  {nombre.length}/100 caracteres
                </small>
              )}

          </div>

          {/* DEPARTAMENTO */}

          <div className="campo">

            <label htmlFor="departamentoDistrito">
              Departamento
            </label>

            <select
              id="departamentoDistrito"
              value={departamento}
              onChange={(e) =>
                setDepartamento(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre ||
                nombre.trim() === ""
              }
            >

              <option value="">
                Seleccione un departamento
              </option>

              {departamentos.map((dep) => (
                <option
                  key={dep.codigo}
                  value={dep.codigo}
                >
                  {dep.codigo} - {dep.nombre}
                </option>
              ))}

            </select>

            {formularioActivo &&
              codigoValido &&
              nombre.trim() !== "" &&
              departamento === "" && (
                <small className="mensaje">
                  Seleccione un departamento.
                </small>
              )}

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label htmlFor="estadoDistrito">
              Estado
            </label>

            <select
              id="estadoDistrito"
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                !nombre ||
                nombre.trim() === "" ||
                !departamento
              }
            >

              <option value="Sí">Sí</option>
              <option value="No">No</option>

            </select>

          </div>

        </form>

      </div>

      {/* ======================================
          NAVEGACIÓN DE REGISTROS
      ====================================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={distritos.length === 0}
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            distritos.length === 0 ||
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            distritos.length === 0 ||
            indiceActual === -1 ||
            indiceActual >= distritos.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={distritos.length === 0}
        >
          Último ⏭
        </button>

      </div>

      {/* ======================================
          OPERACIONES
      ====================================== */}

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
          disabled={
            modo !== "nuevo" &&
            modo !== "editar"
          }
        >
          Guardar
        </button>

        <button
          onClick={editar}
          disabled={
            indiceActual === -1 ||
            modo === "nuevo" ||
            modo === "editar"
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
          disabled={indiceActual === -1}
        >
          {estado === "Sí"
            ? "Desactivar"
            : "Activar"}
        </button>

      </div>

      {/* ======================================
          LISTADO
      ====================================== */}

      <div className="distrito-listado">

        <div className="listado-header">

          <div>
            <h2>Distritos Registrados</h2>

            <p>
              Seleccione un registro para consultar sus datos.
            </p>
          </div>

          <button
            className="btn-imprimir"
            onClick={imprimir}
            disabled={distritos.length === 0}
          >
            🖨 Imprimir listado
          </button>

        </div>

        {distritos.length === 0 ? (

          <div className="lista-vacia">

            <p>
              No hay distritos registrados.
            </p>

            <small>
              Presione "Nuevo" para registrar el primer distrito.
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
                  (distrito, index) => {

                    const departamentoEncontrado =
                      departamentos.find(
                        (dep) =>
                          dep.codigo.toString().toUpperCase() ===
                          distrito.departamento.toString().toUpperCase()
                      );

                    return (
                      <tr
                        key={distrito.codigo}
                        onClick={() =>
                          cargarDistrito(index)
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
                          {distrito.codigo}
                        </td>

                        <td>
                          {distrito.nombre}
                        </td>

                        <td>
                          {departamentoEncontrado
                            ? `${departamentoEncontrado.codigo} - ${departamentoEncontrado.nombre}`
                            : distrito.departamento}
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
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* ======================================
          VOLVER
      ====================================== */}

      <div className="boton-volver">

        <button
          className="btn-volver"
          onClick={volver}
        >
          ← Volver
        </button>

      </div>

    </div>
  );
}

export default Distrito;