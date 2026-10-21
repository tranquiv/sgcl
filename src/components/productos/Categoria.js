import { useState, useRef } from "react";
import "./Categoria.css";

function Categoria({
  familias,
  categorias,
  setCategorias,
  onVolver,
}) {
  // =========================================================
  // ESTADOS DEL FORMULARIO
  // =========================================================

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [familia, setFamilia] = useState("");
  const [estado, setEstado] = useState("Sí");

  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");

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

  // =========================================================
  // REFERENCIAS
  // =========================================================

  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const familiaRef = useRef(null);
  const estadoRef = useRef(null);

  // =========================================================
  // FORMULARIO ACTIVO
  // =========================================================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // =========================================================
  // VALIDACIÓN DEL CÓDIGO
  // =========================================================

  const codigoExiste = categorias.some(
    (categoria, index) =>
      String(categoria.codigo).toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  const codigoValido =
    codigo.length === 6 &&
    /^[A-Z0-9]{6}$/.test(codigo) &&
    !codigoExiste;

  // =========================================================
  // VALIDACIÓN DE FAMILIA
  // =========================================================

  const familiaValida = familias.some(
    (item) =>
      String(item.codigo) === String(familia) &&
      item.estado === "Sí"
  );

  // =========================================================
  // VALIDACIÓN DEL CÓDIGO AL SALIR
  // =========================================================

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return;

    if (codigo.length === 0) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código debe tener 6 caracteres.",
      }));
      return;
    }

    if (codigo.length < 6) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código debe tener 6 caracteres.",
      }));
      return;
    }

    if (codigoExiste) {
      setErrores((prev) => ({
        ...prev,
        codigo: `El código de categoría "${codigo.toUpperCase()}" ya existe.`,
      }));
      return;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.codigo;
      return nuevosErrores;
    });
  };

  // =========================================================
  // VALIDACIÓN DEL CÓDIGO PARA MOVERSE
  // =========================================================

  const validarCodigoParaMover = () => {
    if (!codigoValido) {
      if (codigoExiste) {
        setErrores((prev) => ({
          ...prev,
          codigo: `El código de categoría "${codigo.toUpperCase()}" ya existe.`,
        }));
      } else {
        setErrores((prev) => ({
          ...prev,
          codigo: "El código debe tener 6 caracteres.",
        }));
      }

      codigoRef.current?.focus();
      return false;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.codigo;
      return nuevosErrores;
    });

    return true;
  };

  // =========================================================
  // VALIDACIÓN DEL NOMBRE AL SALIR
  // =========================================================

  const validarNombreAlSalir = () => {
    if (!formularioActivo) return;

    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre de la categoría es obligatorio.",
      }));
      return;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.nombre;
      return nuevosErrores;
    });
  };

  // =========================================================
  // VALIDACIÓN DEL NOMBRE PARA MOVERSE
  // =========================================================

  const validarNombreParaMover = () => {
    if (!nombre.trim()) {
      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre de la categoría es obligatorio.",
      }));

      nombreRef.current?.focus();
      return false;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.nombre;
      return nuevosErrores;
    });

    return true;
  };

  // =========================================================
  // VALIDACIÓN DE FAMILIA AL SALIR
  // =========================================================

  const validarFamiliaAlSalir = () => {
    if (!formularioActivo) return;

    if (!familiaValida) {
      setErrores((prev) => ({
        ...prev,
        familia: "Seleccione una familia válida y activa.",
      }));
      return;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.familia;
      return nuevosErrores;
    });
  };

  // =========================================================
  // VALIDACIÓN DE FAMILIA PARA MOVERSE
  // =========================================================

  const validarFamiliaParaMover = () => {
    if (!familiaValida) {
      setErrores((prev) => ({
        ...prev,
        familia: "Seleccione una familia válida y activa.",
      }));

      familiaRef.current?.focus();
      return false;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.familia;
      return nuevosErrores;
    });

    return true;
  };

  // =========================================================
  // MANEJAR INTENTO DE NOMBRE
  // =========================================================

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;

    if (!codigoValido) {
      e.preventDefault();

      const valido = validarCodigoParaMover();

      if (!valido) {
        codigoRef.current?.focus();
      }
    }
  };

  // =========================================================
  // MANEJAR INTENTO DE FAMILIA
  // =========================================================

  const manejarIntentoFamilia = (e) => {
    if (!formularioActivo) return;

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoParaMover();
      codigoRef.current?.focus();
      return;
    }

    if (!nombre.trim()) {
      e.preventDefault();

      validarNombreParaMover();
      nombreRef.current?.focus();
    }
  };

  // =========================================================
  // MANEJAR INTENTO DE ESTADO
  // =========================================================

  const manejarIntentoEstado = (e) => {
    if (!formularioActivo) return;

    if (!codigoValido) {
      e.preventDefault();

      validarCodigoParaMover();
      codigoRef.current?.focus();
      return;
    }

    if (!nombre.trim()) {
      e.preventDefault();

      validarNombreParaMover();
      nombreRef.current?.focus();
      return;
    }

    if (!familiaValida) {
      e.preventDefault();

      validarFamiliaParaMover();
      familiaRef.current?.focus();
    }
  };

  // =========================================================
  // VALIDACIÓN DEL CÓDIGO CON TAB / ENTER
  // =========================================================

  const validarCodigo = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;

    if (!codigoValido) {
      e.preventDefault();

      if (codigoExiste) {
        setErrores((prev) => ({
          ...prev,
          codigo: `El código de categoría "${codigo.toUpperCase()}" ya existe.`,
        }));

        alert(
          `El código de categoría "${codigo.toUpperCase()}" ya existe.`
        );
      } else {
        setErrores((prev) => ({
          ...prev,
          codigo: "El código debe tener 6 caracteres.",
        }));

        alert("El código debe tener 6 caracteres.");
      }

      codigoRef.current?.focus();
      return;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.codigo;
      return nuevosErrores;
    });

    if (e.key === "Enter") {
      e.preventDefault();
      nombreRef.current?.focus();
    }
  };

  // =========================================================
  // VALIDACIÓN DEL NOMBRE CON TAB / ENTER
  // =========================================================

  const validarNombre = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;

    if (!nombre.trim()) {
      e.preventDefault();

      setErrores((prev) => ({
        ...prev,
        nombre: "El nombre de la categoría es obligatorio.",
      }));

      alert("Ingrese el nombre de la categoría.");
      nombreRef.current?.focus();
      return;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.nombre;
      return nuevosErrores;
    });

    if (e.key === "Enter") {
      e.preventDefault();
      familiaRef.current?.focus();
    }
  };

  // =========================================================
  // VALIDACIÓN DE FAMILIA CON TAB / ENTER
  // =========================================================

  const validarFamilia = (e) => {
    if (e.key !== "Tab" && e.key !== "Enter") return;

    if (!familiaValida) {
      e.preventDefault();

      setErrores((prev) => ({
        ...prev,
        familia: "Seleccione una familia válida y activa.",
      }));

      alert("Seleccione una familia válida y activa.");
      familiaRef.current?.focus();
      return;
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.familia;
      return nuevosErrores;
    });

    if (e.key === "Enter") {
      e.preventDefault();
      estadoRef.current?.focus();
    }
  };

  // =========================================================
  // MANEJAR CÓDIGO
  // =========================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);

    setCodigo(valor);

    if (valor.length < 6) {
      setNombre("");
      setFamilia("");
      setEstado("Sí");
    }

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.codigo;
      delete nuevosErrores.nombre;
      delete nuevosErrores.familia;
      return nuevosErrores;
    });
  };

  // =========================================================
  // MANEJAR NOMBRE
  // =========================================================

  const manejarNombre = (e) => {
    const valor = e.target.value.slice(0, 100);

    setNombre(valor);

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.nombre;
      delete nuevosErrores.familia;
      return nuevosErrores;
    });
  };

  // =========================================================
  // MANEJAR FAMILIA
  // =========================================================

  const manejarFamilia = (e) => {
    setFamilia(e.target.value);

    setErrores((prev) => {
      const nuevosErrores = { ...prev };
      delete nuevosErrores.familia;
      return nuevosErrores;
    });
  };

  // =========================================================
  // MANEJAR ESTADO
  // =========================================================

  const manejarEstado = (e) => {
    setEstado(e.target.value);
  };

  // =========================================================
  // LIMPIAR FORMULARIO
  // =========================================================

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setFamilia("");
    setEstado("Sí");

    setCodigoOriginal("");

    setIndiceActual(-1);

    setErrores({});
  };

  // =========================================================
  // NUEVO
  // =========================================================

  const nuevo = () => {
    limpiarFormulario();

    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // =========================================================
  // GUARDAR
  // =========================================================

  const guardar = async () => {
    if (modo !== "nuevo") {
      alert("Debe seleccionar Nuevo para registrar una categoría.");
      return;
    }

    if (!validarCodigoParaMover()) {
      alert(
        codigoExiste
          ? `El código de categoría "${codigo.toUpperCase()}" ya existe.`
          : "El código debe tener 6 caracteres."
      );
      return;
    }

    if (!validarNombreParaMover()) {
      alert("Ingrese el nombre de la categoría.");
      return;
    }

    if (!validarFamiliaParaMover()) {
      alert("Seleccione una familia válida y activa.");
      return;
    }

    try {
      const respuesta = await fetch(
        "http://localhost:5000/api/categorias",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            familia,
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
            "Error al registrar la categoría."
        );
        return;
      }

      const nuevaCategoria = {
        codigo: codigo.toUpperCase(),
        nombre: nombre.trim(),
        familia,
        estado,
      };

      setCategorias([
        ...categorias,
        nuevaCategoria,
      ]);

      setIndiceActual(categorias.length);
      setModo("consulta");
      setCodigoOriginal(codigo.toUpperCase());
      setErrores({});

      alert("Categoría guardada correctamente.");
    } catch (error) {
      console.error(error);

      alert("No se pudo conectar con el servidor.");
    }
  };

  // =========================================================
  // EDITAR
  // =========================================================

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione una categoría para editar.");
      return;
    }

    setCodigoOriginal(codigo);
    setModo("editar");
    setErrores({});

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 0);
  };

  // =========================================================
  // ACTUALIZAR
  // =========================================================

  const actualizar = async () => {
    if (modo !== "editar") {
      alert(
        "Debe seleccionar Editar para modificar una categoría."
      );
      return;
    }

    if (!validarCodigoParaMover()) {
      alert(
        codigoExiste
          ? `El código de categoría "${codigo.toUpperCase()}" ya existe.`
          : "El código debe tener 6 caracteres."
      );
      return;
    }

    if (!validarNombreParaMover()) {
      alert("Ingrese el nombre de la categoría.");
      return;
    }

    if (!validarFamiliaParaMover()) {
      alert("Seleccione una familia válida y activa.");
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/categorias/${codigoOriginal}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codigo: codigo.toUpperCase(),
            nombre: nombre.trim(),
            familia,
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
            "Error al modificar la categoría."
        );
        return;
      }

      const categoriasActualizadas = [
        ...categorias,
      ];

      categoriasActualizadas[indiceActual] = {
        ...categoriasActualizadas[indiceActual],
        codigo: codigo.toUpperCase(),
        nombre: nombre.trim(),
        familia,
        estado,
      };

      setCategorias(categoriasActualizadas);

      setCodigoOriginal(codigo.toUpperCase());

      setModo("consulta");

      setErrores({});

      alert("Categoría actualizada correctamente.");
    } catch (error) {
      console.error(error);

      alert("No se pudo conectar con el servidor.");
    }
  };

  // =========================================================
  // CARGAR CATEGORÍA
  // =========================================================

  const cargarCategoria = (indice) => {
    if (
      indice < 0 ||
      indice >= categorias.length
    ) {
      return;
    }

    const categoria = categorias[indice];

    setCodigo(categoria.codigo);
    setNombre(categoria.nombre);
    setFamilia(categoria.familia);
    setEstado(categoria.estado);

    setCodigoOriginal(categoria.codigo);

    setIndiceActual(indice);

    setErrores({});

    setModo("consulta");
  };

  // =========================================================
  // DESHACER
  // =========================================================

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
      cargarCategoria(indiceActual);
      setModo("consulta");
      setErrores({});
    }
  };

  // =========================================================
  // PRIMERO
  // =========================================================

  const primero = () => {
    if (categorias.length > 0) {
      cargarCategoria(0);
    }
  };

  // =========================================================
  // ANTERIOR
  // =========================================================

  const anterior = () => {
    if (categorias.length === 0) return;

    const indice =
      indiceActual <= 0
        ? 0
        : indiceActual - 1;

    cargarCategoria(indice);
  };

  // =========================================================
  // SIGUIENTE
  // =========================================================

  const siguiente = () => {
    if (categorias.length === 0) return;

    const indice =
      indiceActual < 0
        ? 0
        : indiceActual >= categorias.length - 1
        ? categorias.length - 1
        : indiceActual + 1;

    cargarCategoria(indice);
  };

  // =========================================================
  // ÚLTIMO
  // =========================================================

  const ultimo = () => {
    if (categorias.length > 0) {
      cargarCategoria(
        categorias.length - 1
      );
    }
  };

  // =========================================================
  // ACTIVAR / DESACTIVAR
  // =========================================================

  const activarDesactivar = async () => {
    if (indiceActual === -1) {
      alert("Seleccione una categoría.");
      return;
    }

    const nuevoEstado =
      estado === "Sí"
        ? "No"
        : "Sí";

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/categorias/${codigo}/estado`,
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
            "Error al actualizar el estado."
        );
        return;
      }

      const categoriasActualizadas = [
        ...categorias,
      ];

      categoriasActualizadas[indiceActual] = {
        ...categoriasActualizadas[indiceActual],
        estado: nuevoEstado,
      };

      setCategorias(
        categoriasActualizadas
      );

      setEstado(nuevoEstado);

      alert("Estado actualizado correctamente.");
    } catch (error) {
      console.error(error);

      alert("No se pudo conectar con el servidor.");
    }
  };

  // =========================================================
  // IMPRIMIR
  // =========================================================

  const imprimir = () => {
    window.print();
  };

  // =========================================================
  // VOLVER
  // =========================================================

  const volver = () => {
    if (
      modo === "nuevo" ||
      modo === "editar"
    ) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea volver sin guardar?"
      );

      if (!confirmar) return;
    }

    onVolver();
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="categoria-container">

      {/* =====================================================
          ENCABEZADO
      ===================================================== */}

      <div className="form-header">

        <div>
          <strong>Datos de la Empresa</strong>
          <p>Librería Ciclo</p>
        </div>

        <div>
          <strong>Módulo</strong>
          <p>Productos</p>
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

      {/* =====================================================
          FORMULARIO
      ===================================================== */}

      <div className="categoria-formulario">

        <h2>Registro de Categorías</h2>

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
            onBlur={validarCodigoAlSalir}
            onKeyDown={validarCodigo}
            disabled={!formularioActivo}
            maxLength={6}
            className={
              errores.codigo
                ? "campo-error"
                : ""
            }
          />

          {codigo.length < 6 && (
            <span className="mensaje">
              El código debe tener 6 caracteres.
            </span>
          )}

          {codigoExiste && (
            <span className="error">
              ⚠ El código de categoría "{codigo.toUpperCase()}" ya existe.
            </span>
          )}

          {codigoValido && (
            <span className="mensaje">
              ✓ Código disponible.
            </span>
          )}

          {errores.codigo &&
            !codigoExiste &&
            codigo.length >= 6 && (
              <span className="error">
                {errores.codigo}
              </span>
            )}

          <span className="contador">
            {codigo.length}/6
          </span>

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
            onChange={manejarNombre}
            onBlur={validarNombreAlSalir}
            onKeyDown={validarNombre}
            onMouseDown={manejarIntentoNombre}
            disabled={
              !formularioActivo ||
              !codigoValido
            }
            maxLength={100}
            className={
              errores.nombre
                ? "campo-error"
                : ""
            }
          />

          {errores.nombre && (
            <span className="error">
              {errores.nombre}
            </span>
          )}

          <span className="contador">
            {nombre.length}/100
          </span>

        </div>

        {/* FAMILIA */}

        <div className="campo">

          <label htmlFor="familia">
            Familia
          </label>

          <select
            id="familia"
            ref={familiaRef}
            value={familia}
            onChange={manejarFamilia}
            onBlur={validarFamiliaAlSalir}
            onKeyDown={validarFamilia}
            onMouseDown={manejarIntentoFamilia}
            disabled={
              !formularioActivo ||
              !codigoValido ||
              !nombre.trim()
            }
            className={
              errores.familia
                ? "campo-error"
                : ""
            }
          >

            <option value="">
              Seleccione...
            </option>

            {familias
              .filter(
                (item) =>
                  item.estado === "Sí"
              )
              .map((item) => (
                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} - {item.nombre}
                </option>
              ))}

          </select>

          {errores.familia && (
            <span className="error">
              {errores.familia}
            </span>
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
            onChange={manejarEstado}
            onMouseDown={manejarIntentoEstado}
            disabled={
              !formularioActivo ||
              !codigoValido ||
              !nombre.trim() ||
              !familiaValida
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

      </div>

      {/* =====================================================
          NAVEGACIÓN
      ===================================================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={categorias.length === 0}
        >
          Primero
        </button>

        <button
          onClick={anterior}
          disabled={categorias.length === 0}
        >
          Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={categorias.length === 0}
        >
          Siguiente
        </button>

        <button
          onClick={ultimo}
          disabled={categorias.length === 0}
        >
          Último
        </button>

      </div>

      {/* =====================================================
          OPERACIONES
      ===================================================== */}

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
            modo !== "consulta"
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
            modo !== "consulta"
          }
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

      {/* =====================================================
          LISTADO
      ===================================================== */}

      <div className="categoria-listado">

        <h2>
          Categorías Registradas
        </h2>

        <p>
          Seleccione una categoría de la lista
          para consultar o modificar sus datos.
        </p>

        <table>

          <thead>

            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Categoría</th>
              <th>Familia</th>
              <th>Estado</th>
            </tr>

          </thead>

          <tbody>

            {categorias.length === 0 ? (

              <tr>
                <td colSpan="5">
                  No existen categorías registradas.
                </td>
              </tr>

            ) : (

              categorias.map(
                (categoria, index) => {

                  const familiaEncontrada =
                    familias.find(
                      (item) =>
                        String(item.codigo) ===
                        String(categoria.familia)
                    );

                  return (

                    <tr
                      key={index}
                      className={
                        index === indiceActual
                          ? "fila-seleccionada"
                          : ""
                      }
                      onClick={() =>
                        cargarCategoria(index)
                      }
                    >

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {categoria.codigo}
                      </td>

                      <td>
                        {categoria.nombre}
                      </td>

                      <td>
                        {familiaEncontrada
                          ? `${familiaEncontrada.codigo} - ${familiaEncontrada.nombre}`
                          : categoria.familia}
                      </td>

                      <td
                        className={
                          categoria.estado === "Sí"
                            ? "estado-activo"
                            : "estado-inactivo"
                        }
                      >
                        {categoria.estado}
                      </td>

                    </tr>

                  );
                }
              )

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Categoria;