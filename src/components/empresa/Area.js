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

  // Guarda el código original cuando se entra en modo editar
  const [codigoOriginal, setCodigoOriginal] = useState("");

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

  // ==============================
  // VALIDAR CÓDIGO DUPLICADO
  // ==============================

  const codigoExiste = areas.some(
    (area, index) =>
      area.codigo.toUpperCase() ===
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

    if (codigoNuevo.length !== 4) {
      setNombre("");
      setEmpresa("");
      setEstado("Sí");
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
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // ==============================
  // GUARDAR NUEVA ÁREA
  // ==============================

  const guardar = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (modo !== "nuevo") {
      return;
    }

    if (codigo.trim() === "") {
      alert("Ingrese el código del área.");
      return;
    }

    if (codigo.length !== 4) {
      alert(
        "El código de área debe tener exactamente 4 caracteres."
      );
      return;
    }

    if (codigoExiste) {
      alert(
        `El código de área "${codigo}" ya existe.`
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre del área.");
      return;
    }

    if (empresa === "") {
      alert("Seleccione la empresa.");
      return;
    }

    // Verificar que la empresa exista
    const empresaExiste = empresas.some(
      (emp) => emp.codigo === empresa
    );

    if (!empresaExiste) {
      alert(
        "La empresa seleccionada no existe."
      );
      return;
    }

    if (estado.trim() === "") {
      alert("Seleccione el estado del área.");
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/areas",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            empresa,
            estado,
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
          "Error al registrar el área."
        );
        return;
      }

      const nuevaArea = {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        empresa,
        estado,
      };

      setAreas([
        ...areas,
        nuevaArea,
      ]);

      alert("Área registrada correctamente.");

      setCodigo("");
      setNombre("");
      setEmpresa("");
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
  // CARGAR ÁREA
  // ==============================

  const cargarArea = (indice) => {
    const area = areas[indice];

    setCodigo(area.codigo);
    setNombre(area.nombre);
    setEmpresa(area.empresa);
    setEstado(area.estado || "Sí");

    setIndiceActual(indice);
    setCodigoOriginal(area.codigo);
    setModo("consulta");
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
      alert("Seleccione un área para editar.");
      return;
    }

    setCodigoOriginal(
      areas[indiceActual].codigo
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
      alert("Seleccione un área para editar.");
      return;
    }

    if (codigo.trim() === "") {
      alert("Ingrese el código del área.");
      return;
    }

    if (codigo.length !== 4) {
      alert(
        "El código de área debe tener exactamente 4 caracteres."
      );
      return;
    }

    if (codigoExiste) {
      alert(
        `El código de área "${codigo}" ya existe.`
      );
      return;
    }

    if (nombre.trim() === "") {
      alert("Ingrese el nombre del área.");
      return;
    }

    if (empresa === "") {
      alert("Seleccione la empresa.");
      return;
    }

    // Verificar que la empresa exista
    const empresaExiste = empresas.some(
      (emp) => emp.codigo === empresa
    );

    if (!empresaExiste) {
      alert(
        "La empresa seleccionada no existe."
      );
      return;
    }

    if (estado.trim() === "") {
      alert("Seleccione el estado del área.");
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/areas/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            empresa,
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
          "Error al modificar el área."
        );
        return;
      }

      const areasActualizadas = [
        ...areas,
      ];

      areasActualizadas[indiceActual] = {
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        empresa,
        estado: datos.estado || estado,
      };

      setAreas(areasActualizadas);

      setCodigo(datos.codigo || codigo.trim());
      setNombre(datos.nombre || nombre.trim());
      setEmpresa(datos.empresa || empresa);
      setEstado(datos.estado || estado);

      setCodigoOriginal(
        datos.codigo || codigo.trim()
      );

      alert(
        "Datos del área actualizados correctamente."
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
        cargarArea(indiceActual);
      }

      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setNombre("");
      setEmpresa("");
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
          "Error al cambiar el estado del área."
        );
        return;
      }

      const areasActualizadas = [
        ...areas,
      ];

      areasActualizadas[indiceActual] = {
        ...areasActualizadas[indiceActual],
        estado: nuevoEstado,
      };

      setAreas(areasActualizadas);
      setEstado(nuevoEstado);

      if (nuevoEstado === "Sí") {
        alert("Área activada correctamente.");
      } else {
        alert("Área desactivada correctamente.");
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
    <div className="area-container">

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

      {/* ==============================
          FORMULARIO
      ============================== */}

      <div className="area-formulario">

        <h2>Gestión de Áreas</h2>

        <form
          onSubmit={
            modo === "editar"
              ? actualizar
              : guardar
          }
        >

          {/* CÓDIGO */}

          <div className="campo">

            <label>Código de Área</label>

            <input
              ref={codigoRef}
              type="text"
              value={codigo}
              onChange={manejarCodigo}
              placeholder="Ej: AR01"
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

            <label>Nombre del Área</label>

            <input
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(
                  e.target.value.slice(0, 100)
                )
              }
              placeholder="Ej: Administración"
              maxLength={100}
              disabled={
                !formularioActivo ||
                !codigoValido
              }
            />

            {formularioActivo &&
              codigoValido && (
                <small className="contador">
                  {nombre.length}/100
                </small>
              )}

          </div>

          {/* EMPRESA */}

          <div className="campo">

            <label>Empresa</label>

            <select
              value={empresa}
              onChange={(e) =>
                setEmpresa(e.target.value)
              }
              disabled={
                !formularioActivo ||
                !codigoValido ||
                nombre.trim() === ""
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
                empresa === ""
              }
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
            indiceActual <= 0
          }
        >
          ◀ Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            indiceActual === -1 ||
            indiceActual >= areas.length - 1
          }
        >
          Siguiente ▶
        </button>

        <button
          onClick={ultimo}
          disabled={
            areas.length === 0 ||
            indiceActual === areas.length - 1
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
            indiceActual === -1
          }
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

      <div className="area-listado">

        <div className="listado-header">

          <h2>Áreas Registradas</h2>

          <button onClick={imprimir}>
            🖨 Imprimir listado
          </button>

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

              {areas.map((area, index) => {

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
                      indiceActual === index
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
                          area.estado === "Sí"
                            ? "estado-activo"
                            : "estado-inactivo"
                        }
                      >
                        {area.estado || "Sí"}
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

export default Area;