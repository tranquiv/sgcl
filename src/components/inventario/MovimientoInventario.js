import { useEffect, useRef, useState } from "react";
import "./MovimientoInventario.css";

function MovimientoInventario({
  movimientos,
  setMovimientos,
  productos,
  empleados,
  onVolver,
}) {
  const [modo, setModo] = useState("consulta");
  const [indiceSeleccionado, setIndiceSeleccionado] =
    useState(null);
  const [codigoOriginal, setCodigoOriginal] =
    useState("");

  const [codigo, setCodigo] = useState("");
  const [producto, setProducto] = useState("");
  const [tipoMovimiento, setTipoMovimiento] =
    useState("");
  const [cantidad, setCantidad] = useState("");
  const [motivo, setMotivo] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [fechaMovimiento, setFechaMovimiento] =
    useState("");

  const [errores, setErrores] = useState({});

  const codigoRef = useRef(null);
  const productoRef = useRef(null);
  const tipoRef = useRef(null);
  const cantidadRef = useRef(null);
  const motivoRef = useRef(null);
  const empleadoRef = useRef(null);

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  /* =========================================================
     FECHA Y HORA
  ========================================================= */

  const obtenerFechaHora = () => {
    const ahora = new Date();

    return (
      ahora.toLocaleDateString("es-PY") +
      " " +
      ahora.toLocaleTimeString("es-PY", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  /* =========================================================
     LIMPIAR FORMULARIO
  ========================================================= */

  const limpiarFormulario = () => {
    setCodigo("");
    setProducto("");
    setTipoMovimiento("");
    setCantidad("");
    setMotivo("");
    setEmpleado("");
    setFechaMovimiento("");

    setIndiceSeleccionado(null);
    setCodigoOriginal("");
    setErrores({});
  };

  /* =========================================================
     CARGAR MOVIMIENTO
  ========================================================= */

  const cargarMovimiento = (indice) => {
    const movimiento = movimientos[indice];

    if (!movimiento) return;

    setIndiceSeleccionado(indice);

    setCodigo(
      movimiento.codigo || ""
    );

    setCodigoOriginal(
      movimiento.codigo || ""
    );

    setProducto(
      movimiento.producto || ""
    );

    setTipoMovimiento(
      movimiento.tipoMovimiento || ""
    );

    setCantidad(
      String(movimiento.cantidad ?? "")
    );

    setMotivo(
      movimiento.motivo || ""
    );

    setEmpleado(
      movimiento.empleado || ""
    );

    setFechaMovimiento(
      movimiento.fechaMovimiento || ""
    );

    setErrores({});
    setModo("consulta");
  };

  /* =========================================================
     EXISTENCIA DE CÓDIGO
  ========================================================= */

  const existeCodigo = (
    valor,
    indiceExcluir = null
  ) => {
    return movimientos.some(
      (item, index) =>
        String(item.codigo)
          .toUpperCase() ===
          String(valor)
            .toUpperCase() &&
        index !== indiceExcluir
    );
  };

  /* =========================================================
     EXISTENCIA DE PRODUCTO
  ========================================================= */

  const productoEsValido = () => {
    return productos.some(
      (item) =>
        String(item.codigo) ===
          String(producto) &&
        item.estado !== "No"
    );
  };

  /* =========================================================
     EXISTENCIA DE EMPLEADO
  ========================================================= */

  const empleadoEsValido = () => {
    return empleados.some(
      (item) =>
        String(item.codigo) ===
        String(empleado)
    );
  };

  /* =========================================================
     VALIDAR CÓDIGO
  ========================================================= */

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    const codigoLimpio =
      codigo.trim().toUpperCase();

    if (!codigoLimpio) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código del movimiento es obligatorio.",
      }));

      return false;
    }

    if (codigoLimpio.length > 15) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código no puede superar los 15 caracteres.",
      }));

      return false;
    }

    if (
      existeCodigo(
        codigoLimpio,
        modo === "editar"
          ? indiceSeleccionado
          : null
      )
    ) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          `El código "${codigoLimpio}" ya existe.`,
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    return true;
  };

  const validarCodigoAlSalir = () => {
    validarCodigoParaMover();
  };

  /* =========================================================
     VALIDAR PRODUCTO
  ========================================================= */

  const validarProductoParaMover = () => {
    if (!formularioActivo) return true;

    if (!producto) {
      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto es obligatorio.",
      }));

      return false;
    }

    if (!productoEsValido()) {
      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto seleccionado no existe o está inactivo.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      producto: "",
    }));

    return true;
  };

  const validarProductoAlSalir = () => {
    validarProductoParaMover();
  };

  /* =========================================================
     VALIDAR TIPO DE MOVIMIENTO
  ========================================================= */

  const validarTipoParaMover = () => {
    if (!formularioActivo) return true;

    if (!tipoMovimiento) {
      setErrores((prev) => ({
        ...prev,
        tipoMovimiento:
          "El tipo de movimiento es obligatorio.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      tipoMovimiento: "",
    }));

    return true;
  };

  const validarTipoAlSalir = () => {
    validarTipoParaMover();
  };

  /* =========================================================
     VALIDAR CANTIDAD
  ========================================================= */

  const validarCantidadParaMover = () => {
    if (!formularioActivo) return true;

    if (cantidad === "") {
      setErrores((prev) => ({
        ...prev,
        cantidad:
          "La cantidad es obligatoria.",
      }));

      return false;
    }

    const cantidadNumero =
      Number(cantidad);

    if (
      !Number.isInteger(
        cantidadNumero
      ) ||
      cantidadNumero <= 0
    ) {
      setErrores((prev) => ({
        ...prev,
        cantidad:
          "La cantidad debe ser un número entero mayor a 0.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      cantidad: "",
    }));

    return true;
  };

  const validarCantidadAlSalir = () => {
    validarCantidadParaMover();
  };

  /* =========================================================
     VALIDAR MOTIVO
  ========================================================= */

  const validarMotivoParaMover = () => {
    if (!formularioActivo) return true;

    if (!motivo.trim()) {
      setErrores((prev) => ({
        ...prev,
        motivo:
          "El motivo del movimiento es obligatorio.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      motivo: "",
    }));

    return true;
  };

  const validarMotivoAlSalir = () => {
    validarMotivoParaMover();
  };

  /* =========================================================
     VALIDAR EMPLEADO
  ========================================================= */

  const validarEmpleadoParaMover = () => {
    if (!formularioActivo) return true;

    if (!empleado) {
      setErrores((prev) => ({
        ...prev,
        empleado:
          "El empleado responsable es obligatorio.",
      }));

      return false;
    }

    if (!empleadoEsValido()) {
      setErrores((prev) => ({
        ...prev,
        empleado:
          "El empleado seleccionado no existe.",
      }));

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      empleado: "",
    }));

    return true;
  };

  const validarEmpleadoAlSalir = () => {
    validarEmpleadoParaMover();
  };

  /* =========================================================
     OBTENER CAMPO ACTUAL
     
     IMPORTANTE:
     No existe orden entre los campos.
     
     Solo importa cuál campo tiene actualmente
     el foco.
  ========================================================= */

  const obtenerCampoActual = () => {
    const activo =
      document.activeElement;

    if (
      activo === codigoRef.current
    ) {
      return {
        validar:
          validarCodigoParaMover,
        ref: codigoRef,
      };
    }

    if (
      activo === productoRef.current
    ) {
      return {
        validar:
          validarProductoParaMover,
        ref: productoRef,
      };
    }

    if (
      activo === tipoRef.current
    ) {
      return {
        validar:
          validarTipoParaMover,
        ref: tipoRef,
      };
    }

    if (
      activo === cantidadRef.current
    ) {
      return {
        validar:
          validarCantidadParaMover,
        ref: cantidadRef,
      };
    }

    if (
      activo === motivoRef.current
    ) {
      return {
        validar:
          validarMotivoParaMover,
        ref: motivoRef,
      };
    }

    if (
      activo === empleadoRef.current
    ) {
      return {
        validar:
          validarEmpleadoParaMover,
        ref: empleadoRef,
      };
    }

    return null;
  };

  /* =========================================================
     BLOQUEAR CAMBIO DE CAMPO
     
     REGLA:
     
     Campo actual inválido
       ↓
     se cancela el clic
       ↓
     el foco permanece en ese campo
     
     Campo actual válido
       ↓
     se permite ir a CUALQUIER otro campo
  ========================================================= */

  const bloquearCambioDeCampo = (e) => {
    if (!formularioActivo) return;

    const campoActual =
      obtenerCampoActual();

    if (!campoActual) return;

    const valido =
      campoActual.validar();

    if (!valido) {
      e.preventDefault();

      setTimeout(() => {
        campoActual.ref.current?.focus();
      }, 0);
    }
  };

  /* =========================================================
     MANEJADORES DE CLIC
     
     Todos usan exactamente la misma lógica.
  ========================================================= */

  const manejarIntentoCodigo = (e) => {
    bloquearCambioDeCampo(e);
  };

  const manejarIntentoProducto = (e) => {
    bloquearCambioDeCampo(e);
  };

  const manejarIntentoTipo = (e) => {
    bloquearCambioDeCampo(e);
  };

  const manejarIntentoCantidad = (e) => {
    bloquearCambioDeCampo(e);
  };

  const manejarIntentoMotivo = (e) => {
    bloquearCambioDeCampo(e);
  };

  const manejarIntentoEmpleado = (e) => {
    bloquearCambioDeCampo(e);
  };

  /* =========================================================
     TECLADO
     
     Tab / Enter validan SOLO el campo actual.
  ========================================================= */

  const manejarTeclaCampo = (
    e,
    validarCampo,
    ref,
    mensaje
  ) => {
    if (
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      return;
    }

    if (!validarCampo()) {
      e.preventDefault();

      alert(mensaje);

      setTimeout(() => {
        ref.current?.focus();
      }, 0);
    }
  };

  const validarCodigo = (e) => {
    manejarTeclaCampo(
      e,
      validarCodigoParaMover,
      codigoRef,
      !codigo
        ? "Ingrese el código del movimiento."
        : existeCodigo(
            codigo.trim().toUpperCase(),
            modo === "editar"
              ? indiceSeleccionado
              : null
          )
        ? `El código "${codigo}" ya existe.`
        : "El código no puede superar los 15 caracteres."
    );
  };

  const validarProducto = (e) => {
    manejarTeclaCampo(
      e,
      validarProductoParaMover,
      productoRef,
      !producto
        ? "Seleccione un producto."
        : "El producto seleccionado no existe o está inactivo."
    );
  };

  const validarTipo = (e) => {
    manejarTeclaCampo(
      e,
      validarTipoParaMover,
      tipoRef,
      "Seleccione el tipo de movimiento."
    );
  };

  const validarCantidad = (e) => {
    manejarTeclaCampo(
      e,
      validarCantidadParaMover,
      cantidadRef,
      "La cantidad debe ser un número entero mayor a 0."
    );
  };

  const validarMotivo = (e) => {
    manejarTeclaCampo(
      e,
      validarMotivoParaMover,
      motivoRef,
      "Ingrese el motivo del movimiento."
    );
  };

  const validarEmpleado = (e) => {
    manejarTeclaCampo(
      e,
      validarEmpleadoParaMover,
      empleadoRef,
      !empleado
        ? "Seleccione el empleado responsable."
        : "El empleado seleccionado no existe."
    );
  };

  /* =========================================================
     VALIDACIÓN COMPLETA
     
     Se utiliza exclusivamente para Guardar.
  ========================================================= */

  const validarFormulario = () => {
    const erroresValidacion = {};

    const codigoLimpio =
      codigo.trim().toUpperCase();

    const cantidadNumero =
      Number(cantidad);

    /* CÓDIGO */

    if (!codigoLimpio) {
      erroresValidacion.codigo =
        "El código del movimiento es obligatorio.";
    } else if (
      codigoLimpio.length > 15
    ) {
      erroresValidacion.codigo =
        "El código no puede superar los 15 caracteres.";
    } else if (
      existeCodigo(
        codigoLimpio,
        modo === "editar"
          ? indiceSeleccionado
          : null
      )
    ) {
      erroresValidacion.codigo =
        `El código "${codigoLimpio}" ya existe.`;
    }

    /* PRODUCTO */

    if (!producto) {
      erroresValidacion.producto =
        "El producto es obligatorio.";
    } else if (!productoEsValido()) {
      erroresValidacion.producto =
        "El producto seleccionado no existe o está inactivo.";
    }

    /* TIPO */

    if (!tipoMovimiento) {
      erroresValidacion.tipoMovimiento =
        "El tipo de movimiento es obligatorio.";
    }

    /* CANTIDAD */

    if (cantidad === "") {
      erroresValidacion.cantidad =
        "La cantidad es obligatoria.";
    } else if (
      !Number.isInteger(
        cantidadNumero
      ) ||
      cantidadNumero <= 0
    ) {
      erroresValidacion.cantidad =
        "La cantidad debe ser un número entero mayor a 0.";
    }

    /* MOTIVO */

    if (!motivo.trim()) {
      erroresValidacion.motivo =
        "El motivo del movimiento es obligatorio.";
    }

    /* EMPLEADO */

    if (!empleado) {
      erroresValidacion.empleado =
        "El empleado responsable es obligatorio.";
    } else if (!empleadoEsValido()) {
      erroresValidacion.empleado =
        "El empleado seleccionado no existe.";
    }

    setErrores(
      erroresValidacion
    );

    if (
      Object.keys(
        erroresValidacion
      ).length > 0
    ) {
      if (
        erroresValidacion.codigo
      ) {
        codigoRef.current?.focus();
      } else if (
        erroresValidacion.producto
      ) {
        productoRef.current?.focus();
      } else if (
        erroresValidacion.tipoMovimiento
      ) {
        tipoRef.current?.focus();
      } else if (
        erroresValidacion.cantidad
      ) {
        cantidadRef.current?.focus();
      } else if (
        erroresValidacion.motivo
      ) {
        motivoRef.current?.focus();
      } else if (
        erroresValidacion.empleado
      ) {
        empleadoRef.current?.focus();
      }

      return false;
    }

    return true;
  };

  /* =========================================================
     GUARDAR MOVIMIENTO
  ========================================================= */

  const guardarMovimiento = async () => {
    if (!validarFormulario()) {
      return;
    }

    const movimiento = {
      codigo:
        codigo.trim().toUpperCase(),
      producto,
      tipoMovimiento,
      cantidad: Number(cantidad),
      motivo: motivo.trim(),
      empleado,
    };

    try {
      /* =====================================================
         NUEVO
      ===================================================== */

      if (modo === "nuevo") {
        const respuesta = await fetch(
          "http://localhost:5000/api/movimientos-inventario",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              movimiento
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
              "Error al registrar el movimiento de inventario."
          );
          return;
        }

        const nuevoMovimiento = {
          codigo:
            datos.movimiento.codigo,

          producto:
            datos.movimiento.producto,

          nombreProducto:
            productos.find(
              (item) =>
                item.codigo ===
                datos.movimiento
                  .producto
            )?.nombre ||
            datos.movimiento
              .producto,

          tipoMovimiento:
            datos.movimiento
              .tipoMovimiento,

          cantidad:
            Number(
              datos.movimiento
                .cantidad
            ),

          motivo:
            datos.movimiento
              .motivo,

          empleado:
            datos.movimiento
              .empleado,

          nombreEmpleado:
            empleados.find(
              (item) =>
                item.codigo ===
                datos.movimiento
                  .empleado
            )?.nombre ||
            datos.movimiento
              .empleado,

          fechaMovimiento:
            datos.movimiento
              .fechaMovimiento,
        };

        setMovimientos([
          ...movimientos,
          nuevoMovimiento,
        ]);

        alert(
          "Movimiento de inventario registrado correctamente."
        );

        limpiarFormulario();
        setModo("consulta");
      }

      /* =====================================================
         EDITAR
      ===================================================== */

      if (modo === "editar") {
        const respuesta = await fetch(
          `http://localhost:5000/api/movimientos-inventario/${codigoOriginal}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              movimiento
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
              "Error al actualizar el movimiento de inventario."
          );
          return;
        }

        const movimientoActualizado = {
          codigo:
            datos.movimiento.codigo,

          producto:
            datos.movimiento.producto,

          nombreProducto:
            productos.find(
              (item) =>
                item.codigo ===
                datos.movimiento
                  .producto
            )?.nombre ||
            datos.movimiento
              .producto,

          tipoMovimiento:
            datos.movimiento
              .tipoMovimiento,

          cantidad:
            Number(
              datos.movimiento
                .cantidad
            ),

          motivo:
            datos.movimiento
              .motivo,

          empleado:
            datos.movimiento
              .empleado,

          nombreEmpleado:
            empleados.find(
              (item) =>
                item.codigo ===
                datos.movimiento
                  .empleado
            )?.nombre ||
            datos.movimiento
              .empleado,

          fechaMovimiento:
            datos.movimiento
              .fechaMovimiento,
        };

        const movimientosActualizados =
          [...movimientos];

        movimientosActualizados[
          indiceSeleccionado
        ] = movimientoActualizado;

        setMovimientos(
          movimientosActualizados
        );

        setCodigoOriginal(
          movimientoActualizado.codigo
        );

        alert(
          "Movimiento de inventario actualizado correctamente."
        );

        setErrores({});
        setModo("consulta");
      }
    } catch (error) {
      console.error(error);

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  /* =========================================================
     NUEVO
  ========================================================= */

  const nuevoMovimiento = () => {
    limpiarFormulario();

    setFechaMovimiento(
      obtenerFechaHora()
    );

    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  /* =========================================================
     EDITAR
  ========================================================= */

  const editarMovimiento = () => {
    if (indiceSeleccionado === null) {
      alert(
        "Seleccione un movimiento para editar."
      );
      return;
    }

    setCodigoOriginal(
      movimientos[indiceSeleccionado]
        .codigo
    );

    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  /* =========================================================
     DESHACER
  ========================================================= */

  const deshacer = () => {
    if (
      modo === "editar" &&
      indiceSeleccionado !== null
    ) {
      cargarMovimiento(
        indiceSeleccionado
      );
      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    if (indiceSeleccionado !== null) {
      cargarMovimiento(
        indiceSeleccionado
      );
    } else {
      limpiarFormulario();
      setModo("consulta");
    }
  };

  /* =========================================================
     NAVEGACIÓN
  ========================================================= */

  const primero = () => {
    if (movimientos.length === 0)
      return;

    cargarMovimiento(0);
  };

  const anterior = () => {
    if (movimientos.length === 0)
      return;

    if (indiceSeleccionado === null) {
      cargarMovimiento(0);
      return;
    }

    const nuevoIndice =
      Math.max(
        0,
        indiceSeleccionado - 1
      );

    cargarMovimiento(
      nuevoIndice
    );
  };

  const siguiente = () => {
    if (movimientos.length === 0)
      return;

    if (indiceSeleccionado === null) {
      cargarMovimiento(0);
      return;
    }

    const nuevoIndice =
      Math.min(
        movimientos.length - 1,
        indiceSeleccionado + 1
      );

    cargarMovimiento(
      nuevoIndice
    );
  };

  const ultimo = () => {
    if (movimientos.length === 0)
      return;

    cargarMovimiento(
      movimientos.length - 1
    );
  };

  /* =========================================================
     SELECCIONAR
  ========================================================= */

  const seleccionarMovimiento = (
    indice
  ) => {
    cargarMovimiento(indice);
  };

  /* =========================================================
     IMPRIMIR
  ========================================================= */

  const imprimir = () => {
    window.print();
  };

  const puedeEditar =
    indiceSeleccionado !== null;

  /* =========================================================
     NOMBRES
  ========================================================= */

  const productoNombre = (
    codigoProducto
  ) => {
    const productoEncontrado =
      productos.find(
        (item) =>
          item.codigo ===
          codigoProducto
      );

    return productoEncontrado
      ? `${productoEncontrado.codigo} - ${productoEncontrado.nombre}`
      : codigoProducto;
  };

  const empleadoNombre = (
    codigoEmpleado
  ) => {
    const empleadoEncontrado =
      empleados.find(
        (item) =>
          item.codigo ===
          codigoEmpleado
      );

    if (!empleadoEncontrado) {
      return codigoEmpleado;
    }

    return `${empleadoEncontrado.codigo} - ${
      empleadoEncontrado.nombre
    } ${
      empleadoEncontrado.apellido ||
      ""
    }`.trim();
  };

  /* =========================================================
     FECHA AUTOMÁTICA
  ========================================================= */

  useEffect(() => {
    if (modo === "nuevo") {
      setFechaMovimiento(
        obtenerFechaHora()
      );
    }
  }, [modo]);

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="movimiento-inventario-container">

      {/* =====================================================
          ENCABEZADO
      ===================================================== */}

      <div className="form-header">

        <div>
          <strong>
            Datos de la Empresa
          </strong>

          <p>
            Librería Ciclo
          </p>
        </div>

        <div>
          <strong>
            Módulo
          </strong>

          <p>
            Inventario
          </p>
        </div>

        <div>
          <strong>
            Fecha
          </strong>

          <p>
            {new Date().toLocaleDateString(
              "es-PY"
            )}
          </p>
        </div>

        <div>
          <strong>
            Hora
          </strong>

          <p>
            {new Date().toLocaleTimeString(
              "es-PY",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            )}
          </p>
        </div>

      </div>

      {/* =====================================================
          FORMULARIO
      ===================================================== */}

      <div className="movimiento-formulario">

        <h2>
          Registro de Movimientos de Inventario
        </h2>

        {/* CÓDIGO */}

        <div className="campo">

          <label>
            Código del Movimiento
          </label>

          <input
            ref={codigoRef}
            id="codigo"
            type="text"
            inputMode="text"
            value={codigo}
            maxLength={15}
            disabled={!formularioActivo}
            onChange={(e) => {
              setCodigo(
                e.target.value
                  .toUpperCase()
                  .replace(
                    /[^A-Z0-9]/g,
                    ""
                  )
                  .slice(0, 15)
              );

              setErrores((prev) => ({
                ...prev,
                codigo: "",
              }));
            }}
            onKeyDown={validarCodigo}
            onBlur={
              validarCodigoAlSalir
            }
            onMouseDown={
              manejarIntentoCodigo
            }
            placeholder="Ej: MOV000000000001"
            className={
              errores.codigo
                ? "campo-error"
                : ""
            }
          />

          {formularioActivo &&
            !codigo && (
              <small className="mensaje">
                El código es obligatorio.
              </small>
            )}

          {formularioActivo &&
            codigo &&
            !errores.codigo && (
              <small className="mensaje">
                ✓ Código disponible.
              </small>
            )}

          {errores.codigo && (
            <small className="error">
              ⚠ {errores.codigo}
            </small>
          )}

          <div className="contador">
            {codigo.length}/15
          </div>

        </div>

        {/* PRODUCTO */}

        <div className="campo">

          <label>
            Producto
          </label>

          <select
            ref={productoRef}
            id="producto"
            value={producto}
            disabled={!formularioActivo}
            onChange={(e) => {
              setProducto(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                producto: "",
              }));
            }}
            onKeyDown={
              validarProducto
            }
            onBlur={
              validarProductoAlSalir
            }
            onMouseDown={
              manejarIntentoProducto
            }
            className={
              errores.producto
                ? "campo-error"
                : ""
            }
          >

            <option value="">
              Seleccione un producto
            </option>

            {productos
              .filter(
                (item) =>
                  item.estado !== "No"
              )
              .map((item) => (
                <option
                  key={item.codigo}
                  value={item.codigo}
                >
                  {item.codigo} -{" "}
                  {item.nombre}
                </option>
              ))}

          </select>

          {errores.producto && (
            <small className="error">
              ⚠ {errores.producto}
            </small>
          )}

        </div>

        {/* TIPO */}

        <div className="campo">

          <label>
            Tipo de Movimiento
          </label>

          <select
            ref={tipoRef}
            id="tipoMovimiento"
            value={tipoMovimiento}
            disabled={!formularioActivo}
            onChange={(e) => {
              setTipoMovimiento(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                tipoMovimiento: "",
              }));
            }}
            onKeyDown={validarTipo}
            onBlur={validarTipoAlSalir}
            onMouseDown={
              manejarIntentoTipo
            }
            className={
              errores.tipoMovimiento
                ? "campo-error"
                : ""
            }
          >

            <option value="">
              Seleccione un tipo
            </option>

            <option value="ENTRADA">
              ENTRADA
            </option>

            <option value="SALIDA">
              SALIDA
            </option>

            <option value="AJUSTE">
              AJUSTE
            </option>

          </select>

          {errores.tipoMovimiento && (
            <small className="error">
              ⚠ {errores.tipoMovimiento}
            </small>
          )}

        </div>

        {/* CANTIDAD */}

        <div className="campo">

          <label>
            Cantidad
          </label>

          <input
            ref={cantidadRef}
            id="cantidad"
            type="number"
            min="1"
            step="1"
            value={cantidad}
            disabled={!formularioActivo}
            onChange={(e) => {
              setCantidad(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                cantidad: "",
              }));
            }}
            onKeyDown={
              validarCantidad
            }
            onBlur={
              validarCantidadAlSalir
            }
            onMouseDown={
              manejarIntentoCantidad
            }
            className={
              errores.cantidad
                ? "campo-error"
                : ""
            }
          />

          {errores.cantidad && (
            <small className="error">
              ⚠ {errores.cantidad}
            </small>
          )}

        </div>

        {/* MOTIVO */}

        <div className="campo">

          <label>
            Motivo
          </label>

          <input
            ref={motivoRef}
            id="motivo"
            type="text"
            value={motivo}
            maxLength={255}
            disabled={!formularioActivo}
            onChange={(e) => {
              setMotivo(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                motivo: "",
              }));
            }}
            onKeyDown={validarMotivo}
            onBlur={
              validarMotivoAlSalir
            }
            onMouseDown={
              manejarIntentoMotivo
            }
            placeholder="Motivo del movimiento"
            className={
              errores.motivo
                ? "campo-error"
                : ""
            }
          />

          {errores.motivo && (
            <small className="error">
              ⚠ {errores.motivo}
            </small>
          )}

          <div className="contador">
            {motivo.length}/255
          </div>

        </div>

        {/* EMPLEADO */}

        <div className="campo">

          <label>
            Empleado Responsable
          </label>

          <select
            ref={empleadoRef}
            id="empleado"
            value={empleado}
            disabled={!formularioActivo}
            onChange={(e) => {
              setEmpleado(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                empleado: "",
              }));
            }}
            onKeyDown={
              validarEmpleado
            }
            onBlur={
              validarEmpleadoAlSalir
            }
            onMouseDown={
              manejarIntentoEmpleado
            }
            className={
              errores.empleado
                ? "campo-error"
                : ""
            }
          >

            <option value="">
              Seleccione un empleado
            </option>

            {empleados.map((item) => (
              <option
                key={item.codigo}
                value={item.codigo}
              >
                {item.codigo} -{" "}
                {item.nombre}{" "}
                {item.apellido || ""}
              </option>
            ))}

          </select>

          {errores.empleado && (
            <small className="error">
              ⚠ {errores.empleado}
            </small>
          )}

        </div>

        {/* FECHA */}

        <div className="campo">

          <label>
            Fecha de Movimiento
          </label>

          <input
            type="text"
            value={fechaMovimiento}
            disabled
            placeholder="Fecha y hora automática"
          />

        </div>

      </div>

      {/* =====================================================
          NAVEGACIÓN
      ===================================================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={
            movimientos.length === 0 ||
            indiceSeleccionado === 0
          }
        >
          Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            movimientos.length === 0 ||
            indiceSeleccionado === null ||
            indiceSeleccionado === 0
          }
        >
          Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            movimientos.length === 0 ||
            indiceSeleccionado === null ||
            indiceSeleccionado >=
              movimientos.length - 1
          }
        >
          Siguiente
        </button>

        <button
          onClick={ultimo}
          disabled={
            movimientos.length === 0 ||
            indiceSeleccionado ===
              movimientos.length - 1
          }
        >
          Último
        </button>

      </div>

      {/* =====================================================
          OPERACIONES
      ===================================================== */}

      <div className="botones-operacion">

        <button
          onClick={nuevoMovimiento}
        >
          Nuevo
        </button>

        <button
          onClick={guardarMovimiento}
          disabled={!formularioActivo}
        >
          Guardar
        </button>

        <button
          onClick={editarMovimiento}
          disabled={
            !puedeEditar ||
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

        <button onClick={imprimir}>
          Imprimir
        </button>

        <button
          className="btn-salir"
          onClick={onVolver}
        >
          Salir
        </button>

      </div>

      {/* =====================================================
          LISTADO
      ===================================================== */}

      <div className="movimiento-listado">

        <h2>
          Movimientos Registrados
        </h2>

        <p>
          Seleccione un movimiento para
          consultar o editar su
          información.
        </p>

        {movimientos.length === 0 ? (
          <p className="sin-registros">
            No hay movimientos de
            inventario registrados.
          </p>
        ) : (
          <table>

            <thead>

              <tr>
                <th>#</th>
                <th>Código</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Motivo</th>
                <th>Empleado</th>
                <th>Fecha</th>
              </tr>

            </thead>

            <tbody>

              {movimientos.map(
                (item, index) => (
                  <tr
                    key={item.codigo}
                    className={
                      indiceSeleccionado ===
                      index
                        ? "fila-seleccionada"
                        : ""
                    }
                    onClick={() =>
                      seleccionarMovimiento(
                        index
                      )
                    }
                  >

                    <td>
                      {index + 1}
                    </td>

                    <td>
                      {item.codigo}
                    </td>

                    <td>
                      {productoNombre(
                        item.producto
                      )}
                    </td>

                    <td>

                      <span
                        className={`tipo-${String(
                          item.tipoMovimiento
                        ).toLowerCase()}`}
                      >
                        {
                          item.tipoMovimiento
                        }
                      </span>

                    </td>

                    <td>
                      {item.cantidad}
                    </td>

                    <td>
                      {item.motivo}
                    </td>

                    <td>
                      {empleadoNombre(
                        item.empleado
                      )}
                    </td>

                    <td>
                      {
                        item.fechaMovimiento
                      }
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

export default MovimientoInventario;