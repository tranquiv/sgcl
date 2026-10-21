
import { useState, useRef } from "react";
import "./Empleado.css";

function Empleado({
  empleados,
  setEmpleados,
  roles,
  distritos,
  onVolver,
}) {
  // =========================
  // DATOS DEL FORMULARIO
  // =========================

  // IMPORTANTE:
  // "codigo" representa la CÉDULA del empleado
  // dentro de la base de datos.
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");

  const [esAdministrador, setEsAdministrador] =
    useState("No");

  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");

  const [rol, setRol] = useState("");
  const [direccion, setDireccion] = useState("");
  const [distrito, setDistrito] = useState("");

  // =========================
  // CONTROL DEL FORMULARIO
  // =========================

  const [modo, setModo] = useState("consulta");
  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] =
    useState("");

  // =========================
  // REFERENCIAS
  // =========================

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const apellidoRef = useRef(null);
  const telefonoRef = useRef(null);
  const esAdministradorRef = useRef(null);
  const usuarioRef = useRef(null);
  const contrasenaRef = useRef(null);
  const rolRef = useRef(null);
  const direccionRef = useRef(null);
  const distritoRef = useRef(null);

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

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // =========================
  // VALIDACIONES DE EXISTENCIA
  // =========================

  const codigoExiste = empleados.some(
    (empleado, index) =>
      String(empleado.codigo || "") === codigo &&
      index !== indiceActual
  );

  const rolExiste = roles.some(
    (r) => String(r.codigo) === String(rol)
  );

  const distritoExiste = distritos.some(
    (d) =>
      String(d.codigo) === String(distrito)
  );

  // =========================
  // VALIDACIONES DE CAMPOS
  // =========================

  const codigoValido =
    codigo.trim() !== "" &&
    /^\d+$/.test(codigo) &&
    codigo.length <= 10 &&
    !codigoExiste;

  const nombreValido =
    nombre.trim() !== "";

  const apellidoValido =
    apellido.trim() !== "";

  const telefonoValido =
    telefono.trim() !== "";

  const esAdministradorValido =
    esAdministrador === "Sí" ||
    esAdministrador === "No";

  const usuarioValido =
    esAdministrador === "No" ||
    usuario.trim() !== "";

  const contrasenaValida =
    esAdministrador === "No" ||
    contrasena.trim() !== "";

  const rolValido =
    rol !== "" && rolExiste;

  const direccionValida =
    direccion.trim() !== "";

  const distritoValido =
    distrito !== "" && distritoExiste;

  // Evita advertencias de variables no utilizadas
  void codigoValido;
  void nombreValido;
  void apellidoValido;
  void telefonoValido;
  void usuarioValido;
  void contrasenaValida;
  void rolValido;
  void direccionValida;
  void distritoValido;

  // =========================
  // OBTENER REFERENCIA
  // =========================

  const obtenerRefCampo = (campo) => {
    const referencias = {
      codigo: codigoRef,
      nombre: nombreRef,
      apellido: apellidoRef,
      telefono: telefonoRef,
      esAdministrador: esAdministradorRef,
      usuario: usuarioRef,
      contrasena: contrasenaRef,
      rol: rolRef,
      direccion: direccionRef,
      distrito: distritoRef,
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
  // OBTENER CAMPO ACTUAL
  // =========================

  const obtenerCampoActual = () => {
    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      return {
        campo: "codigo",
        ref: codigoRef,
      };
    }

    if (activo === nombreRef.current) {
      return {
        campo: "nombre",
        ref: nombreRef,
      };
    }

    if (activo === apellidoRef.current) {
      return {
        campo: "apellido",
        ref: apellidoRef,
      };
    }

    if (activo === telefonoRef.current) {
      return {
        campo: "telefono",
        ref: telefonoRef,
      };
    }

    if (activo === esAdministradorRef.current) {
      return {
        campo: "esAdministrador",
        ref: esAdministradorRef,
      };
    }

    if (activo === usuarioRef.current) {
      return {
        campo: "usuario",
        ref: usuarioRef,
      };
    }

    if (activo === contrasenaRef.current) {
      return {
        campo: "contrasena",
        ref: contrasenaRef,
      };
    }

    if (activo === rolRef.current) {
      return {
        campo: "rol",
        ref: rolRef,
      };
    }

    if (activo === direccionRef.current) {
      return {
        campo: "direccion",
        ref: direccionRef,
      };
    }

    if (activo === distritoRef.current) {
      return {
        campo: "distrito",
        ref: distritoRef,
      };
    }

    return null;
  };

  // =========================
  // VALIDAR CAMPO
  // =========================

  const validarCampo = (campo) => {
    switch (campo) {
      case "codigo":
        if (codigo.trim() === "") {
          return "Ingrese la cédula.";
        }

        if (
          !/^\d+$/.test(codigo) ||
          codigo.length < 1 ||
          codigo.length > 10
        ) {
          return "La cédula debe contener únicamente números y tener hasta 10 dígitos.";
        }

        if (codigoExiste) {
          return `La cédula "${codigo}" ya está registrada.`;
        }

        return null;

      case "nombre":
        if (nombre.trim() === "") {
          return "Ingrese el nombre.";
        }

        return null;

      case "apellido":
        if (apellido.trim() === "") {
          return "Ingrese el apellido.";
        }

        return null;

      case "telefono":
        if (telefono.trim() === "") {
          return "Ingrese el teléfono.";
        }

        return null;

      case "esAdministrador":
        if (!esAdministradorValido) {
          return "Seleccione si el empleado es administrador.";
        }

        return null;

      case "usuario":
        if (
          esAdministrador === "Sí" &&
          usuario.trim() === ""
        ) {
          return "Ingrese el usuario del administrador.";
        }

        return null;

      case "contrasena":
        if (
          esAdministrador === "Sí" &&
          contrasena.trim() === ""
        ) {
          return "Ingrese la contraseña del administrador.";
        }

        return null;

      case "rol":
        if (rol === "") {
          return "Seleccione el rol.";
        }

        if (!rolExiste) {
          return "El rol seleccionado no existe.";
        }

        return null;

      case "direccion":
        if (direccion.trim() === "") {
          return "Ingrese la dirección.";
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

      default:
        return null;
    }
  };

  // =========================
  // BLOQUEAR CAMBIO DE CAMPO
  // =========================

  const bloquearCambioDeCampo = (e) => {
    if (!formularioActivo) {
      return;
    }

    // Si el clic es dentro del mismo campo,
    // permite continuar interactuando normalmente.
    if (
      e.currentTarget.contains(
        document.activeElement
      )
    ) {
      return;
    }

    const campoActual =
      obtenerCampoActual();

    if (!campoActual) {
      return;
    }

    const mensaje = validarCampo(
      campoActual.campo
    );

    if (mensaje) {
      e.preventDefault();
      e.stopPropagation();

      alert(mensaje);

      mantenerFoco(campoActual.ref);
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

      obtenerRefCampo(
        siguienteCampo
      )?.current?.focus();
    }
  };

  // =========================
  // MANEJAR CÉDULA
  // =========================

  const manejarCodigo = (e) => {
    const valor =
      e.target.value.replace(/\D/g, "");

    setCodigo(
      valor.slice(0, 10)
    );
  };

  // =========================
  // MANEJAR ADMINISTRADOR
  // =========================

  const manejarAdministrador = (e) => {
    const valor = e.target.value;

    setEsAdministrador(valor);

    if (valor === "No") {
      setUsuario("");
      setContrasena("");
    }
  };

  // =========================
  // LIMPIAR FORMULARIO
  // =========================

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setApellido("");
    setTelefono("");
    setEsAdministrador("No");
    setUsuario("");
    setContrasena("");
    setRol("");
    setDireccion("");
    setDistrito("");

    setIndiceActual(-1);
    setCodigoOriginal("");
  };

  // =========================
  // NUEVO
  // =========================

  const nuevo = () => {
    if (modo !== "consulta") {
      return;
    }

    limpiarFormulario();

    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // =========================
  // VALIDAR TODOS LOS DATOS
  // =========================

  const validarDatos = () => {
    const campos = [
      "codigo",
      "nombre",
      "apellido",
      "telefono",
      "esAdministrador",
      ...(esAdministrador === "Sí"
        ? ["usuario", "contrasena"]
        : []),
      "rol",
      "direccion",
      "distrito",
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
        "Para registrar un empleado presione el botón Nuevo."
      );

      return;
    }

    if (!validarDatos()) {
      return;
    }

    const nuevoEmpleado = {
      // La BD continúa utilizando "codigo".
      // En la interfaz representa la cédula.
      codigo: codigo.trim(),

      nombre: nombre.trim(),

      apellido: apellido.trim(),

      telefono: telefono.trim(),

      esAdministrador,

      usuario:
        esAdministrador === "Sí"
          ? usuario.trim()
          : null,

      contrasena:
        esAdministrador === "Sí"
          ? contrasena.trim()
          : null,

      rol,

      direccion:
        direccion.trim(),

      distrito,
    };

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/empleados",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            nuevoEmpleado
          ),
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
            "Error al registrar el empleado."
        );

        return;
      }

      const empleadoGuardado =
        datos.empleado ||
        nuevoEmpleado;

      setEmpleados([
        ...empleados,
        empleadoGuardado,
      ]);

      alert(
        "Empleado registrado correctamente."
      );

      const nuevoIndice =
        empleados.length;

      setCodigo(
        String(
          empleadoGuardado.codigo || ""
        )
      );

      setNombre(
        empleadoGuardado.nombre || ""
      );

      setApellido(
        empleadoGuardado.apellido || ""
      );

      setTelefono(
        empleadoGuardado.telefono || ""
      );

      setEsAdministrador(
        empleadoGuardado.esAdministrador ||
          empleadoGuardado.es_administrador ||
          "No"
      );

      setUsuario(
        empleadoGuardado.usuario || ""
      );

      setContrasena(
        empleadoGuardado.contrasena || ""
      );

      setRol(
        empleadoGuardado.rol || ""
      );

      setDireccion(
        empleadoGuardado.direccion || ""
      );

      setDistrito(
        empleadoGuardado.distrito || ""
      );

      setIndiceActual(nuevoIndice);

      setCodigoOriginal(
        empleadoGuardado.codigo ||
          nuevoEmpleado.codigo
      );

      setModo("consulta");
    } catch (error) {
      console.error(
        "Error al registrar empleado:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // =========================
  // CARGAR EMPLEADO
  // =========================

  const cargarEmpleado = (indice) => {
    const empleado =
      empleados[indice];

    if (!empleado) {
      return;
    }

    setCodigo(
      String(
        empleado.codigo || ""
      )
    );

    setNombre(
      empleado.nombre || ""
    );

    setApellido(
      empleado.apellido || ""
    );

    setTelefono(
      empleado.telefono || ""
    );

    setEsAdministrador(
      empleado.esAdministrador ||
        empleado.es_administrador ||
        "No"
    );

    setUsuario(
      empleado.usuario || ""
    );

    setContrasena(
      empleado.contrasena || ""
    );

    setRol(
      empleado.rol || ""
    );

    setDireccion(
      empleado.direccion || ""
    );

    setDistrito(
      empleado.distrito || ""
    );

    setCodigoOriginal(
      empleado.codigo
    );

    setIndiceActual(indice);
    setModo("consulta");
  };

  // =========================
  // NAVEGACIÓN
  // =========================

  const primero = () => {
    if (
      modo !== "consulta" ||
      empleados.length === 0
    ) {
      return;
    }

    cargarEmpleado(0);
  };

  const anterior = () => {
    if (
      modo !== "consulta" ||
      indiceActual <= 0
    ) {
      return;
    }

    cargarEmpleado(
      indiceActual - 1
    );
  };

  const siguiente = () => {
    if (
      modo !== "consulta" ||
      indiceActual < 0 ||
      indiceActual >=
        empleados.length - 1
    ) {
      return;
    }

    cargarEmpleado(
      indiceActual + 1
    );
  };

  const ultimo = () => {
    if (
      modo !== "consulta" ||
      empleados.length === 0
    ) {
      return;
    }

    cargarEmpleado(
      empleados.length - 1
    );
  };

  // =========================
  // EDITAR
  // =========================

  const editar = () => {
    if (modo !== "consulta") {
      return;
    }

    if (indiceActual === -1) {
      alert(
        "Seleccione un empleado para editar."
      );

      return;
    }

    setCodigoOriginal(codigo);

    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // =========================
  // ACTUALIZAR
  // =========================

  const actualizar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (indiceActual === -1) {
      alert(
        "Seleccione un empleado para editar."
      );

      return;
    }

    if (!validarDatos()) {
      return;
    }

    const empleadoActualizado = {
      codigo: codigo.trim(),

      nombre: nombre.trim(),

      apellido: apellido.trim(),

      telefono: telefono.trim(),

      esAdministrador,

      usuario:
        esAdministrador === "Sí"
          ? usuario.trim()
          : null,

      contrasena:
        esAdministrador === "Sí"
          ? contrasena.trim()
          : null,

      rol,

      direccion:
        direccion.trim(),

      distrito,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empleados/${codigoOriginal}`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            empleadoActualizado
          ),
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
            "Error al actualizar el empleado."
        );

        return;
      }

      const empleadosActualizados = [
        ...empleados,
      ];

      empleadosActualizados[
        indiceActual
      ] =
        datos.empleado ||
        empleadoActualizado;

      setEmpleados(
        empleadosActualizados
      );

      const empleadoFinal =
        datos.empleado ||
        empleadoActualizado;

      setCodigo(
        String(
          empleadoFinal.codigo || ""
        )
      );

      setCodigoOriginal(
        empleadoFinal.codigo ||
          empleadoActualizado.codigo
      );

      alert(
        "Empleado actualizado correctamente."
      );

      setModo("consulta");
    } catch (error) {
      console.error(
        "Error al actualizar empleado:",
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
    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");

      return;
    }

    if (
      modo === "editar" &&
      indiceActual !== -1
    ) {
      cargarEmpleado(
        indiceActual
      );

      return;
    }

    if (indiceActual !== -1) {
      cargarEmpleado(
        indiceActual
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

  const salir = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar =
        window.confirm(
          "Hay cambios sin guardar. ¿Desea volver sin guardar?"
        );

      if (!confirmar) {
        return;
      }
    }

    onVolver();
  };

  // =========================
  // OBTENER NOMBRE DEL ROL
  // =========================

  const obtenerNombreRol = (
    codigoRol
  ) => {
    const rolEncontrado =
      roles.find(
        (r) =>
          String(r.codigo) ===
          String(codigoRol)
      );

    return rolEncontrado
      ? rolEncontrado.nombre
      : codigoRol;
  };

  // =========================
  // OBTENER NOMBRE DEL DISTRITO
  // =========================

  const obtenerNombreDistrito = (
    codigoDistrito
  ) => {
    const distritoEncontrado =
      distritos.find(
        (d) =>
          String(d.codigo) ===
          String(codigoDistrito)
      );

    return distritoEncontrado
      ? distritoEncontrado.nombre
      : codigoDistrito;
  };

  // =========================
  // RENDERIZADO
  // =========================

  return (
    <div className="empleado-container">

      {/* =========================
          ENCABEZADO
          ========================= */}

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

          <p>
            Roles y Empleados - Empleados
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

      <div className="empleado-formulario">

        <h2>
          Gestión de Empleados
        </h2>

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          {/* =========================
              CÉDULA
              ========================= */}

          <div
            className="campo"
            onMouseDownCapture={
              bloquearCambioDeCampo
            }
          >
            <label>
              Cédula
            </label>

            <input
              ref={codigoRef}
              type="text"
              inputMode="numeric"
              value={codigo}
              onChange={manejarCodigo}
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "codigo",
                  "nombre"
                )
              }
              placeholder="Número de cédula"
              maxLength={10}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              codigo.trim() === "" && (
                <small className="mensaje">
                  Ingrese la cédula.
                </small>
              )}

            {formularioActivo &&
              codigo.length > 0 &&
              !/^\d+$/.test(codigo) && (
                <small className="error">
                  ✕ La cédula solo puede contener números.
                </small>
              )}

            {formularioActivo &&
              codigo.length > 0 &&
              /^\d+$/.test(codigo) &&
              codigoExiste && (
                <small className="error">
                  ✕ La cédula "{codigo}" ya está registrada.
                </small>
              )}

            {formularioActivo &&
              codigoValido && (
                <small className="valido">
                  ✓ Cédula válida.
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
            onMouseDownCapture={
              bloquearCambioDeCampo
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
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "nombre",
                  "apellido"
                )
              }
              placeholder="Nombre del empleado"
              maxLength={100}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              nombre.trim() === "" && (
                <small className="mensaje">
                  Ingrese el nombre.
                </small>
              )}
          </div>

          {/* =========================
              APELLIDO
              ========================= */}

          <div
            className="campo"
            onMouseDownCapture={
              bloquearCambioDeCampo
            }
          >
            <label>
              Apellido
            </label>

            <input
              ref={apellidoRef}
              type="text"
              value={apellido}
              onChange={(e) =>
                setApellido(
                  e.target.value
                )
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "apellido",
                  "telefono"
                )
              }
              placeholder="Apellido del empleado"
              maxLength={100}
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              apellido.trim() === "" && (
                <small className="mensaje">
                  Ingrese el apellido.
                </small>
              )}
          </div>

          {/* =========================
              TELÉFONO
              ========================= */}

          <div
            className="campo"
            onMouseDownCapture={
              bloquearCambioDeCampo
            }
          >
            <label>
              Teléfono
            </label>

            <input
              ref={telefonoRef}
              type="text"
              inputMode="tel"
              value={telefono}
              onChange={(e) =>
                setTelefono(
                  e.target.value.slice(0, 20)
                )
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "telefono",
                  "esAdministrador"
                )
              }
              maxLength={20}
              placeholder="Número telefónico"
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              telefono.trim() === "" && (
                <small className="mensaje">
                  Ingrese el teléfono.
                </small>
              )}

            {formularioActivo && (
              <small className="contador">
                {telefono.length}/20
              </small>
            )}
          </div>

          {/* =========================
              ADMINISTRADOR
              ========================= */}

          <div
            className="campo"
            onMouseDownCapture={
              bloquearCambioDeCampo
            }
          >
            <label>
              ¿Es administrador?
            </label>

            <select
              ref={esAdministradorRef}
              value={esAdministrador}
              onChange={
                manejarAdministrador
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "esAdministrador",
                  esAdministrador === "Sí"
                    ? "usuario"
                    : "rol"
                )
              }
              disabled={!formularioActivo}
            >
              <option value="No">
                No
              </option>

              <option value="Sí">
                Sí
              </option>
            </select>

            {formularioActivo && (
              <small className="mensaje">
                Indique si el empleado tendrá acceso administrativo al sistema.
              </small>
            )}
          </div>

          {/* =========================
              USUARIO
              ========================= */}

          {esAdministrador === "Sí" && (
            <div
              className="campo"
              onMouseDownCapture={
                bloquearCambioDeCampo
              }
            >
              <label>
                Usuario
              </label>

              <input
                ref={usuarioRef}
                type="text"
                value={usuario}
                onChange={(e) =>
                  setUsuario(
                    e.target.value.slice(0, 50)
                  )
                }
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    "usuario",
                    "contrasena"
                  )
                }
                maxLength={50}
                placeholder="Usuario del sistema"
                disabled={!formularioActivo}
              />

              {formularioActivo &&
                usuario.trim() === "" && (
                  <small className="mensaje">
                    Ingrese el usuario del administrador.
                  </small>
                )}

              {formularioActivo && (
                <small className="contador">
                  {usuario.length}/50
                </small>
              )}
            </div>
          )}

          {/* =========================
              CONTRASEÑA
              ========================= */}

          {esAdministrador === "Sí" && (
            <div
              className="campo"
              onMouseDownCapture={
                bloquearCambioDeCampo
              }
            >
              <label>
                Contraseña
              </label>

              <input
                ref={contrasenaRef}
                type="password"
                value={contrasena}
                onChange={(e) =>
                  setContrasena(
                    e.target.value.slice(0, 100)
                  )
                }
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    "contrasena",
                    "rol"
                  )
                }
                maxLength={100}
                placeholder="Contraseña"
                disabled={!formularioActivo}
              />

              {formularioActivo &&
                contrasena.trim() === "" && (
                  <small className="mensaje">
                    Ingrese la contraseña del administrador.
                  </small>
                )}

              {formularioActivo && (
                <small className="contador">
                  {contrasena.length}/100
                </small>
              )}
            </div>
          )}

          {/* =========================
              ROL
              ========================= */}

          <div
            className="campo"
            onMouseDownCapture={
              bloquearCambioDeCampo
            }
          >
            <label>
              Rol
            </label>

            <select
              ref={rolRef}
              value={rol}
              onChange={(e) =>
                setRol(
                  e.target.value
                )
              }
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "rol",
                  "direccion"
                )
              }
              disabled={!formularioActivo}
            >
              <option value="">
                {roles.length === 0
                  ? "No hay roles registrados"
                  : "Seleccione un rol"}
              </option>

              {roles.map((r) => (
                <option
                  key={r.codigo}
                  value={r.codigo}
                >
                  {r.codigo} - {r.nombre}
                </option>
              ))}
            </select>

            {formularioActivo &&
              rol === "" && (
                <small className="mensaje">
                  Seleccione el rol.
                </small>
              )}
          </div>

          {/* =========================
              DIRECCIÓN
              ========================= */}

          <div
            className="campo campo-ancho"
            onMouseDownCapture={
              bloquearCambioDeCampo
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
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "direccion",
                  "distrito"
                )
              }
              maxLength={150}
              placeholder="Dirección del empleado"
              disabled={!formularioActivo}
            />

            {formularioActivo &&
              direccion.trim() === "" && (
                <small className="mensaje">
                  Ingrese la dirección.
                </small>
              )}

            {formularioActivo && (
              <small className="contador">
                {direccion.length}/150
              </small>
            )}
          </div>

          {/* =========================
              DISTRITO
              ========================= */}

          <div
            className="campo"
            onMouseDownCapture={
              bloquearCambioDeCampo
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
              onKeyDown={(e) =>
                manejarTecla(
                  e,
                  "distrito",
                  null
                )
              }
              disabled={!formularioActivo}
            >
              <option value="">
                {distritos.length === 0
                  ? "No hay distritos registrados"
                  : "Seleccione un distrito"}
              </option>

              {distritos.map((dist) => (
                <option
                  key={dist.codigo}
                  value={dist.codigo}
                >
                  {dist.codigo} - {dist.nombre}
                </option>
              ))}
            </select>

            {formularioActivo &&
              distrito === "" && (
                <small className="mensaje">
                  Seleccione el distrito.
                </small>
              )}
          </div>

        </form>
      </div>

      {/* =========================
          NAVEGACIÓN
          ========================= */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={
            empleados.length === 0 ||
            modo !== "consulta"
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            empleados.length === 0 ||
            indiceActual <= 0 ||
            modo !== "consulta"
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            empleados.length === 0 ||
            indiceActual === -1 ||
            indiceActual >=
              empleados.length - 1 ||
            modo !== "consulta"
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            empleados.length === 0 ||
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
            modo === "nuevo"
              ? guardar
              : modo === "editar"
              ? actualizar
              : undefined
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
          onClick={imprimir}
          disabled={
            empleados.length === 0
          }
        >
          Imprimir
        </button>

        <button
          className="btn-salir"
          onClick={salir}
        >
          Volver
        </button>

      </div>

      {/* =========================
          LISTADO
          ========================= */}

      <div className="empleado-listado">

        <div className="listado-header">

          <h2>
            Empleados Registrados
          </h2>

          <button
            onClick={imprimir}
            disabled={
              empleados.length === 0
            }
          >
            🖨 Imprimir listado
          </button>

        </div>

        {empleados.length === 0 ? (

          <p>
            No hay empleados registrados.
          </p>

        ) : (

          <table>

            <thead>

              <tr>
                <th>Cédula</th>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Teléfono</th>
                <th>Administrador</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Distrito</th>
              </tr>

            </thead>

            <tbody>

              {empleados.map(
                (empleado, index) => (

                  <tr
                    key={empleado.codigo}
                    onClick={() => {
                      if (
                        modo === "consulta"
                      ) {
                        cargarEmpleado(
                          index
                        );
                      }
                    }}
                    className={
                      indiceActual === index
                        ? "fila-seleccionada"
                        : ""
                    }
                  >

                    <td>
                      {empleado.codigo}
                    </td>

                    <td>
                      {empleado.nombre}
                    </td>

                    <td>
                      {empleado.apellido}
                    </td>

                    <td>
                      {empleado.telefono}
                    </td>

                    <td>
                      {empleado.esAdministrador ||
                        empleado.es_administrador ||
                        "No"}
                    </td>

                    <td>
                      {empleado.usuario ||
                        "-"}
                    </td>

                    <td>
                      {obtenerNombreRol(
                        empleado.rol
                      )}
                    </td>

                    <td>
                      {obtenerNombreDistrito(
                        empleado.distrito
                      )}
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

export default Empleado;