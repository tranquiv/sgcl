import { useState, useRef } from "react";
import "./Rol.css";

function Rol({
roles,
setRoles,
areas,
onVolver,
}) {
const [codigo, setCodigo] = useState("");
const [nombre, setNombre] = useState("");
const [area, setArea] = useState("");
const [descripcion, setDescripcion] = useState("");

const [indiceActual, setIndiceActual] = useState(-1);
const [codigoOriginal, setCodigoOriginal] = useState("");

const [modo, setModo] = useState("consulta");

const [errores, setErrores] = useState({});

const codigoRef = useRef(null);
const nombreRef = useRef(null);
const areaRef = useRef(null);
const descripcionRef = useRef(null);

const campoActivoRef = useRef(null);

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
// FORMULARIO ACTIVO
// ==========================================

const formularioActivo =
modo === "nuevo" || modo === "editar";

// ==========================================
// VERIFICAR CÓDIGO REPETIDO
// ==========================================

const codigoExiste = roles.some(
(rol, index) =>
String(rol.codigo || "").toUpperCase() ===
codigo.toUpperCase() &&
index !== indiceActual
);

// ==========================================
// VERIFICAR ÁREA
// ==========================================

const areaExiste = areas.some(
(item) =>
String(item.codigo || "").toUpperCase() ===
area.toUpperCase()
);

// ==========================================
// CÓDIGO VÁLIDO
// ==========================================

// El código puede tener entre 1 y 10 caracteres
const codigoValido =
codigo.length >= 1 &&
codigo.length <= 10 &&
/^[A-Z0-9]+$/.test(codigo) &&
!codigoExiste;

// ==========================================
// OBTENER REFERENCIA DEL CAMPO
// ==========================================

const obtenerRefCampo = (campo) => {
if (campo === "codigo") {
return codigoRef;
}

if (campo === "nombre") {
  return nombreRef;
}

if (campo === "area") {
  return areaRef;
}

if (campo === "descripcion") {
  return descripcionRef;
}

return null;

};

// ==========================================
// MANTENER FOCO
// ==========================================

const mantenerFoco = (ref) => {
setTimeout(() => {
ref?.current?.focus();
}, 0);
};

// ==========================================
// REGISTRAR CAMPO ACTIVO
// ==========================================

const registrarCampo = (campo) => {
campoActivoRef.current = campo;
};

// ==========================================
// VALIDAR CÓDIGO
// ==========================================

const validarCodigo = () => {
if (!formularioActivo) {
return true;
}

if (!codigo || codigo.trim() === "") {
  setErrores((anteriores) => ({
    ...anteriores,
    codigo:
      "El campo Código de Rol no puede quedar vacío.",
  }));

  return false;
}

if (codigo.length > 10) {
  setErrores((anteriores) => ({
    ...anteriores,
    codigo:
      "El código de rol no puede superar los 10 caracteres.",
  }));

  return false;
}

if (!/^[A-Z0-9]+$/.test(codigo)) {
  setErrores((anteriores) => ({
    ...anteriores,
    codigo:
      "El código de rol debe contener solamente letras o números.",
  }));

  return false;
}

if (codigoExiste) {
  setErrores((anteriores) => ({
    ...anteriores,
    codigo:
      `El código de rol "${codigo}" ya existe.`,
  }));

  return false;
}

setErrores((anteriores) => {
  const nuevos = {
    ...anteriores,
  };

  delete nuevos.codigo;

  return nuevos;
});

return true;

};

// ==========================================
// VALIDAR NOMBRE
// ==========================================

const validarNombre = () => {
if (!formularioActivo) {
return true;
}

if (!nombre || nombre.trim() === "") {
  setErrores((anteriores) => ({
    ...anteriores,
    nombre:
      "El campo Nombre del Rol no puede quedar vacío.",
  }));

  return false;
}

setErrores((anteriores) => {
  const nuevos = {
    ...anteriores,
  };

  delete nuevos.nombre;

  return nuevos;
});

return true;

};

// ==========================================
// VALIDAR ÁREA
// ==========================================

const validarArea = () => {
if (!formularioActivo) {
return true;
}

if (!area || area.trim() === "") {
  setErrores((anteriores) => ({
    ...anteriores,
    area:
      "Debe seleccionar un área.",
  }));

  return false;
}

if (!areaExiste) {
  setErrores((anteriores) => ({
    ...anteriores,
    area:
      "El área seleccionada no existe.",
  }));

  return false;
}

setErrores((anteriores) => {
  const nuevos = {
    ...anteriores,
  };

  delete nuevos.area;

  return nuevos;
});

return true;

};

// ==========================================
// VALIDAR DESCRIPCIÓN
// ==========================================

const validarDescripcion = () => {
if (!formularioActivo) {
return true;
}

if (descripcion.length > 150) {
  setErrores((anteriores) => ({
    ...anteriores,
    descripcion:
      "La descripción no puede superar los 150 caracteres.",
  }));

  return false;
}

setErrores((anteriores) => {
  const nuevos = {
    ...anteriores,
  };

  delete nuevos.descripcion;

  return nuevos;
});

return true;

};

// ==========================================
// VALIDAR CAMPO
// ==========================================

const validarCampo = (campo) => {
if (campo === "codigo") {
return validarCodigo();
}

if (campo === "nombre") {
  return validarNombre();
}

if (campo === "area") {
  return validarArea();
}

if (campo === "descripcion") {
  return validarDescripcion();
}

return true;

};

// ==========================================
// CONTROLAR CAMBIO DE CAMPO
// ==========================================

const validarCampoActivoAntesDeSalir = (
e,
campoDestino
) => {
if (!formularioActivo) {
return true;
}

const campoActual =
  campoActivoRef.current;

if (!campoActual) {
  return true;
}

// Si se hace clic nuevamente sobre el mismo campo,
// no se bloquea.
if (campoActual === campoDestino) {
  return true;
}

// El campo actual debe ser válido antes de
// poder cambiar a cualquier otro campo.
if (!validarCampo(campoActual)) {
  e.preventDefault();
  e.stopPropagation();

  mantenerFoco(
    obtenerRefCampo(campoActual)
  );

  return false;
}

return true;

};

// ==========================================
// CONTROLAR TAB / ENTER
// ==========================================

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
      siguienteRef.current?.focus();
    }, 0);
  }
}

};

// ==========================================
// CONTROLAR CÓDIGO
// ==========================================

const manejarCodigo = (e) => {
const valor = e.target.value
.toUpperCase()
.replace(/[^A-Z0-9]/g, "");

const nuevoCodigo =
  valor.slice(0, 10);

setCodigo(nuevoCodigo);

// Si el código queda vacío,
// limpiar solamente los errores relacionados
// con los demás campos.
if (nuevoCodigo.length === 0) {
  setErrores((anteriores) => {
    const nuevos = {
      ...anteriores,
    };

    delete nuevos.nombre;
    delete nuevos.area;
    delete nuevos.descripcion;

    return nuevos;
  });
}

if (errores.codigo) {
  setErrores((anteriores) => {
    const nuevos = {
      ...anteriores,
    };

    delete nuevos.codigo;

    return nuevos;
  });
}

};

// ==========================================
// OBTENER NOMBRE DEL ÁREA
// ==========================================

const obtenerNombreArea = (codigoArea) => {
const areaEncontrada = areas.find(
(item) =>
String(item.codigo || "").toUpperCase() ===
String(codigoArea || "").toUpperCase()
);

return areaEncontrada
  ? areaEncontrada.nombre
  : codigoArea;

};

// ==========================================
// NUEVO
// ==========================================

const nuevo = () => {
if (formularioActivo) {
return;
}

setCodigo("");
setNombre("");
setArea("");
setDescripcion("");

setIndiceActual(-1);
setCodigoOriginal("");

setErrores({});

setModo("nuevo");

campoActivoRef.current = "codigo";

setTimeout(() => {
  codigoRef.current?.focus();
}, 0);

};

// ==========================================
// GUARDAR NUEVO
// ==========================================

const guardar = async (e) => {
if (e) {
e.preventDefault();
}

if (modo !== "nuevo") {
  alert(
    "Presione Nuevo para registrar un nuevo rol."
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

if (!validarArea()) {
  mantenerFoco(areaRef);
  return;
}

if (!validarDescripcion()) {
  mantenerFoco(descripcionRef);
  return;
}

try {
  const respuesta = await fetch(
    "http://localhost:5000/api/roles",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        codigo: codigo.trim().toUpperCase(),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        area: area.trim(),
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
      "Error al registrar el rol."
    );
    return;
  }

  const nuevoRol = {
    codigo:
      datos.codigo ||
      codigo.trim().toUpperCase(),

    nombre:
      datos.nombre ||
      nombre.trim(),

    descripcion:
      datos.descripcion ||
      descripcion.trim(),

    area:
      datos.area ||
      area.trim(),
  };

  setRoles([
    ...roles,
    nuevoRol,
  ]);

  alert(
    "Rol registrado correctamente."
  );

  setModo("consulta");
  setIndiceActual(
    roles.length
  );

  setCodigo(nuevoRol.codigo);
  setNombre(nuevoRol.nombre);
  setArea(nuevoRol.area);
  setDescripcion(
    nuevoRol.descripcion
  );

  setCodigoOriginal(
    nuevoRol.codigo
  );

  setErrores({});

  campoActivoRef.current = null;

} catch (error) {
  console.error(error);

  alert(
    "No se pudo conectar con el servidor."
  );
}

};

// ==========================================
// CARGAR ROL
// ==========================================

const cargarRol = (indice) => {
const rol = roles[indice];

if (!rol) {
  return;
}

setCodigo(rol.codigo);
setNombre(rol.nombre);
setArea(rol.area);
setDescripcion(
  rol.descripcion || ""
);

setIndiceActual(indice);

setCodigoOriginal(
  rol.codigo
);

setErrores({});

setModo("consulta");

campoActivoRef.current = null;

};

// ==========================================
// NAVEGACIÓN
// ==========================================

const confirmarCambioDuranteEdicion = () => {
if (!formularioActivo) {
return true;
}

return window.confirm(
  "Hay cambios sin finalizar. ¿Desea continuar sin guardar?"
);

};

const primero = () => {
if (
formularioActivo &&
!confirmarCambioDuranteEdicion()
) {
return;
}

if (roles.length > 0) {
  cargarRol(0);
}

};

const anterior = () => {
if (
formularioActivo &&
!confirmarCambioDuranteEdicion()
) {
return;
}

if (indiceActual > 0) {
  cargarRol(
    indiceActual - 1
  );
}

};

const siguiente = () => {
if (
formularioActivo &&
!confirmarCambioDuranteEdicion()
) {
return;
}

if (
  indiceActual >= 0 &&
  indiceActual <
    roles.length - 1
) {
  cargarRol(
    indiceActual + 1
  );
}

};

const ultimo = () => {
if (
formularioActivo &&
!confirmarCambioDuranteEdicion()
) {
return;
}

if (roles.length > 0) {
  cargarRol(
    roles.length - 1
  );
}

};

// ==========================================
// EDITAR
// ==========================================

const editar = () => {
if (indiceActual === -1) {
alert(
"Seleccione un rol para editar."
);
return;
}

if (formularioActivo) {
  return;
}

setCodigoOriginal(
  roles[indiceActual].codigo
);

setErrores({});

setModo("editar");

campoActivoRef.current =
  "codigo";

setTimeout(() => {
  codigoRef.current?.focus();
}, 0);

};

// ==========================================
// ACTUALIZAR ROL
// ==========================================

const actualizar = async (e) => {
if (e) {
e.preventDefault();
}

if (modo !== "editar") {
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

if (!validarArea()) {
  mantenerFoco(areaRef);
  return;
}

if (!validarDescripcion()) {
  mantenerFoco(descripcionRef);
  return;
}

try {
  const respuesta = await fetch(
    `http://localhost:5000/api/roles/${codigoOriginal}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        codigo: codigo.trim().toUpperCase(),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        area: area.trim(),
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
      "Error al modificar el rol."
    );
    return;
  }

  const rolActualizado = {
    codigo:
      datos.codigo ||
      codigo.trim().toUpperCase(),

    nombre:
      datos.nombre ||
      nombre.trim(),

    descripcion:
      datos.descripcion ||
      descripcion.trim(),

    area:
      datos.area ||
      area.trim(),
  };

  const rolesActualizados = [
    ...roles,
  ];

  rolesActualizados[
    indiceActual
  ] = rolActualizado;

  setRoles(
    rolesActualizados
  );

  setCodigo(
    rolActualizado.codigo
  );

  setNombre(
    rolActualizado.nombre
  );

  setArea(
    rolActualizado.area
  );

  setDescripcion(
    rolActualizado.descripcion
  );

  setCodigoOriginal(
    rolActualizado.codigo
  );

  setErrores({});

  alert(
    "Rol modificado correctamente."
  );

  setModo("consulta");

  campoActivoRef.current =
    null;

} catch (error) {
  console.error(error);

  alert(
    "No se pudo conectar con el servidor."
  );
}

};

// ==========================================
// DESHACER
// ==========================================

const deshacer = () => {
if (
modo === "editar" &&
indiceActual !== -1
) {
cargarRol(
indiceActual
);
return;
}

if (modo === "nuevo") {
  setCodigo("");
  setNombre("");
  setArea("");
  setDescripcion("");

  setIndiceActual(-1);
  setCodigoOriginal("");

  setErrores({});

  setModo("consulta");

  campoActivoRef.current =
    null;

  return;
}

alert(
  "No hay cambios para deshacer."
);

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
const confirmar =
window.confirm(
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
<div className="rol-container">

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
        Roles y Empleados - Roles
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

  <div className="rol-formulario">

    <h2>
      Gestión de Roles del Sistema
    </h2>

    <form
      onSubmit={
        modo === "editar"
          ? actualizar
          : guardar
      }
    >

      {/* CÓDIGO */}

      <div
        className="campo"
        onMouseDownCapture={(e) =>
          validarCampoActivoAntesDeSalir(
            e,
            "codigo"
          )
        }
      >

        <label htmlFor="codigoRol">
          Código de Rol
        </label>

        <input
          ref={codigoRef}
          id="codigoRol"
          type="text"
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
          placeholder="Ej: ADM1"
          maxLength={10}
          disabled={!formularioActivo}
          className={
            errores.codigo
              ? "campo-error"
              : ""
          }
        />

        {formularioActivo &&
          errores.codigo && (
            <small className="error">
              ⚠ {errores.codigo}
            </small>
          )}

        {formularioActivo &&
          !errores.codigo &&
          codigo.length > 0 &&
          codigo.length <= 10 &&
          !codigoExiste && (
            <small className="mensaje">
              ✓ Código disponible.
            </small>
          )}

        {formularioActivo &&
          !errores.codigo &&
          codigo.length === 0 && (
            <small className="mensaje">
              Ingrese un código de 1 a 10 caracteres.
            </small>
          )}

        {formularioActivo && (
          <small className="contador">
            {codigo.length}/10 caracteres
          </small>
        )}

      </div>

      {/* NOMBRE */}

      <div
        className="campo"
        onMouseDownCapture={(e) =>
          validarCampoActivoAntesDeSalir(
            e,
            "nombre"
          )
        }
      >

        <label htmlFor="nombreRol">
          Nombre del Rol
        </label>

        <input
          ref={nombreRef}
          id="nombreRol"
          type="text"
          value={nombre}
          onChange={(e) => {
            setNombre(
              e.target.value.slice(
                0,
                100
              )
            );

            if (errores.nombre) {
              setErrores(
                (anteriores) => {
                  const nuevos = {
                    ...anteriores,
                  };

                  delete nuevos.nombre;

                  return nuevos;
                }
              );
            }
          }}
          onFocus={() =>
            registrarCampo("nombre")
          }
          onKeyDown={(e) =>
            manejarTecla(
              e,
              validarNombre,
              areaRef,
              nombreRef
            )
          }
          placeholder="Ej: Administrador"
          maxLength={100}
          disabled={!formularioActivo}
          className={
            errores.nombre
              ? "campo-error"
              : ""
          }
        />

        {formularioActivo &&
          errores.nombre && (
            <small className="error">
              ⚠ {errores.nombre}
            </small>
          )}

        {formularioActivo && (
          <small className="contador">
            {nombre.length}/100 caracteres
          </small>
        )}

      </div>

      {/* ÁREA */}

      <div
        className="campo"
        onMouseDownCapture={(e) =>
          validarCampoActivoAntesDeSalir(
            e,
            "area"
          )
        }
      >

        <label htmlFor="areaRol">
          Área
        </label>

        <select
          ref={areaRef}
          id="areaRol"
          value={area}
          onChange={(e) => {
            setArea(
              e.target.value
            );

            if (errores.area) {
              setErrores(
                (anteriores) => {
                  const nuevos = {
                    ...anteriores,
                  };

                  delete nuevos.area;

                  return nuevos;
                }
              );
            }
          }}
          onFocus={() =>
            registrarCampo("area")
          }
          onKeyDown={(e) =>
            manejarTecla(
              e,
              validarArea,
              descripcionRef,
              areaRef
            )
          }
          disabled={!formularioActivo}
          className={
            errores.area
              ? "campo-error"
              : ""
          }
        >

          <option value="">
            {areas.length === 0
              ? "No hay áreas registradas"
              : "Seleccione un área"}
          </option>

          {areas.map(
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
          areas.length === 0 && (
            <small className="error">
              ⚠ Primero debe registrar al menos un área.
            </small>
          )}

        {formularioActivo &&
          errores.area && (
            <small className="error">
              ⚠ {errores.area}
            </small>
          )}

      </div>

      {/* DESCRIPCIÓN */}

      <div
        className="campo campo-ancho"
        onMouseDownCapture={(e) =>
          validarCampoActivoAntesDeSalir(
            e,
            "descripcion"
          )
        }
      >

        <label htmlFor="descripcionRol">
          Descripción
        </label>

        <textarea
          ref={descripcionRef}
          id="descripcionRol"
          value={descripcion}
          onChange={(e) =>
            setDescripcion(
              e.target.value.slice(
                0,
                150
              )
            )
          }
          onFocus={() =>
            registrarCampo(
              "descripcion"
            )
          }
          onKeyDown={(e) =>
            manejarTecla(
              e,
              validarDescripcion,
              null,
              descripcionRef
            )
          }
          placeholder="Descripción de las funciones del rol"
          maxLength={150}
          rows={4}
          disabled={!formularioActivo}
          className={
            errores.descripcion
              ? "campo-error"
              : ""
          }
        />

        {formularioActivo && (
          <small className="contador">
            {descripcion.length}/150 caracteres
          </small>
        )}

        {formularioActivo &&
          errores.descripcion && (
            <small className="error">
              ⚠ {errores.descripcion}
            </small>
          )}

      </div>

    </form>

  </div>

  {/* NAVEGACIÓN */}

  <div className="botones-navegacion">

    <button
      onClick={primero}
      disabled={
        roles.length === 0 ||
        formularioActivo
      }
    >
      ⏮ Primero
    </button>

    <button
      onClick={anterior}
      disabled={
        roles.length === 0 ||
        indiceActual <= 0 ||
        formularioActivo
      }
    >
      ◀ Anterior
    </button>

    <button
      onClick={siguiente}
      disabled={
        roles.length === 0 ||
        indiceActual === -1 ||
        indiceActual >=
          roles.length - 1 ||
        formularioActivo
      }
    >
      Siguiente ▶
    </button>

    <button
      onClick={ultimo}
      disabled={
        roles.length === 0 ||
        formularioActivo
      }
    >
      Último ⏭
    </button>

  </div>

  {/* OPERACIONES */}

  <div className="botones-operacion">

    <button
      onClick={nuevo}
      disabled={formularioActivo}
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
        !formularioActivo
      }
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
      disabled={
        !formularioActivo
      }
    >
      Deshacer
    </button>

  </div>

  {/* LISTADO */}

  <div className="rol-listado">

    <div className="listado-header">

      <div>
        <h2>
          Roles Registrados
        </h2>

        <p>
          Seleccione un registro para consultar sus datos.
        </p>
      </div>

      <button
        className="btn-imprimir"
        onClick={imprimir}
        disabled={
          roles.length === 0
        }
      >
        🖨 Imprimir listado
      </button>

    </div>

    {roles.length === 0 ? (

      <div className="lista-vacia">

        <p>
          No hay roles registrados.
        </p>

        <small>
          Presione "Nuevo" para registrar el primer rol.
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
              <th>Área</th>
              <th>Descripción</th>
            </tr>

          </thead>

          <tbody>

            {roles.map(
              (rol, index) => (

                <tr
                  key={rol.codigo}
                  onClick={() =>
                    !formularioActivo &&
                    cargarRol(index)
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
                    {rol.codigo}
                  </td>

                  <td>
                    {rol.nombre}
                  </td>

                  <td>
                    {obtenerNombreArea(
                      rol.area
                    )}
                  </td>

                  <td>
                    {rol.descripcion ||
                      "-"}
                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>

    )}

  </div>

  {/* VOLVER */}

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

export default Rol;