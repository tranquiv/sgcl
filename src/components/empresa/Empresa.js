import { useState, useRef } from "react";
import "./Empresa.css";

function Empresa({
  empresas,
  setEmpresas,
  distritos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [ruc, setRuc] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [distrito, setDistrito] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [indiceActual, setIndiceActual] = useState(-1);

  // Código original para permitir modificar el código
  const [codigoOriginal, setCodigoOriginal] =
    useState("");

  // consulta | nuevo | editar
  const [modo, setModo] = useState("consulta");

  // Referencia al campo Código
  const codigoRef = useRef(null);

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

  // Verificar si el código ya existe
  // Se excluye el registro actualmente seleccionado
  const codigoExiste = empresas.some(
    (empresa, index) =>
      empresa.codigo.toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 4 && !codigoExiste;

  // ==============================
  // MANEJAR CÓDIGO
  // ==============================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const codigoNuevo = valor.slice(0, 4);

    setCodigo(codigoNuevo);

    // Si el código deja de ser válido,
    // se limpian los campos dependientes.
    if (codigoNuevo.length !== 4) {
      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");
    }
  };

  // ==============================
  // NUEVO
  // ==============================

  const nuevo = () => {
    setCodigo("");
    setNombre("");
    setRuc("");
    setDireccion("");
    setTelefono("");
    setCorreo("");
    setDistrito("");
    setEstado("Sí");

    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==============================
  // GUARDAR NUEVA EMPRESA
  // ==============================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "nuevo") {
      return;
    }

    if (codigo.trim() === "") {
      alert("Ingrese el código de la empresa.");
      return;
    }

    if (codigo.length !== 4) {
      alert(
        "El código de empresa debe tener exactamente 4 caracteres."
      );
      return;
    }

    if (codigoExiste) {
      alert(
        `El código de empresa "${codigo}" ya existe.`
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre de la empresa.");
      return;
    }

    if (ruc.trim() === "") {
      alert("Ingrese el RUC de la empresa.");
      return;
    }

    if (direccion.trim() === "") {
      alert("Ingrese la dirección de la empresa.");
      return;
    }

    if (telefono.trim() === "") {
      alert("Ingrese el teléfono de la empresa.");
      return;
    }

    if (correo.trim() === "") {
      alert("Ingrese el correo de la empresa.");
      return;
    }

    if (distrito === "") {
      alert("Seleccione el distrito.");
      return;
    }

    // Verificar que el distrito realmente exista
    const distritoExiste = distritos.some(
      (dist) => dist.codigo === distrito
    );

    if (!distritoExiste) {
      alert(
        "El distrito seleccionado no existe."
      );
      return;
    }

    if (estado.trim() === "") {
      alert("Seleccione el estado de la empresa.");
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/empresas",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            ruc: ruc.trim(),
            direccion: direccion.trim(),
            telefono: telefono.trim(),
            correo: correo.trim(),
            distrito: distrito,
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
            "Error al guardar la empresa."
        );
        return;
      }

      const empresaGuardada =
        datos.empresa || {
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          ruc: ruc.trim(),
          direccion: direccion.trim(),
          telefono: telefono.trim(),
          correo: correo.trim(),
          distrito: distrito,
          estado: estado,
        };

      setEmpresas([
        ...empresas,
        empresaGuardada,
      ]);

      alert(
        datos.mensaje ||
          "Empresa registrada correctamente."
      );

      setCodigo("");
      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");

    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ==============================
  // CARGAR EMPRESA
  // ==============================

  const cargarEmpresa = (indice) => {
    const empresa = empresas[indice];

    setCodigo(empresa.codigo);
    setNombre(empresa.nombre);
    setRuc(empresa.ruc || "");
    setDireccion(empresa.direccion || "");
    setTelefono(empresa.telefono || "");
    setCorreo(empresa.correo || "");
    setDistrito(empresa.distrito || "");
    setEstado(empresa.estado || "Sí");

    // Guardamos el código original
    setCodigoOriginal(empresa.codigo);

    setIndiceActual(indice);
    setModo("consulta");
  };

  // ==============================
  // NAVEGACIÓN
  // ==============================

  const primero = () => {
    if (empresas.length > 0) {
      cargarEmpresa(0);
    }
  };

  const anterior = () => {
    if (indiceActual > 0) {
      cargarEmpresa(indiceActual - 1);
    }
  };

  const siguiente = () => {
    if (
      indiceActual >= 0 &&
      indiceActual < empresas.length - 1
    ) {
      cargarEmpresa(indiceActual + 1);
    }
  };

  const ultimo = () => {
    if (empresas.length > 0) {
      cargarEmpresa(empresas.length - 1);
    }
  };

  // ==============================
  // EDITAR
  // ==============================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione una empresa para editar.");
      return;
    }

    setCodigoOriginal(
      empresas[indiceActual].codigo
    );

    setModo("editar");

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
      alert("Seleccione una empresa para editar.");
      return;
    }

    if (codigo.trim() === "") {
      alert("Ingrese el código de la empresa.");
      return;
    }

    if (codigo.length !== 4) {
      alert(
        "El código de empresa debe tener exactamente 4 caracteres."
      );
      return;
    }

    if (codigoExiste) {
      alert(
        `El código de empresa "${codigo}" ya existe.`
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre de la empresa.");
      return;
    }

    if (ruc.trim() === "") {
      alert("Ingrese el RUC de la empresa.");
      return;
    }

    if (direccion.trim() === "") {
      alert("Ingrese la dirección de la empresa.");
      return;
    }

    if (telefono.trim() === "") {
      alert("Ingrese el teléfono de la empresa.");
      return;
    }

    if (correo.trim() === "") {
      alert("Ingrese el correo de la empresa.");
      return;
    }

    if (distrito === "") {
      alert("Seleccione el distrito.");
      return;
    }

    // Verificar que el distrito exista
    const distritoExiste = distritos.some(
      (dist) => dist.codigo === distrito
    );

    if (!distritoExiste) {
      alert(
        "El distrito seleccionado no existe."
      );
      return;
    }

    if (estado.trim() === "") {
      alert("Seleccione el estado de la empresa.");
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empresas/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            ruc: ruc.trim(),
            direccion: direccion.trim(),
            telefono: telefono.trim(),
            correo: correo.trim(),
            distrito: distrito,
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
            "Error al modificar la empresa."
        );
        return;
      }

      const empresaActualizada =
        datos.empresa || {
          codigo: codigo.trim(),
          nombre: nombre.trim(),
          ruc: ruc.trim(),
          direccion: direccion.trim(),
          telefono: telefono.trim(),
          correo: correo.trim(),
          distrito: distrito,
          estado: estado,
        };

      const empresasActualizadas = [
        ...empresas,
      ];

      empresasActualizadas[indiceActual] =
        empresaActualizada;

      setEmpresas(empresasActualizadas);

      setCodigoOriginal(
        empresaActualizada.codigo
      );

      setEstado(
        empresaActualizada.estado || estado
      );

      alert(
        datos.mensaje ||
          "Datos de la empresa actualizados correctamente."
      );

      setModo("consulta");

    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ==============================
  // DESHACER
  // ==============================

  const deshacer = () => {
    if (modo === "editar") {
      if (indiceActual !== -1) {
        cargarEmpresa(indiceActual);
      }

      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setRuc("");
      setDireccion("");
      setTelefono("");
      setCorreo("");
      setDistrito("");
      setEstado("Sí");

      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");

      return;
    }

    alert("No hay cambios para deshacer.");
  };

  // ==============================
  // ACTIVAR / DESACTIVAR
  // ==============================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert(
        "Seleccione una empresa para activar o desactivar."
      );
      return;
    }

    const nuevoEstado =
      estado === "Sí" ? "No" : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empresas/${codigo}/estado`,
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
            "Error al cambiar el estado."
        );
        return;
      }

      const empresasActualizadas = [
        ...empresas,
      ];

      empresasActualizadas[indiceActual] = {
        ...empresasActualizadas[indiceActual],
        estado: nuevoEstado,
      };

      setEmpresas(empresasActualizadas);
      setEstado(nuevoEstado);

      if (nuevoEstado === "Sí") {
        alert("Empresa activada correctamente.");
      } else {
        alert("Empresa desactivada correctamente.");
      }

    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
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
  // VOLVER
  // ==============================

  const volver = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea volver sin guardar?"
      );

      if (!confirmar) {
        return;
      }
    }

    if (onVolver) {
      onVolver();
    }
  };

  return (
    <div className="empresa-container">

      {/* ==============================
          ENCABEZADO
      ============================== */}

      <div className="form-header">

        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>
            SGCL - Sistema de Gestión Ciclo Librería
          </p>
        </div>

        <div>
          <strong>MÓDULO</strong>
          <p>Empresa</p>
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

      {/* ==============================
          FORMULARIO
      ============================== */}

      <div className="empresa-formulario">

        <h2>Gestión de Datos de la Empresa</h2>

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          {/* CÓDIGO */}

          <div className="campo">

            <label>Código de Empresa</label>

            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: EMP1"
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
              codigoExiste && (
                <small className="error">
                  ⚠ El código "{codigo}" ya existe.
                </small>
              )}

          </div>

          {/* NOMBRE */}

          <div className="campo">

            <label>Nombre de Empresa</label>

            <input
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value.slice(0, 100))
              }
              placeholder="Ej: Librería Ciclo"
              maxLength={100}
              disabled={!formularioActivo || !codigoValido}
            />

            {formularioActivo && codigoValido && (
              <small className="contador">
                {nombre.length}/100
              </small>
            )}

          </div>

          {/* RUC */}

          <div className="campo">

            <label>RUC</label>

            <input
              type="text"
              value={ruc}
              onChange={(e) =>
                setRuc(e.target.value.slice(0, 20))
              }
              placeholder="Ej: 80000000-0"
              maxLength={20}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                nombre.trim() === ""
              }
            />

          </div>

          {/* TELÉFONO */}

          <div className="campo">

            <label>Teléfono</label>

            <input
              type="text"
              value={telefono}
              onChange={(e) =>
                setTelefono(
                  e.target.value.slice(0, 20)
                )
              }
              placeholder="Ej: 0981123456"
              maxLength={20}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                nombre.trim() === "" ||
                ruc.trim() === ""
              }
            />

          </div>

          {/* DIRECCIÓN */}

          <div className="campo campo-ancho">

            <label>Dirección</label>

            <input
              type="text"
              value={direccion}
              onChange={(e) =>
                setDireccion(
                  e.target.value.slice(0, 150)
                )
              }
              placeholder="Dirección de la empresa"
              maxLength={150}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                nombre.trim() === "" ||
                ruc.trim() === "" ||
                telefono.trim() === ""
              }
            />

            {formularioActivo &&
              direccion.length > 0 && (
                <small className="contador">
                  {direccion.length}/150
                </small>
              )}

          </div>

          {/* CORREO */}

          <div className="campo">

            <label>Correo electrónico</label>

            <input
              type="email"
              value={correo}
              onChange={(e) =>
                setCorreo(
                  e.target.value.slice(0, 100)
                )
              }
              placeholder="correo@ejemplo.com"
              maxLength={100}
              disabled={
                !formularioActivo ||
                !codigoValido ||
                nombre.trim() === "" ||
                ruc.trim() === "" ||
                telefono.trim() === "" ||
                direccion.trim() === ""
              }
            />

          </div>

          {/* DISTRITO */}

          <div className="campo">

            <label>Distrito</label>

            <select
              value={distrito}
              onChange={(e) =>
                setDistrito(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                nombre.trim() === "" ||
                ruc.trim() === "" ||
                telefono.trim() === "" ||
                direccion.trim() === "" ||
                correo.trim() === ""
              }
            >

              <option value="">
                Seleccione un distrito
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

          </div>

          {/* ESTADO */}

          <div className="campo">

            <label>Estado</label>

            <select
              value={estado}
              onChange={(e) =>
                setEstado(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                nombre.trim() === "" ||
                ruc.trim() === "" ||
                telefono.trim() === "" ||
                direccion.trim() === "" ||
                correo.trim() === "" ||
                distrito === ""
              }
            >

              <option value="Sí">Sí</option>
              <option value="No">No</option>

            </select>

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
            empresas.length === 0 ||
            indiceActual === 0
          }
        >
          ⏮ Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            indiceActual === -1 ||
            indiceActual >= empresas.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            empresas.length === 0 ||
            indiceActual === empresas.length - 1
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
          disabled={indiceActual === -1}
        >
          {estado === "Sí"
            ? "Desactivar"
            : "Activar"}
        </button>

        <button onClick={imprimir}>
          Imprimir
        </button>

      </div>

      {/* ==============================
          LISTADO
      ============================== */}

      <div className="empresa-listado">

        <div className="listado-header">

          <h2>Empresas Registradas</h2>

          <button onClick={imprimir}>
            🖨 Imprimir listado
          </button>

        </div>

        {empresas.length === 0 ? (

          <p>No hay empresas registradas.</p>

        ) : (

          <table>

            <thead>

              <tr>
                <th>#</th>
                <th>Código</th>
                <th>Empresa</th>
                <th>RUC</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Distrito</th>
                <th>Estado</th>
              </tr>

            </thead>

            <tbody>

              {empresas.map((empresa, index) => {

                const distritoEncontrado =
                  distritos.find(
                    (dist) =>
                      dist.codigo ===
                      empresa.distrito
                  );

                return (
                  <tr
                    key={empresa.codigo}
                    onClick={() =>
                      cargarEmpresa(index)
                    }
                    className={
                      indiceActual === index
                        ? "fila-seleccionada"
                        : ""
                    }
                  >

                    <td>{index + 1}</td>

                    <td>
                      {empresa.codigo}
                    </td>

                    <td>
                      {empresa.nombre}
                    </td>

                    <td>
                      {empresa.ruc}
                    </td>

                    <td>
                      {empresa.telefono}
                    </td>

                    <td>
                      {empresa.correo}
                    </td>

                    <td>
                      {distritoEncontrado
                        ? `${distritoEncontrado.codigo} - ${distritoEncontrado.nombre}`
                        : empresa.distrito}
                    </td>

                    <td>
                      <span
                        className={
                          empresa.estado === "Sí"
                            ? "estado-activo"
                            : "estado-inactivo"
                        }
                      >
                        {empresa.estado || "Sí"}
                      </span>
                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        )}

      </div>

      {/* ==============================
          VOLVER
      ============================== */}

      <div className="boton-volver">

        <button onClick={volver}>
          ← Volver
        </button>

      </div>

    </div>
  );
}

export default Empresa;