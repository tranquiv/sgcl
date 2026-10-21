import { useState, useRef } from "react";
import "./Area.css";

function Area({
  empresas,
  areas,
  setAreas,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // ==============================
  // REFERENCIAS
  // ==============================

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const empresaRef = useRef(null);
  const estadoRef = useRef(null);

  const campoActivoRef = useRef(null);

  // ==============================
  // FECHA Y HORA
  // ==============================

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // ==============================
  // FORMULARIO ACTIVO
  // ==============================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ==============================
  // REGISTRAR CAMPO ACTIVO
  // ==============================

  const registrarCampo = (campo) => {
    campoActivoRef.current = campo;
  };

  // ==============================
  // MANTENER FOCO
  // ==============================

  const mantenerFoco = (ref) => {
    setTimeout(() => {
      ref.current?.focus();
    }, 0);
  };

  // ==============================
  // CÓDIGO REPETIDO
  // ==============================

  const codigoExiste = areas.some(
    (area, index) =>
      String(area.codigo).toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  // ==============================
  // CÓDIGO VÁLIDO
  // ==============================

  const codigoValido =
    codigo.length === 4 &&
    /^[A-Z0-9]{4}$/.test(codigo) &&
    !codigoExiste;

  // ==============================
  // MANEJAR CÓDIGO
  // ==============================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo = valor.slice(0, 4);

    setCodigo(nuevoCodigo);

    setErrores((erroresAnteriores) => {
      const nuevosErrores = {
        ...erroresAnteriores,
      };

      delete nuevosErrores.codigo;

      if (nuevoCodigo.length !== 4) {
        delete nuevosErrores.nombre;
        delete nuevosErrores.empresa;
        delete nuevosErrores.estado;
      }

      return nuevosErrores;
    });

    if (nuevoCodigo.length !== 4) {
      setNombre("");
      setEmpresa("");
      setEstado("Sí");
    }
  };

  // ==============================
  // VALIDAR CÓDIGO
  // ==============================

  const validarCodigo = () => {
    if (!formularioActivo) {
      return true;
    }

    let mensajeError = "";

    if (codigo.trim() === "") {
      mensajeError =
        "El código de área es obligatorio.";
    } else if (codigo.length !== 4) {
      mensajeError =
        "El código de área debe tener exactamente 4 caracteres.";
    } else if (!/^[A-Z0-9]{4}$/.test(codigo)) {
      mensajeError =
        "El código de área debe contener solamente letras o números.";
    } else if (codigoExiste) {
      mensajeError =
        `El código de área "${codigo}" ya existe.`;
    }

    if (mensajeError) {
      setErrores((erroresAnteriores) => ({
        ...erroresAnteriores,
        codigo: mensajeError,
      }));

      return false;
    }

    setErrores((erroresAnteriores) => {
      const nuevosErrores = {
        ...erroresAnteriores,
      };

      delete nuevosErrores.codigo;

      return nuevosErrores;
    });

    return true;
  };

  // ==============================
  // VALIDAR NOMBRE
  // ==============================

  const validarNombre = () => {
    if (!formularioActivo) {
      return true;
    }

    if (!nombre || nombre.trim() === "") {
      setErrores((erroresAnteriores) => ({
        ...erroresAnteriores,
        nombre:
          "El campo Nombre del Área no puede quedar vacío.",
      }));

      return false;
    }

    setErrores((erroresAnteriores) => {
      const nuevosErrores = {
        ...erroresAnteriores,
      };

      delete nuevosErrores.nombre;

      return nuevosErrores;
    });

    return true;
  };

  // ==============================
  // VALIDAR EMPRESA
  // ==============================

  const validarEmpresa = () => {
    if (!formularioActivo) {
      return true;
    }

    if (!empresa || empresa.trim() === "") {
      setErrores((erroresAnteriores) => ({
        ...erroresAnteriores,
        empresa:
          "Debe seleccionar una empresa.",
      }));

      return false;
    }

    const existe = empresas.some(
      (emp) => emp.codigo === empresa
    );

    if (!existe) {
      setErrores((erroresAnteriores) => ({
        ...erroresAnteriores,
        empresa:
          "La empresa seleccionada no existe.",
      }));

      return false;
    }

    setErrores((erroresAnteriores) => {
      const nuevosErrores = {
        ...erroresAnteriores,
      };

      delete nuevosErrores.empresa;

      return nuevosErrores;
    });

    return true;
  };

  // ==============================
  // VALIDAR ESTADO
  // ==============================

  const validarEstado = () => {
    if (!formularioActivo) {
      return true;
    }

    if (
      estado !== "Sí" &&
      estado !== "No"
    ) {
      setErrores((erroresAnteriores) => ({
        ...erroresAnteriores,
        estado:
          "Seleccione un estado válido.",
      }));

      return false;
    }

    setErrores((erroresAnteriores) => {
      const nuevosErrores = {
        ...erroresAnteriores,
      };

      delete nuevosErrores.estado;

      return nuevosErrores;
    });

    return true;
  };

  // ==============================
  // BLOQUEAR FOCO
  // ==============================

  const bloquearFoco = (e, ref) => {
    e.preventDefault();
    e.stopPropagation();

    mantenerFoco(ref);
  };

  // ==============================
  // VALIDAR CAMPO ACTIVO
  // ANTES DE CAMBIAR DE CAMPO
  // ==============================

  const validarCampoActivoAntesDeSalir = (
    e,
    campoDestino
  ) => {
    if (!formularioActivo) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    const campoActual =
      campoActivoRef.current;

    if (!campoActual) {
      return true;
    }

    // Si hace clic sobre el mismo campo,
    // permitimos el comportamiento normal.
    if (campoActual === campoDestino) {
      return true;
    }

    // ==========================
    // CÓDIGO
    // ==========================

    if (campoActual === "codigo") {
      if (!validarCodigo()) {
        bloquearFoco(e, codigoRef);
        return false;
      }
    }

    // ==========================
    // NOMBRE
    // ==========================

    if (campoActual === "nombre") {
      if (!validarNombre()) {
        bloquearFoco(e, nombreRef);
        return false;
      }
    }

    // ==========================
    // EMPRESA
    // ==========================

    if (campoActual === "empresa") {
      if (!validarEmpresa()) {
        bloquearFoco(e, empresaRef);
        return false;
      }
    }

    // ==========================
    // ESTADO
    // ==========================

    if (campoActual === "estado") {
      if (!validarEstado()) {
        bloquearFoco(e, estadoRef);
        return false;
      }
    }

    return true;
  };

  // ==============================
  // INTENTO DE ACCESO A CAMPO
  // ==============================

  const manejarAccesoCampo = (
    e,
    campoDestino,
    habilitado,
    refDestino
  ) => {
    if (!formularioActivo) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // Primero validamos el campo actual.
    const puedeSalir =
      validarCampoActivoAntesDeSalir(
        e,
        campoDestino
      );

    if (!puedeSalir) {
      return;
    }

    // Si el campo destino todavía está
    // bloqueado por una validación anterior,
    // no permitimos que tome el foco.
    if (!habilitado) {
      e.preventDefault();
      e.stopPropagation();

      // Conservamos el foco en el campo actual.
      const campoActual =
        campoActivoRef.current;

      if (campoActual === "codigo") {
        mantenerFoco(codigoRef);
      } else if (campoActual === "nombre") {
        mantenerFoco(nombreRef);
      } else if (campoActual === "empresa") {
        mantenerFoco(empresaRef);
      } else if (campoActual === "estado") {
        mantenerFoco(estadoRef);
      }

      return;
    }

    // Si todo está correcto, el campo
    // destino puede recibir el foco.
    setTimeout(() => {
      refDestino.current?.focus();
    }, 0);
  };

  // ==============================
  // TECLADO
  // TAB / ENTER
  // ==============================

  const manejarTecla = (
    e,
    validarActual,
    siguienteRef,
    actualRef
  ) => {
    if (
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      return;
    }

    if (!formularioActivo) {
      return;
    }

    if (!validarActual()) {
      e.preventDefault();
      mantenerFoco(actualRef);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();

      if (siguienteRef?.current) {
        setTimeout(() => {
          siguienteRef.current.focus();
        }, 0);
      }
    }
  };

  // ==============================
  // NUEVO
  // ==============================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setEmpresa("");
    setEstado("Sí");

    setIndiceActual(-1);
    setCodigoOriginal("");
    setErrores({});
    setModo("nuevo");

    campoActivoRef.current = "codigo";

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==============================
  // GUARDAR
  // ==============================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "nuevo") {
      return;
    }

    if (!validarCodigo()) {
      mantenerFoco(codigoRef);
      return;
    }

    if (!validarNombre()) {
      mantenerFoco(nombreRef);
      return;
    }

    if (!validarEmpresa()) {
      mantenerFoco(empresaRef);
      return;
    }

    if (!validarEstado()) {
      mantenerFoco(estadoRef);
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/areas",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            empresa,
            estado,
          }),
        }
      );

      const texto =
        await respuesta.text();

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
            "Error al registrar el área."
        );
        return;
      }

      const nuevaArea = {
        codigo:
          datos.area?.codigo ||
          datos.codigo ||
          codigo.trim(),

        nombre:
          datos.area?.nombre ||
          datos.nombre ||
          nombre.trim(),

        empresa:
          datos.area?.empresa ||
          datos.empresa ||
          empresa,

        estado:
          datos.area?.estado ||
          datos.estado ||
          estado,
      };

      setAreas([
        ...areas,
        nuevaArea,
      ]);

      alert(
        "Área registrada correctamente."
      );

      setCodigo("");
      setNombre("");
      setEmpresa("");
      setEstado("Sí");

      setErrores({});
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");

      campoActivoRef.current = null;

    } catch (error) {
      console.error(
        "Error al guardar área:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
  };

  // ==============================
  // CARGAR ÁREA
  // ==============================

  const cargarArea = (indice) => {
    const area = areas[indice];

    setCodigo(
      String(area.codigo).toUpperCase()
    );

    setNombre(area.nombre || "");
    setEmpresa(area.empresa || "");
    setEstado(area.estado || "Sí");

    setCodigoOriginal(
      String(area.codigo)
    );

    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");

    campoActivoRef.current = null;
  };

  // ==============================
  // NAVEGACIÓN
  // ==============================

  const primero = () => {
    if (areas.length > 0) {
      cargarArea(0);
    }
  };

  const anterior = () => {
    if (indiceActual > 0) {
      cargarArea(indiceActual - 1);
    }
  };

  const siguiente = () => {
    if (
      indiceActual >= 0 &&
      indiceActual < areas.length - 1
    ) {
      cargarArea(indiceActual + 1);
    }
  };

  const ultimo = () => {
    if (areas.length > 0) {
      cargarArea(areas.length - 1);
    }
  };

  // ==============================
  // EDITAR
  // ==============================

  const editar = () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione un área para editar."
      );
      return;
    }

    setCodigoOriginal(
      areas[indiceActual].codigo
    );

    setErrores({});
    setModo("editar");

    campoActivoRef.current = "codigo";

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==============================
  // ACTUALIZAR
  // ==============================

  const actualizar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "editar") {
      return;
    }

    if (indiceActual === -1) {
      alert(
        "Seleccione un área para editar."
      );
      return;
    }

    if (!validarCodigo()) {
      mantenerFoco(codigoRef);
      return;
    }

    if (!validarNombre()) {
      mantenerFoco(nombreRef);
      return;
    }

    if (!validarEmpresa()) {
      mantenerFoco(empresaRef);
      return;
    }

    if (!validarEstado()) {
      mantenerFoco(estadoRef);
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/areas/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            empresa,
          }),
        }
      );

      const texto =
        await respuesta.text();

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
            "Error al modificar el área."
        );
        return;
      }

      const areaActualizada = {
        codigo:
          datos.area?.codigo ||
          datos.codigo ||
          codigo.trim(),

        nombre:
          datos.area?.nombre ||
          datos.nombre ||
          nombre.trim(),

        empresa:
          datos.area?.empresa ||
          datos.empresa ||
          empresa,

        estado:
          datos.area?.estado ||
          datos.estado ||
          estado,
      };

      const areasActualizadas =
        [...areas];

      areasActualizadas[indiceActual] =
        areaActualizada;

      setAreas(
        areasActualizadas
      );

      setCodigo(
        areaActualizada.codigo
      );

      setNombre(
        areaActualizada.nombre
      );

      setEmpresa(
        areaActualizada.empresa
      );

      setEstado(
        areaActualizada.estado
      );

      setCodigoOriginal(
        areaActualizada.codigo
      );

      setErrores({});
      setModo("consulta");

      campoActivoRef.current = null;

      alert(
        "Datos del área actualizados correctamente."
      );

    } catch (error) {
      console.error(
        "Error al modificar área:",
        error
      );

      alert(
        "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose."
      );
    }
  };

  // ==============================
  // DESHACER
  // ==============================

  const deshacer = () => {
    if (modo === "editar") {
      if (indiceActual !== -1) {
        cargarArea(indiceActual);
      }

      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setEmpresa("");
      setEstado("Sí");

      setErrores({});

      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");

      campoActivoRef.current = null;

      return;
    }

    alert(
      "No hay cambios para deshacer."
    );
  };

  // ==============================
  // ACTIVAR / DESACTIVAR
  // ==============================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione un área para activar o desactivar."
      );
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/areas/${codigo}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            estado: nuevoEstado,
          }),
        }
      );

      const texto =
        await respuesta.text();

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
            "Error al cambiar el estado del área."
        );
        return;
      }

      const estadoFinal =
        datos.estado || nuevoEstado;

      const areasActualizadas =
        [...areas];

      areasActualizadas[indiceActual] = {
        ...areasActualizadas[indiceActual],
        estado: estadoFinal,
      };

      setAreas(
        areasActualizadas
      );

      setEstado(estadoFinal);

      alert(
        estadoFinal === "Sí"
          ? "Área activada correctamente."
          : "Área desactivada correctamente."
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

  // ==============================
  // IMPRIMIR
  // ==============================

  const imprimir = () => {
    window.print();
  };

  // ==============================
  // SALIR
  // ==============================

  const salir = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar =
        window.confirm(
          "Hay cambios en el formulario. ¿Desea salir sin guardar?"
        );

      if (!confirmar) {
        return;
      }
    }

    if (onVolver) {
      onVolver();
    }
  };

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="area-container">

      <div className="form-header">

        <div>
          <strong>
            DATOS DE LA EMPRESA
          </strong>

          <p>
            SGCL - Sistema de Gestión Ciclo Librería
          </p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>Áreas</p>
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

      <div className="area-formulario">

        <h2>
          Gestión de Áreas
        </h2>

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          <div className="campos-grid">

            {/* ==============================
                CÓDIGO
            ============================== */}

            <div
              className="campo"
              onMouseDownCapture={(e) =>
                validarCampoActivoAntesDeSalir(
                  e,
                  "codigo"
                )
              }
            >

              <label htmlFor="codigo-area">
                Código de Área
              </label>

              <input
                id="codigo-area"
                ref={codigoRef}
                type="text"
                inputMode="text"
                value={codigo}
                onChange={manejarCodigo}
                onFocus={() =>
                  registrarCampo("codigo")
                }
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    validarCodigo,
                    nombreRef,
                    codigoRef
                  )
                }
                placeholder="Ej: AR01"
                maxLength={4}
                disabled={!formularioActivo}
                className={
                  errores.codigo
                    ? "campo-error"
                    : ""
                }
              />

              {formularioActivo &&
                codigo.length === 0 && (
                  <small className="mensaje">
                    El código debe tener 4 caracteres.
                  </small>
                )}

              {formularioActivo &&
                codigo.length > 0 &&
                codigo.length < 4 &&
                !errores.codigo && (
                  <small className="mensaje">
                    El código debe tener 4 caracteres.
                  </small>
                )}

              {errores.codigo && (
                <small className="mensaje-error">
                  ⚠ {errores.codigo}
                </small>
              )}

              {formularioActivo &&
                codigoValido && (
                  <small className="mensaje">
                    ✓ Código disponible.
                  </small>
                )}

            </div>

            {/* ==============================
                NOMBRE
            ============================== */}

            <div
              className="campo"
              onMouseDownCapture={(e) =>
                manejarAccesoCampo(
                  e,
                  "nombre",
                  codigoValido,
                  nombreRef
                )
              }
            >

              <label htmlFor="nombre-area">
                Nombre del Área
              </label>

              <input
                id="nombre-area"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(
                    e.target.value.slice(
                      0,
                      100
                    )
                  );

                  setErrores(
                    (erroresAnteriores) => {
                      const nuevosErrores = {
                        ...erroresAnteriores,
                      };

                      delete nuevosErrores.nombre;

                      return nuevosErrores;
                    }
                  );
                }}
                onFocus={() =>
                  registrarCampo("nombre")
                }
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    validarNombre,
                    empresaRef,
                    nombreRef
                  )
                }
                placeholder={
                  codigoValido
                    ? "Ej: Administración"
                    : "Primero valide el código"
                }
                maxLength={100}
                readOnly={
                  !formularioActivo ||
                  !codigoValido
                }
                tabIndex={
                  !formularioActivo ||
                  !codigoValido
                    ? -1
                    : 0
                }
                className={
                  errores.nombre
                    ? "campo-error"
                    : ""
                }
              />

              {formularioActivo &&
                !codigoValido && (
                  <small className="mensaje">
                    Complete un código válido de 4 caracteres para habilitar este campo.
                  </small>
                )}

              {errores.nombre && (
                <small className="mensaje-error">
                  ⚠ {errores.nombre}
                </small>
              )}

              {formularioActivo &&
                codigoValido && (
                  <small className="contador">
                    {nombre.length}/100 caracteres
                  </small>
                )}

            </div>

            {/* ==============================
                EMPRESA
            ============================== */}

            <div
              className="campo"
              onMouseDownCapture={(e) =>
                manejarAccesoCampo(
                  e,
                  "empresa",
                  codigoValido &&
                    nombre.trim() !== "",
                  empresaRef
                )
              }
            >

              <label htmlFor="empresa-area">
                Empresa
              </label>

              <select
                id="empresa-area"
                ref={empresaRef}
                value={empresa}
                onChange={(e) => {
                  setEmpresa(
                    e.target.value
                  );

                  setErrores(
                    (erroresAnteriores) => {
                      const nuevosErrores = {
                        ...erroresAnteriores,
                      };

                      delete nuevosErrores.empresa;

                      return nuevosErrores;
                    }
                  );
                }}
                onFocus={() =>
                  registrarCampo("empresa")
                }
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    validarEmpresa,
                    estadoRef,
                    empresaRef
                  )
                }
                aria-disabled={
                  !formularioActivo ||
                  !codigoValido ||
                  nombre.trim() === ""
                }
                tabIndex={
                  !formularioActivo ||
                  !codigoValido ||
                  nombre.trim() === ""
                    ? -1
                    : 0
                }
                className={
                  errores.empresa
                    ? "campo-error"
                    : ""
                }
              >

                <option value="">
                  Seleccione una empresa
                </option>

                {empresas.map((emp) => (
                  <option
                    key={emp.codigo}
                    value={emp.codigo}
                  >
                    {emp.codigo} - {emp.nombre}
                  </option>
                ))}

              </select>

              {formularioActivo &&
                (!codigoValido ||
                  nombre.trim() === "") && (
                  <small className="mensaje">
                    Complete primero el código y nombre del área.
                  </small>
                )}

              {errores.empresa && (
                <small className="mensaje-error">
                  ⚠ {errores.empresa}
                </small>
              )}

            </div>

            {/* ==============================
                ESTADO
            ============================== */}

            <div
              className="campo"
              onMouseDownCapture={(e) =>
                manejarAccesoCampo(
                  e,
                  "estado",
                  codigoValido &&
                    nombre.trim() !== "" &&
                    empresa !== "",
                  estadoRef
                )
              }
            >

              <label htmlFor="estado-area">
                Estado
              </label>

              <select
                id="estado-area"
                ref={estadoRef}
                value={estado}
                onChange={(e) => {
                  setEstado(
                    e.target.value
                  );

                  setErrores(
                    (erroresAnteriores) => {
                      const nuevosErrores = {
                        ...erroresAnteriores,
                      };

                      delete nuevosErrores.estado;

                      return nuevosErrores;
                    }
                  );
                }}
                onFocus={() =>
                  registrarCampo("estado")
                }
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    validarEstado,
                    null,
                    estadoRef
                  )
                }
                aria-disabled={
                  !formularioActivo ||
                  !codigoValido ||
                  nombre.trim() === "" ||
                  empresa === ""
                }
                tabIndex={
                  !formularioActivo ||
                  !codigoValido ||
                  nombre.trim() === "" ||
                  empresa === ""
                    ? -1
                    : 0
                }
                className={
                  errores.estado
                    ? "campo-error"
                    : ""
                }
              >

                <option value="Sí">
                  Sí
                </option>

                <option value="No">
                  No
                </option>

              </select>

              {formularioActivo &&
                (!codigoValido ||
                  nombre.trim() === "" ||
                  empresa === "") && (
                  <small className="mensaje">
                    Complete primero los datos anteriores.
                  </small>
                )}

              {errores.estado && (
                <small className="mensaje-error">
                  ⚠ {errores.estado}
                </small>
              )}

            </div>

          </div>

        </form>

      </div>

      {/* ==============================
          NAVEGACIÓN
      ============================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={
            areas.length === 0 ||
            indiceActual === 0
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            areas.length === 0 ||
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            areas.length === 0 ||
            indiceActual === -1 ||
            indiceActual >=
              areas.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            areas.length === 0 ||
            indiceActual ===
              areas.length - 1
          }
        >
          Último ⏭
        </button>

      </div>

      {/* ==============================
          OPERACIONES
      ============================== */}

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
          disabled={
            indiceActual === -1 ||
            modo === "nuevo" ||
            modo === "editar"
          }
        >
          {estado === "Sí"
            ? "Desactivar"
            : "Activar"}
        </button>

        <button onClick={imprimir}>
          Imprimir
        </button>

        <button onClick={salir}>
          Salir
        </button>

      </div>

      {/* ==============================
          LISTADO
      ============================== */}

      <div className="area-listado">

        <div className="listado-header">

          <div>
            <h2>
              Áreas Registradas
            </h2>

            <p>
              Seleccione un registro para consultar sus datos.
            </p>
          </div>

        </div>

        {areas.length === 0 ? (

          <p>
            No hay áreas registradas.
          </p>

        ) : (

          <table>

            <thead>
              <tr>
                <th>#</th>
                <th>Código</th>
                <th>Área</th>
                <th>Empresa</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>

              {areas.map(
                (area, index) => {

                  const empresaEncontrada =
                    empresas.find(
                      (emp) =>
                        emp.codigo ===
                        area.empresa
                    );

                  return (
                    <tr
                      key={area.codigo}
                      onClick={() =>
                        cargarArea(index)
                      }
                      className={
                        indiceActual ===
                        index
                          ? "fila-seleccionada"
                          : ""
                      }
                    >

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {area.codigo}
                      </td>

                      <td>
                        {area.nombre}
                      </td>

                      <td>
                        {empresaEncontrada
                          ? `${empresaEncontrada.codigo} - ${empresaEncontrada.nombre}`
                          : area.empresa}
                      </td>

                      <td>
                        <span
                          className={
                            area.estado ===
                            "Sí"
                              ? "estado-activo"
                              : "estado-inactivo"
                          }
                        >
                          {area.estado ||
                            "Sí"}
                        </span>
                      </td>

                    </tr>
                  );
                }
              )}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
}

export default Area;