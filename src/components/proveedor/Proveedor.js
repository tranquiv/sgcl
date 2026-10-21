
import { useState, useRef } from "react";
import "./Proveedor.css";

function Proveedor({
  proveedores,
  setProveedores,
  distritos,
  onVolver,
}) {

  // =========================
  // ESTADOS
  // =========================

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [ruc, setRuc] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [distrito, setDistrito] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");

  // =========================
  // REFERENCIAS
  // =========================

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const rucRef = useRef(null);
  const telefonoRef = useRef(null);
  const direccionRef = useRef(null);
  const correoRef = useRef(null);
  const distritoRef = useRef(null);
  const estadoRef = useRef(null);

  const campoActivoRef = useRef(null);

  // =========================
  // FECHA Y HORA
  // =========================

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // =========================
  // FORMULARIO ACTIVO
  // =========================

  const formularioActivo =
    modo === "nuevo" ||
    modo === "editar";

  // =========================
  // VALIDACIONES DE EXISTENCIA
  // =========================

  const codigoExiste = proveedores.some(
    (proveedor, index) =>
      proveedor.codigo?.toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  const distritoExiste = distritos.some(
    (item) =>
      item.codigo === distrito
  );

  // =========================
  // VALIDACIONES DE CAMPOS
  // =========================

  const codigoValido =
    codigo.length === 10 &&
    /^[A-Z0-9]{10}$/.test(codigo) &&
    !codigoExiste;

  const nombreValido =
    nombre.trim() !== "";

  const rucValido =
    ruc.trim() !== "";

  const telefonoValido =
    telefono.trim() !== "";

  const direccionValida =
    direccion.trim() !== "";

  const correoValido =
    correo.trim() !== "";

  const distritoValido =
    distrito !== "" &&
    distritoExiste;

  const estadoValido =
    estado === "Sí" ||
    estado === "No";

  // =========================
  // OBTENER REF DEL CAMPO
  // =========================

  const obtenerRefCampo = (campo) => {

    const referencias = {
      codigo: codigoRef,
      nombre: nombreRef,
      ruc: rucRef,
      telefono: telefonoRef,
      direccion: direccionRef,
      correo: correoRef,
      distrito: distritoRef,
      estado: estadoRef,
    };

    return referencias[campo];
  };

  // =========================
  // MANTENER FOCO
  // =========================

  const mantenerFoco = (ref) => {

    setTimeout(() => {
      ref?.current?.focus();
    }, 0);

  };

  // =========================
  // REGISTRAR CAMPO ACTIVO
  // =========================

  const registrarCampo = (campo) => {

    if (formularioActivo) {
      campoActivoRef.current = campo;
    }

  };

  // =========================
  // SABER SI CAMPO HABILITADO
  // =========================

  const campoHabilitado = (campo) => {

    switch (campo) {

      case "codigo":
        return formularioActivo;

      case "nombre":
        return (
          formularioActivo &&
          codigoValido
        );

      case "ruc":
        return (
          formularioActivo &&
          codigoValido &&
          nombreValido
        );

      case "telefono":
        return (
          formularioActivo &&
          codigoValido &&
          nombreValido &&
          rucValido
        );

      case "direccion":
        return (
          formularioActivo &&
          codigoValido &&
          nombreValido &&
          rucValido &&
          telefonoValido
        );

      case "correo":
        return (
          formularioActivo &&
          codigoValido &&
          nombreValido &&
          rucValido &&
          telefonoValido &&
          direccionValida
        );

      case "distrito":
        return (
          formularioActivo &&
          codigoValido &&
          nombreValido &&
          rucValido &&
          telefonoValido &&
          direccionValida &&
          correoValido
        );

      case "estado":
        return (
          formularioActivo &&
          codigoValido &&
          nombreValido &&
          rucValido &&
          telefonoValido &&
          direccionValida &&
          correoValido &&
          distritoValido
        );

      default:
        return false;

    }

  };

  // =========================
  // VALIDAR CAMPO INDIVIDUAL
  // =========================

  const validarCampo = (campo) => {

    switch (campo) {

      case "codigo":

        if (codigo.trim() === "") {
          return "Ingrese el código del proveedor.";
        }

        if (!/^[A-Z0-9]{10}$/.test(codigo)) {
          return "El código debe tener exactamente 10 caracteres alfanuméricos.";
        }

        if (codigoExiste) {
          return `El código "${codigo}" ya existe.`;
        }

        return null;

      case "nombre":

        if (nombre.trim() === "") {
          return "Ingrese el nombre del proveedor.";
        }

        return null;

      case "ruc":

        if (ruc.trim() === "") {
          return "Ingrese el RUC del proveedor.";
        }

        return null;

      case "telefono":

        if (telefono.trim() === "") {
          return "Ingrese el teléfono del proveedor.";
        }

        return null;

      case "direccion":

        if (direccion.trim() === "") {
          return "Ingrese la dirección del proveedor.";
        }

        return null;

      case "correo":

        if (correo.trim() === "") {
          return "Ingrese el correo del proveedor.";
        }

        return null;

      case "distrito":

        if (distrito === "") {
          return "Seleccione el distrito.";
        }

        if (!distritoExiste) {
          return "El distrito seleccionado no existe.";
        }

        return null;

      case "estado":

        if (!estado) {
          return "Seleccione el estado.";
        }

        if (
          estado !== "Sí" &&
          estado !== "No"
        ) {
          return "El estado seleccionado no es válido.";
        }

        return null;

      default:
        return null;

    }

  };

  // =========================
  // VALIDAR ANTES DE SALIR
  // =========================

  const validarCampoActivoAntesDeSalir = (
    e,
    campoDestino
  ) => {

    if (!formularioActivo) {
      return;
    }

    const campoActivo =
      campoActivoRef.current;

    if (!campoActivo) {
      return;
    }

    if (campoActivo === campoDestino) {
      return;
    }

    const mensaje =
      validarCampo(campoActivo);

    if (mensaje) {

      e.preventDefault();
      e.stopPropagation();

      alert(mensaje);

      mantenerFoco(
        obtenerRefCampo(campoActivo)
      );

      return;

    }

    if (!campoHabilitado(campoDestino)) {

      e.preventDefault();
      e.stopPropagation();

      mantenerFoco(
        obtenerRefCampo(campoActivo)
      );

    }

  };

  // =========================
  // MANEJAR TECLADO
  // =========================

  const manejarTecla = (
    e,
    campoActual,
    siguienteCampo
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

    const mensaje =
      validarCampo(campoActual);

    if (mensaje) {

      e.preventDefault();

      alert(mensaje);

      mantenerFoco(
        obtenerRefCampo(campoActual)
      );

      return;

    }

    if (
      e.key === "Enter" &&
      siguienteCampo
    ) {

      e.preventDefault();

      const refSiguiente =
        obtenerRefCampo(
          siguienteCampo
        );

      if (
        campoHabilitado(
          siguienteCampo
        )
      ) {

        refSiguiente?.current?.focus();

      }

    }

  };

  // =========================
  // MANEJAR CÓDIGO
  // =========================

  const manejarCodigo = (e) => {

    const valor =
      e.target.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");

    const nuevoCodigo =
      valor.slice(0, 10);

    setCodigo(nuevoCodigo);

    if (nuevoCodigo.length < 10) {

      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");

    }

  };

  // =========================
  // LIMPIAR FORMULARIO
  // =========================

  const limpiarFormulario = () => {

    setCodigo("");
    setNombre("");
    setRuc("");
    setDireccion("");
    setTelefono("");
    setCorreo("");
    setDistrito("");
    setEstado("Sí");

    setCodigoOriginal("");
    setIndiceActual(-1);

    campoActivoRef.current = null;

  };

  // =========================
  // NUEVO
  // =========================

  const nuevo = () => {

    limpiarFormulario();

    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);

  };

  // =========================
  // VALIDAR TODOS LOS DATOS
  // =========================

  const validarDatos = () => {

    const campos = [
      "codigo",
      "nombre",
      "ruc",
      "telefono",
      "direccion",
      "correo",
      "distrito",
      "estado",
    ];

    for (const campo of campos) {

      const mensaje =
        validarCampo(campo);

      if (mensaje) {

        alert(mensaje);

        mantenerFoco(
          obtenerRefCampo(campo)
        );

        return false;

      }

    }

    return true;

  };

  // =========================
  // GUARDAR
  // =========================

  const guardar = async (e) => {

    if (e) {
      e.preventDefault();
    }

    if (modo !== "nuevo") {

      alert(
        "Debe seleccionar Nuevo para registrar un proveedor."
      );

      return;

    }

    if (!validarDatos()) {
      return;
    }

    const nuevoProveedor = {

      codigo: codigo.trim(),
      nombre: nombre.trim(),
      ruc: ruc.trim(),
      direccion: direccion.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      distrito,
      estado,

    };

    try {

      const respuesta =
        await fetch(
          "http://localhost:5000/api/proveedores",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              nuevoProveedor
            ),
          }
        );

      const texto =
        await respuesta.text();

      let datos = {};

      try {

        datos =
          JSON.parse(texto);

      } catch {

        datos = {};

      }

      if (!respuesta.ok) {

        alert(
          datos.mensaje ||
          "Error al registrar el proveedor."
        );

        return;

      }

      setProveedores([
        ...proveedores,
        datos.proveedor ||
          nuevoProveedor,
      ]);

      alert(
        "Proveedor registrado correctamente."
      );

      limpiarFormulario();

      setModo("consulta");

    } catch (error) {

      console.error(
        "Error al registrar proveedor:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );

    }

  };

  // =========================
  // CARGAR PROVEEDOR
  // =========================

  const cargarProveedor = (index) => {

    const proveedor =
      proveedores[index];

    if (!proveedor) {
      return;
    }

    setCodigo(proveedor.codigo);
    setNombre(proveedor.nombre);
    setRuc(proveedor.ruc);
    setDireccion(proveedor.direccion);
    setTelefono(proveedor.telefono);
    setCorreo(proveedor.correo);
    setDistrito(proveedor.distrito);
    setEstado(proveedor.estado);

    setCodigoOriginal(
      proveedor.codigo
    );

    setIndiceActual(index);
    setModo("consulta");

    campoActivoRef.current = null;

  };

  // =========================
  // NAVEGACIÓN
  // =========================

  const primero = () => {

    if (
      proveedores.length > 0
    ) {

      cargarProveedor(0);

    }

  };

  const anterior = () => {

    if (indiceActual > 0) {

      cargarProveedor(
        indiceActual - 1
      );

    }

  };

  const siguiente = () => {

    if (
      indiceActual >= 0 &&
      indiceActual <
        proveedores.length - 1
    ) {

      cargarProveedor(
        indiceActual + 1
      );

    }

  };

  const ultimo = () => {

    if (
      proveedores.length > 0
    ) {

      cargarProveedor(
        proveedores.length - 1
      );

    }

  };

  // =========================
  // EDITAR
  // =========================

  const editar = () => {

    if (indiceActual === -1) {

      alert(
        "Debe seleccionar un proveedor."
      );

      return;

    }

    setCodigoOriginal(codigo);

    setModo("editar");

    setTimeout(() => {

      codigoRef.current?.focus();

    }, 0);

  };

  // =========================
  // ACTUALIZAR
  // =========================

  const actualizar = async (e) => {

    if (e) {
      e.preventDefault();
    }

    if (modo !== "editar") {

      alert(
        "Debe seleccionar Editar para modificar un proveedor."
      );

      return;

    }

    if (!validarDatos()) {
      return;
    }

    const proveedorActualizado = {

      codigo: codigo.trim(),
      nombre: nombre.trim(),
      ruc: ruc.trim(),
      direccion: direccion.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      distrito,
      estado,

    };

    try {

      const respuesta =
        await fetch(
          `http://localhost:5000/api/proveedores/${codigoOriginal}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              proveedorActualizado
            ),
          }
        );

      const texto =
        await respuesta.text();

      let datos = {};

      try {

        datos =
          JSON.parse(texto);

      } catch {

        datos = {};

      }

      if (!respuesta.ok) {

        alert(
          datos.mensaje ||
          "Error al modificar el proveedor."
        );

        return;

      }

      const proveedoresActualizados =
        [...proveedores];

      proveedoresActualizados[
        indiceActual
      ] =
        datos.proveedor ||
        proveedorActualizado;

      setProveedores(
        proveedoresActualizados
      );

      setCodigoOriginal(
        datos.proveedor?.codigo ||
        proveedorActualizado.codigo
      );

      alert(
        "Proveedor actualizado correctamente."
      );

      setModo("consulta");

      campoActivoRef.current = null;

    } catch (error) {

      console.error(
        "Error al actualizar proveedor:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );

    }

  };

  // =========================
  // DESHACER
  // =========================

  const deshacer = () => {

    if (
      modo === "editar" &&
      indiceActual >= 0
    ) {

      cargarProveedor(
        indiceActual
      );

      alert(
        "Cambios deshechos."
      );

      return;

    }

    if (modo === "nuevo") {

      limpiarFormulario();

      setModo("consulta");

      alert(
        "Registro nuevo cancelado."
      );

      return;

    }

    alert(
      "No hay cambios para deshacer."
    );

  };

  // =========================
  // ACTIVAR / DESACTIVAR
  // =========================

  const activarDesactivar =
    async () => {

      if (indiceActual < 0) {

        alert(
          "Debe seleccionar un proveedor."
        );

        return;

      }

      const nuevoEstado =
        estado === "Sí"
          ? "No"
          : "Sí";

      try {

        const respuesta =
          await fetch(
            `http://localhost:5000/api/proveedores/${codigo}/estado`,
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

          datos =
            JSON.parse(texto);

        } catch {

          datos = {};

        }

        if (!respuesta.ok) {

          alert(
            datos.mensaje ||
            "Error al cambiar el estado del proveedor."
          );

          return;

        }

        const proveedoresActualizados =
          [...proveedores];

        proveedoresActualizados[
          indiceActual
        ] = {
          ...proveedoresActualizados[
            indiceActual
          ],
          estado: nuevoEstado,
        };

        setProveedores(
          proveedoresActualizados
        );

        setEstado(nuevoEstado);

        alert(
          nuevoEstado === "Sí"
            ? "Proveedor activado correctamente."
            : "Proveedor desactivado correctamente."
        );

      } catch (error) {

        console.error(error);

        alert(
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
          "Hay cambios sin guardar. ¿Desea salir?"
        );

      if (!confirmar) {
        return;
      }

    }

    onVolver();

  };

  // =========================
  // RENDER
  // =========================

  return (
    <div className="proveedor-container">

      {/* =========================
          ENCABEZADO
      ========================= */}

      <div className="form-header">

        <div>
          <strong>
            DATOS DEL PROVEEDOR
          </strong>

          <p>
            {formularioActivo
              ? "Registro de proveedor"
              : "Consulta de proveedores"}
          </p>
        </div>

        <div>
          <strong>MÓDULO</strong>

          <p>
            Proveedores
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

      {/* =========================
          FORMULARIO
      ========================= */}

      <div className="proveedor-formulario">

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          {/* =========================
              CÓDIGO
          ========================= */}

          <div
            className="campo"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "codigo"
              )
            }
          >

            <label>
              Código
            </label>

            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              onFocus={() =>
                registrarCampo("codigo")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "codigo",
                  "nombre"
                )
              }
              placeholder="Ej: PROVEEDOR01"
              maxLength={10}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              codigo.trim() === "" && (

                <small className="mensaje">
                  Ingrese el código del proveedor.
                </small>

              )}

            {formularioActivo &&
              codigo.length > 0 &&
              codigo.length < 10 && (

                <small className="error">
                  ✕ El código debe tener 10 caracteres.
                </small>

              )}

            {formularioActivo &&
              codigo.length === 10 &&
              codigoExiste && (

                <small className="error">
                  ✕ El código "{codigo}" ya existe.
                </small>

              )}

            {formularioActivo &&
              codigoValido && (

                <small className="valido">
                  ✓ Código válido.
                </small>

              )}

            {formularioActivo && (

              <small className="contador">
                {codigo.length}/10
              </small>

            )}

          </div>

          {/* =========================
              NOMBRE
          ========================= */}

          <div
            className="campo"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "nombre"
              )
            }
          >

            <label>
              Nombre
            </label>

            <input
              ref={nombreRef}
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(
                  e.target.value
                )
              }
              onFocus={() =>
                registrarCampo("nombre")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "nombre",
                  "ruc"
                )
              }
              maxLength={100}
              placeholder="Nombre del proveedor"
              readOnly={
                !campoHabilitado(
                  "nombre"
                )
              }
              aria-disabled={
                !campoHabilitado(
                  "nombre"
                )
              }
              tabIndex={
                campoHabilitado(
                  "nombre"
                )
                  ? 0
                  : -1
              }
            />

            {formularioActivo &&
              campoHabilitado("nombre") &&
              nombre.trim() === "" && (

                <small className="mensaje">
                  Ingrese el nombre del proveedor.
                </small>

              )}

            {formularioActivo &&
              nombreValido && (

                <small className="valido">
                  ✓ Nombre válido.
                </small>

              )}

          </div>

          {/* =========================
              RUC
          ========================= */}

          <div
            className="campo"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "ruc"
              )
            }
          >

            <label>
              RUC
            </label>

            <input
              ref={rucRef}
              type="text"
              value={ruc}
              onChange={(e) =>
                setRuc(
                  e.target.value
                )
              }
              onFocus={() =>
                registrarCampo("ruc")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "ruc",
                  "telefono"
                )
              }
              maxLength={30}
              placeholder="RUC del proveedor"
              readOnly={
                !campoHabilitado(
                  "ruc"
                )
              }
              aria-disabled={
                !campoHabilitado(
                  "ruc"
                )
              }
              tabIndex={
                campoHabilitado(
                  "ruc"
                )
                  ? 0
                  : -1
              }
            />

            {formularioActivo &&
              campoHabilitado("ruc") &&
              ruc.trim() === "" && (

                <small className="mensaje">
                  Ingrese el RUC del proveedor.
                </small>

              )}

            {formularioActivo &&
              rucValido && (

                <small className="valido">
                  ✓ RUC válido.
                </small>

              )}

          </div>

          {/* =========================
              TELÉFONO
          ========================= */}

          <div
            className="campo"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "telefono"
              )
            }
          >

            <label>
              Teléfono
            </label>

            <input
              ref={telefonoRef}
              type="text"
              value={telefono}
              onChange={(e) =>
                setTelefono(
                  e.target.value
                )
              }
              onFocus={() =>
                registrarCampo("telefono")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "telefono",
                  "direccion"
                )
              }
              maxLength={30}
              placeholder="Teléfono del proveedor"
              readOnly={
                !campoHabilitado(
                  "telefono"
                )
              }
              aria-disabled={
                !campoHabilitado(
                  "telefono"
                )
              }
              tabIndex={
                campoHabilitado(
                  "telefono"
                )
                  ? 0
                  : -1
              }
            />

            {formularioActivo &&
              campoHabilitado("telefono") &&
              telefono.trim() === "" && (

                <small className="mensaje">
                  Ingrese el teléfono del proveedor.
                </small>

              )}

            {formularioActivo &&
              telefonoValido && (

                <small className="valido">
                  ✓ Teléfono válido.
                </small>

              )}

          </div>

          {/* =========================
              DIRECCIÓN
          ========================= */}

          <div
            className="campo campo-ancho"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "direccion"
              )
            }
          >

            <label>
              Dirección
            </label>

            <input
              ref={direccionRef}
              type="text"
              value={direccion}
              onChange={(e) =>
                setDireccion(
                  e.target.value
                )
              }
              onFocus={() =>
                registrarCampo("direccion")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "direccion",
                  "correo"
                )
              }
              maxLength={150}
              placeholder="Dirección del proveedor"
              readOnly={
                !campoHabilitado(
                  "direccion"
                )
              }
              aria-disabled={
                !campoHabilitado(
                  "direccion"
                )
              }
              tabIndex={
                campoHabilitado(
                  "direccion"
                )
                  ? 0
                  : -1
              }
            />

            {formularioActivo &&
              campoHabilitado("direccion") &&
              direccion.trim() === "" && (

                <small className="mensaje">
                  Ingrese la dirección del proveedor.
                </small>

              )}

            {formularioActivo &&
              direccionValida && (

                <small className="valido">
                  ✓ Dirección válida.
                </small>

              )}

            {formularioActivo && (

              <small className="contador">
                {direccion.length}/150
              </small>

            )}

          </div>

          {/* =========================
              CORREO
          ========================= */}

          <div
            className="campo"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "correo"
              )
            }
          >

            <label>
              Correo
            </label>

            <input
              ref={correoRef}
              type="email"
              value={correo}
              onChange={(e) =>
                setCorreo(
                  e.target.value
                )
              }
              onFocus={() =>
                registrarCampo("correo")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "correo",
                  "distrito"
                )
              }
              maxLength={100}
              placeholder="correo@ejemplo.com"
              readOnly={
                !campoHabilitado(
                  "correo"
                )
              }
              aria-disabled={
                !campoHabilitado(
                  "correo"
                )
              }
              tabIndex={
                campoHabilitado(
                  "correo"
                )
                  ? 0
                  : -1
              }
            />

            {formularioActivo &&
              campoHabilitado("correo") &&
              correo.trim() === "" && (

                <small className="mensaje">
                  Ingrese el correo del proveedor.
                </small>

              )}

            {formularioActivo &&
              correoValido && (

                <small className="valido">
                  ✓ Correo válido.
                </small>

              )}

          </div>

          {/* =========================
              DISTRITO
          ========================= */}

          <div
            className="campo"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "distrito"
              )
            }
          >

            <label>
              Distrito
            </label>

            <select
              ref={distritoRef}
              value={distrito}
              onChange={(e) =>
                setDistrito(
                  e.target.value
                )
              }
              onFocus={() =>
                registrarCampo("distrito")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "distrito",
                  "estado"
                )
              }
              aria-disabled={
                !campoHabilitado(
                  "distrito"
                )
              }
              tabIndex={
                campoHabilitado(
                  "distrito"
                )
                  ? 0
                  : -1
              }
              style={{
                background:
                  campoHabilitado(
                    "distrito"
                  )
                    ? "white"
                    : "#f2f2f2",

                color:
                  campoHabilitado(
                    "distrito"
                  )
                    ? "#333"
                    : "#777",

                cursor:
                  campoHabilitado(
                    "distrito"
                  )
                    ? "pointer"
                    : "not-allowed",
              }}
            >

              <option value="">
                {distritos.length === 0
                  ? "No hay distritos registrados"
                  : "Seleccione un distrito"}
              </option>

              {distritos.map(
                (item) => (

                  <option
                    key={item.codigo}
                    value={item.codigo}
                  >
                    {item.codigo} -{" "}
                    {item.nombre}
                  </option>

                )
              )}

            </select>

            {formularioActivo &&
              campoHabilitado("distrito") &&
              distrito === "" && (

                <small className="mensaje">
                  Seleccione el distrito.
                </small>

              )}

            {formularioActivo &&
              distritoValido && (

                <small className="valido">
                  ✓ Distrito válido.
                </small>

              )}

          </div>

          {/* =========================
              ESTADO
          ========================= */}

          <div
            className="campo"
            onMouseDownCapture={(e) =>
              validarCampoActivoAntesDeSalir(
                e,
                "estado"
              )
            }
          >

            <label>
              Estado
            </label>

            <select
              ref={estadoRef}
              value={estado}
              onChange={(e) =>
                setEstado(
                  e.target.value
                )
              }
              onFocus={() =>
                registrarCampo("estado")
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "estado",
                  null
                )
              }
              aria-disabled={
                !campoHabilitado(
                  "estado"
                )
              }
              tabIndex={
                campoHabilitado(
                  "estado"
                )
                  ? 0
                  : -1
              }
              style={{
                background:
                  campoHabilitado(
                    "estado"
                  )
                    ? "white"
                    : "#f2f2f2",

                color:
                  campoHabilitado(
                    "estado"
                  )
                    ? "#333"
                    : "#777",

                cursor:
                  campoHabilitado(
                    "estado"
                  )
                    ? "pointer"
                    : "not-allowed",
              }}
            >

              <option value="Sí">
                Sí
              </option>

              <option value="No">
                No
              </option>

            </select>

            {formularioActivo &&
              estadoValido &&
              campoHabilitado("estado") && (

                <small className="valido">
                  ✓ Estado válido.
                </small>

              )}

          </div>

        </form>

        {/* =========================
            NAVEGACIÓN
        ========================= */}

        <div className="botones-navegacion">

          <button
            onClick={primero}
            disabled={
              proveedores.length === 0 ||
              modo !== "consulta"
            }
          >
            ⏮ Primero
          </button>

          <button
            onClick={anterior}
            disabled={
              proveedores.length === 0 ||
              indiceActual <= 0 ||
              modo !== "consulta"
            }
          >
            ◀ Anterior
          </button>

          <button
            onClick={siguiente}
            disabled={
              proveedores.length === 0 ||
              indiceActual === -1 ||
              indiceActual >=
                proveedores.length - 1 ||
              modo !== "consulta"
            }
          >
            Siguiente ▶
          </button>

          <button
            onClick={ultimo}
            disabled={
              proveedores.length === 0 ||
              modo !== "consulta"
            }
          >
            Último ⏭
          </button>

        </div>

        {/* =========================
            OPERACIONES
        ========================= */}

        <div className="botones-operacion">

          <button
            onClick={nuevo}
            disabled={
              modo !== "consulta"
            }
          >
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
              modo !== "consulta" ||
              indiceActual === -1
            }
          >
            Editar
          </button>

          <button
            onClick={deshacer}
            disabled={
              modo === "consulta" &&
              indiceActual === -1
            }
          >
            Deshacer
          </button>

          <button
            onClick={activarDesactivar}
            disabled={
              modo !== "consulta" ||
              indiceActual === -1
            }
          >
            Activar / Desactivar
          </button>

          <button
            onClick={imprimir}
            disabled={
              proveedores.length === 0
            }
          >
            Imprimir
          </button>

        </div>

      </div>

      {/* =========================
          LISTADO
      ========================= */}

      <div className="proveedor-listado">

        <h3>
          Listado de Proveedores
        </h3>

        {proveedores.length === 0 ? (

          <p>
            No hay proveedores registrados.
          </p>

        ) : (

          <table>

            <thead>

              <tr>
                <th>#</th>
                <th>Código</th>
                <th>Proveedor</th>
                <th>RUC</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Distrito</th>
                <th>Estado</th>
              </tr>

            </thead>

            <tbody>

              {proveedores.map(
                (proveedor, index) => {

                  const distritoEncontrado =
                    distritos.find(
                      (item) =>
                        item.codigo ===
                        proveedor.distrito
                    );

                  return (

                    <tr
                      key={
                        proveedor.codigo ||
                        index
                      }
                      onClick={() =>
                        cargarProveedor(index)
                      }
                      className={
                        index ===
                        indiceActual
                          ? "fila-seleccionada"
                          : ""
                      }
                    >

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {proveedor.codigo}
                      </td>

                      <td>
                        {proveedor.nombre}
                      </td>

                      <td>
                        {proveedor.ruc}
                      </td>

                      <td>
                        {proveedor.telefono}
                      </td>

                      <td>
                        {proveedor.correo}
                      </td>

                      <td>
                        {distritoEncontrado
                          ? `${distritoEncontrado.codigo} - ${distritoEncontrado.nombre}`
                          : proveedor.distrito}
                      </td>

                      <td>
                        {proveedor.estado}
                      </td>

                    </tr>

                  );

                }
              )}

            </tbody>

          </table>

        )}

      </div>

      {/* =========================
          VOLVER
      ========================= */}

      <div className="botones-operacion">

        <button
          className="btn-salir"
          onClick={volver}
        >
          ← Volver
        </button>

      </div>

    </div>
  );
}

export default Proveedor;
