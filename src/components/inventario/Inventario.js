import { useRef, useState } from "react";
import "./Inventario.css";

function Inventario({
  inventarios,
  setInventarios,
  productos,
  onVolver,
}) {
  const [codigo, setCodigo] = useState("");
  const [producto, setProducto] = useState("");
  const [stockActual, setStockActual] = useState("");
  const [stockMinimo, setStockMinimo] = useState("");
  const [fechaActualizacion, setFechaActualizacion] =
    useState("");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [modo, setModo] = useState("consulta");

  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState("");

  const codigoRef = useRef(null);
  const productoRef = useRef(null);
  const stockActualRef = useRef(null);
  const stockMinimoRef = useRef(null);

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

  /* =========================================================
     VALIDACIONES GENERALES
  ========================================================= */

  const codigoExiste = inventarios.some(
    (item, index) =>
      String(item.codigo).toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceActual
  );

  const productoExiste = productos.some(
    (item) =>
      String(item.codigo).toUpperCase() ===
        producto.toUpperCase() &&
      item.estado === "Sí"
  );

  const productoYaTieneInventario =
    inventarios.some(
      (item, index) =>
        String(item.producto).toUpperCase() ===
          producto.toUpperCase() &&
        index !== indiceActual
    );

  /* =========================================================
     CÓDIGO
  ========================================================= */

  const manejarCodigo = (e) => {
    let valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    if (valor.length > 10) {
      valor = valor.slice(0, 10);
    }

    setCodigo(valor);

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    setMensaje("");
  };

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return true;

    if (!codigo) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código es obligatorio.",
      }));
      return false;
    }

    if (codigo.length !== 10) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código debe tener 10 caracteres.",
      }));
      return false;
    }

    if (!/^[A-Z0-9]{10}$/.test(codigo)) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código solo puede contener letras y números.",
      }));
      return false;
    }

    if (codigoExiste) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          `El código de inventario "${codigo}" ya existe.`,
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    return true;
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    if (!codigo) {
      setErrores((prev) => ({
        ...prev,
        codigo: "El código es obligatorio.",
      }));
      return false;
    }

    if (codigo.length !== 10) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código debe tener 10 caracteres.",
      }));
      return false;
    }

    if (!/^[A-Z0-9]{10}$/.test(codigo)) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          "El código solo puede contener letras y números.",
      }));
      return false;
    }

    if (codigoExiste) {
      setErrores((prev) => ({
        ...prev,
        codigo:
          `El código de inventario "${codigo}" ya existe.`,
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    return true;
  };

  /* =========================================================
     PRODUCTO
  ========================================================= */

  const validarProductoAlSalir = () => {
    if (!formularioActivo) return true;

    if (!producto) {
      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto es obligatorio.",
      }));
      return false;
    }

    if (!productoExiste) {
      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto seleccionado no existe o está inactivo.",
      }));
      return false;
    }

    if (productoYaTieneInventario) {
      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto seleccionado ya posee un registro de inventario.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      producto: "",
    }));

    return true;
  };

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

    if (!productoExiste) {
      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto seleccionado no existe o está inactivo.",
      }));
      return false;
    }

    if (productoYaTieneInventario) {
      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto seleccionado ya posee un registro de inventario.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      producto: "",
    }));

    return true;
  };

  /* =========================================================
     STOCK ACTUAL
  ========================================================= */

  const validarStockActualAlSalir = () => {
    if (!formularioActivo) return true;

    if (stockActual === "") {
      setErrores((prev) => ({
        ...prev,
        stockActual:
          "El stock actual es obligatorio.",
      }));
      return false;
    }

    const numero = Number(stockActual);

    if (
      !Number.isInteger(numero) ||
      numero < 0
    ) {
      setErrores((prev) => ({
        ...prev,
        stockActual:
          "El stock actual debe ser un número entero mayor o igual a 0.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      stockActual: "",
    }));

    return true;
  };

  const validarStockActualParaMover = () => {
    if (!formularioActivo) return true;

    if (stockActual === "") {
      setErrores((prev) => ({
        ...prev,
        stockActual:
          "El stock actual es obligatorio.",
      }));
      return false;
    }

    const numero = Number(stockActual);

    if (
      !Number.isInteger(numero) ||
      numero < 0
    ) {
      setErrores((prev) => ({
        ...prev,
        stockActual:
          "El stock actual debe ser un número entero mayor o igual a 0.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      stockActual: "",
    }));

    return true;
  };

  /* =========================================================
     STOCK MÍNIMO
  ========================================================= */

  const validarStockMinimoAlSalir = () => {
    if (!formularioActivo) return true;

    if (stockMinimo === "") {
      setErrores((prev) => ({
        ...prev,
        stockMinimo:
          "El stock mínimo es obligatorio.",
      }));
      return false;
    }

    const minimo = Number(stockMinimo);
    const actual = Number(stockActual);

    if (
      !Number.isInteger(minimo) ||
      minimo < 0
    ) {
      setErrores((prev) => ({
        ...prev,
        stockMinimo:
          "El stock mínimo debe ser un número entero mayor o igual a 0.",
      }));
      return false;
    }

    if (
      stockActual !== "" &&
      Number.isInteger(actual) &&
      minimo > actual
    ) {
      setErrores((prev) => ({
        ...prev,
        stockMinimo:
          "El stock mínimo no puede ser mayor que el stock actual.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      stockMinimo: "",
    }));

    return true;
  };

  const validarStockMinimoParaMover = () => {
    if (!formularioActivo) return true;

    if (stockMinimo === "") {
      setErrores((prev) => ({
        ...prev,
        stockMinimo:
          "El stock mínimo es obligatorio.",
      }));
      return false;
    }

    const minimo = Number(stockMinimo);
    const actual = Number(stockActual);

    if (
      !Number.isInteger(minimo) ||
      minimo < 0
    ) {
      setErrores((prev) => ({
        ...prev,
        stockMinimo:
          "El stock mínimo debe ser un número entero mayor o igual a 0.",
      }));
      return false;
    }

    if (
      stockActual !== "" &&
      Number.isInteger(actual) &&
      minimo > actual
    ) {
      setErrores((prev) => ({
        ...prev,
        stockMinimo:
          "El stock mínimo no puede ser mayor que el stock actual.",
      }));
      return false;
    }

    setErrores((prev) => ({
      ...prev,
      stockMinimo: "",
    }));

    return true;
  };

  /* =========================================================
     BLOQUEO GENERAL DE CAMBIO DE CAMPO
     
     IMPORTANTE:
     No existe orden entre campos.

     Solo se valida el campo que actualmente tiene
     el foco.

     Si es inválido:
       - se cancela el clic
       - el foco permanece donde estaba

     Si es válido:
       - se permite ir a cualquier campo
  ========================================================= */

  const bloquearCambioDeCampo = (
    e,
    validarCampoActual,
    refCampoActual
  ) => {
    if (!formularioActivo) return;

    const campoActual =
      document.activeElement;

    if (!campoActual) return;

    const esCampoDelFormulario =
      campoActual === codigoRef.current ||
      campoActual === productoRef.current ||
      campoActual === stockActualRef.current ||
      campoActual === stockMinimoRef.current;

    if (!esCampoDelFormulario) {
      return;
    }

    const esValido =
      validarCampoActual();

    if (!esValido) {
      e.preventDefault();

      setTimeout(() => {
        refCampoActual.current?.focus();
      }, 0);
    }
  };

  /* =========================================================
     INTENTOS DE CAMBIO DE CAMPO
     
     TODOS hacen exactamente lo mismo:
     validar el campo actual, NO el campo destino.
  ========================================================= */

  const manejarIntentoCodigo = (e) => {
    bloquearCambioDeCampo(
      e,
      () => {
        if (
          document.activeElement ===
          codigoRef.current
        ) {
          return validarCodigoParaMover();
        }

        if (
          document.activeElement ===
          productoRef.current
        ) {
          return validarProductoParaMover();
        }

        if (
          document.activeElement ===
          stockActualRef.current
        ) {
          return validarStockActualParaMover();
        }

        if (
          document.activeElement ===
          stockMinimoRef.current
        ) {
          return validarStockMinimoParaMover();
        }

        return true;
      },
      obtenerRefCampoActual()
    );
  };

  const manejarIntentoProducto = (e) => {
    bloquearCambioDeCampo(
      e,
      () => {
        if (
          document.activeElement ===
          codigoRef.current
        ) {
          return validarCodigoParaMover();
        }

        if (
          document.activeElement ===
          productoRef.current
        ) {
          return validarProductoParaMover();
        }

        if (
          document.activeElement ===
          stockActualRef.current
        ) {
          return validarStockActualParaMover();
        }

        if (
          document.activeElement ===
          stockMinimoRef.current
        ) {
          return validarStockMinimoParaMover();
        }

        return true;
      },
      obtenerRefCampoActual()
    );
  };

  const manejarIntentoStockActual = (e) => {
    bloquearCambioDeCampo(
      e,
      () => {
        if (
          document.activeElement ===
          codigoRef.current
        ) {
          return validarCodigoParaMover();
        }

        if (
          document.activeElement ===
          productoRef.current
        ) {
          return validarProductoParaMover();
        }

        if (
          document.activeElement ===
          stockActualRef.current
        ) {
          return validarStockActualParaMover();
        }

        if (
          document.activeElement ===
          stockMinimoRef.current
        ) {
          return validarStockMinimoParaMover();
        }

        return true;
      },
      obtenerRefCampoActual()
    );
  };

  const manejarIntentoStockMinimo = (e) => {
    bloquearCambioDeCampo(
      e,
      () => {
        if (
          document.activeElement ===
          codigoRef.current
        ) {
          return validarCodigoParaMover();
        }

        if (
          document.activeElement ===
          productoRef.current
        ) {
          return validarProductoParaMover();
        }

        if (
          document.activeElement ===
          stockActualRef.current
        ) {
          return validarStockActualParaMover();
        }

        if (
          document.activeElement ===
          stockMinimoRef.current
        ) {
          return validarStockMinimoParaMover();
        }

        return true;
      },
      obtenerRefCampoActual()
    );
  };

  /* =========================================================
     OBTENER REFERENCIA DEL CAMPO ACTUAL
  ========================================================= */

  const obtenerRefCampoActual = () => {
    const activo =
      document.activeElement;

    if (activo === codigoRef.current) {
      return codigoRef;
    }

    if (
      activo === productoRef.current
    ) {
      return productoRef;
    }

    if (
      activo === stockActualRef.current
    ) {
      return stockActualRef;
    }

    if (
      activo === stockMinimoRef.current
    ) {
      return stockMinimoRef;
    }

    return codigoRef;
  };

  /* =========================================================
     TECLADO
     
     Enter:
       valida únicamente el campo actual.
       Si es válido, permite continuar.

     Tab:
       también valida únicamente el campo actual.
       Si es inválido, queda en ese campo.
  ========================================================= */

  const validarCodigo = (e) => {
    if (
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      return;
    }

    if (!validarCodigoParaMover()) {
      e.preventDefault();

      if (!codigo) {
        alert("Debe ingresar un código.");
      } else if (codigoExiste) {
        alert(
          `El código de inventario "${codigo}" ya existe.`
        );
      } else {
        alert(
          "El código debe tener exactamente 10 caracteres."
        );
      }

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);
    }
  };

  const validarProducto = (e) => {
    if (
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      return;
    }

    if (!validarProductoParaMover()) {
      e.preventDefault();

      if (!producto) {
        alert(
          "Debe seleccionar un producto."
        );
      } else if (!productoExiste) {
        alert(
          "El producto seleccionado no existe o está inactivo."
        );
      } else {
        alert(
          "El producto seleccionado ya posee un registro de inventario."
        );
      }

      setTimeout(() => {
        productoRef.current?.focus();
      }, 0);
    }
  };

  const validarStockActual = (e) => {
    if (
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      return;
    }

    if (!validarStockActualParaMover()) {
      e.preventDefault();

      alert(
        "El stock actual debe ser un número entero mayor o igual a 0."
      );

      setTimeout(() => {
        stockActualRef.current?.focus();
      }, 0);
    }
  };

  const validarStockMinimo = (e) => {
    if (
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      return;
    }

    if (!validarStockMinimoParaMover()) {
      e.preventDefault();

      if (stockMinimo === "") {
        alert(
          "Debe ingresar el stock mínimo."
        );
      } else if (
        Number(stockMinimo) >
        Number(stockActual)
      ) {
        alert(
          "El stock mínimo no puede ser mayor que el stock actual."
        );
      } else {
        alert(
          "El stock mínimo debe ser un número entero mayor o igual a 0."
        );
      }

      setTimeout(() => {
        stockMinimoRef.current?.focus();
      }, 0);
    }
  };

  /* =========================================================
     NUEVO
  ========================================================= */

  const nuevo = () => {
    setCodigo("");
    setProducto("");
    setStockActual("");
    setStockMinimo("");
    setFechaActualizacion("");

    setIndiceActual(-1);
    setCodigoOriginal("");
    setErrores({});
    setMensaje("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  /* =========================================================
     GUARDAR
  ========================================================= */

  const guardar = async () => {
    const erroresValidacion = {};

    const codigoLimpio =
      codigo.trim().toUpperCase();

    const productoLimpio =
      producto.trim();

    if (!codigoLimpio) {
      erroresValidacion.codigo =
        "El código es obligatorio.";
    } else if (
      codigoLimpio.length !== 10
    ) {
      erroresValidacion.codigo =
        "El código debe tener 10 caracteres.";
    } else if (
      !/^[A-Z0-9]{10}$/.test(
        codigoLimpio
      )
    ) {
      erroresValidacion.codigo =
        "El código solo puede contener letras y números.";
    } else if (
      inventarios.some(
        (item, index) =>
          String(item.codigo).toUpperCase() ===
            codigoLimpio &&
          index !== indiceActual
      )
    ) {
      erroresValidacion.codigo =
        `El código de inventario "${codigoLimpio}" ya existe.`;
    }

    if (!productoLimpio) {
      erroresValidacion.producto =
        "El producto es obligatorio.";
    } else if (
      !productos.some(
        (item) =>
          String(item.codigo).toUpperCase() ===
            productoLimpio.toUpperCase() &&
          item.estado === "Sí"
      )
    ) {
      erroresValidacion.producto =
        "El producto seleccionado no existe o está inactivo.";
    } else if (
      inventarios.some(
        (item, index) =>
          String(item.producto).toUpperCase() ===
            productoLimpio.toUpperCase() &&
          index !== indiceActual
      )
    ) {
      erroresValidacion.producto =
        "El producto seleccionado ya posee un registro de inventario.";
    }

    if (stockActual === "") {
      erroresValidacion.stockActual =
        "El stock actual es obligatorio.";
    } else if (
      !Number.isInteger(
        Number(stockActual)
      ) ||
      Number(stockActual) < 0
    ) {
      erroresValidacion.stockActual =
        "El stock actual debe ser un número entero mayor o igual a 0.";
    }

    if (stockMinimo === "") {
      erroresValidacion.stockMinimo =
        "El stock mínimo es obligatorio.";
    } else if (
      !Number.isInteger(
        Number(stockMinimo)
      ) ||
      Number(stockMinimo) < 0
    ) {
      erroresValidacion.stockMinimo =
        "El stock mínimo debe ser un número entero mayor o igual a 0.";
    } else if (
      stockActual !== "" &&
      Number(stockMinimo) >
        Number(stockActual)
    ) {
      erroresValidacion.stockMinimo =
        "El stock mínimo no puede ser mayor que el stock actual.";
    }

    setErrores(erroresValidacion);

    if (
      Object.keys(
        erroresValidacion
      ).length > 0
    ) {
      if (erroresValidacion.codigo) {
        codigoRef.current?.focus();
      } else if (
        erroresValidacion.producto
      ) {
        productoRef.current?.focus();
      } else if (
        erroresValidacion.stockActual
      ) {
        stockActualRef.current?.focus();
      } else if (
        erroresValidacion.stockMinimo
      ) {
        stockMinimoRef.current?.focus();
      }

      return;
    }

    const datosFormulario = {
      codigo: codigoLimpio,
      producto: productoLimpio,
      stockActual: Number(stockActual),
      stockMinimo: Number(stockMinimo),
    };

    try {
      if (modo === "nuevo") {
        const respuesta = await fetch(
          "http://localhost:5000/api/inventario",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              datosFormulario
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
          setMensaje(
            datos.mensaje ||
              "Error al registrar el inventario."
          );
          return;
        }

        const nuevoInventario = {
          codigo:
            datos.inventario.codigo,
          producto:
            datos.inventario.producto,
          stockActual:
            Number(
              datos.inventario.stockActual
            ),
          stockMinimo:
            Number(
              datos.inventario.stockMinimo
            ),
          fechaActualizacion:
            datos.inventario
              .fechaActualizacion || "",
        };

        setInventarios([
          ...inventarios,
          nuevoInventario,
        ]);

        setIndiceActual(
          inventarios.length
        );

        setCodigoOriginal(
          nuevoInventario.codigo
        );

        setCodigo(
          nuevoInventario.codigo
        );

        setProducto(
          nuevoInventario.producto
        );

        setStockActual(
          String(
            nuevoInventario.stockActual
          )
        );

        setStockMinimo(
          String(
            nuevoInventario.stockMinimo
          )
        );

        setFechaActualizacion(
          nuevoInventario
            .fechaActualizacion
        );

        setModo("consulta");
        setErrores({});
        setMensaje(
          "Inventario registrado correctamente."
        );
      }

      if (modo === "editar") {
        const respuesta = await fetch(
          `http://localhost:5000/api/inventario/${codigoOriginal}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              datosFormulario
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
          setMensaje(
            datos.mensaje ||
              "Error al actualizar el inventario."
          );
          return;
        }

        const inventariosActualizados = [
          ...inventarios,
        ];

        inventariosActualizados[
          indiceActual
        ] = {
          codigo:
            datos.inventario.codigo,
          producto:
            datos.inventario.producto,
          stockActual:
            Number(
              datos.inventario.stockActual
            ),
          stockMinimo:
            Number(
              datos.inventario.stockMinimo
            ),
          fechaActualizacion:
            datos.inventario
              .fechaActualizacion || "",
        };

        setInventarios(
          inventariosActualizados
        );

        setCodigo(
          datos.inventario.codigo
        );

        setProducto(
          datos.inventario.producto
        );

        setStockActual(
          String(
            datos.inventario.stockActual
          )
        );

        setStockMinimo(
          String(
            datos.inventario.stockMinimo
          )
        );

        setCodigoOriginal(
          datos.inventario.codigo
        );

        setFechaActualizacion(
          datos.inventario
            .fechaActualizacion || ""
        );

        setModo("consulta");
        setErrores({});
        setMensaje(
          "Inventario actualizado correctamente."
        );
      }
    } catch (error) {
      console.error(error);

      setMensaje(
        "No se pudo conectar con el servidor."
      );
    }
  };

  /* =========================================================
     CARGAR INVENTARIO
  ========================================================= */

  const cargarInventario = (indice) => {
    if (
      indice < 0 ||
      indice >= inventarios.length
    ) {
      return;
    }

    const inventario =
      inventarios[indice];

    setCodigo(
      inventario.codigo
    );

    setProducto(
      inventario.producto
    );

    setStockActual(
      String(
        inventario.stockActual
      )
    );

    setStockMinimo(
      String(
        inventario.stockMinimo
      )
    );

    setFechaActualizacion(
      inventario.fechaActualizacion ||
        ""
    );

    setIndiceActual(indice);

    setCodigoOriginal(
      inventario.codigo
    );

    setErrores({});
    setMensaje("");
    setModo("consulta");
  };

  /* =========================================================
     NAVEGACIÓN
  ========================================================= */

  const irPrimero = () => {
    if (inventarios.length === 0) {
      setMensaje(
        "No existen registros de inventario."
      );
      return;
    }

    cargarInventario(0);
  };

  const irAnterior = () => {
    if (inventarios.length === 0) {
      setMensaje(
        "No existen registros de inventario."
      );
      return;
    }

    if (indiceActual <= 0) {
      cargarInventario(0);
      return;
    }

    cargarInventario(
      indiceActual - 1
    );
  };

  const irSiguiente = () => {
    if (inventarios.length === 0) {
      setMensaje(
        "No existen registros de inventario."
      );
      return;
    }

    if (indiceActual === -1) {
      cargarInventario(0);
      return;
    }

    if (
      indiceActual >=
      inventarios.length - 1
    ) {
      cargarInventario(
        inventarios.length - 1
      );
      return;
    }

    cargarInventario(
      indiceActual + 1
    );
  };

  const irUltimo = () => {
    if (inventarios.length === 0) {
      setMensaje(
        "No existen registros de inventario."
      );
      return;
    }

    cargarInventario(
      inventarios.length - 1
    );
  };

  /* =========================================================
     EDITAR
  ========================================================= */

  const editar = () => {
    if (indiceActual === -1) {
      setMensaje(
        "Seleccione un inventario para editar."
      );
      return;
    }

    setCodigoOriginal(
      inventarios[indiceActual].codigo
    );

    setModo("editar");
    setErrores({});
    setMensaje("");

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
      indiceActual >= 0
    ) {
      cargarInventario(
        indiceActual
      );
      return;
    }

    if (modo === "nuevo") {
      setCodigo("");
      setProducto("");
      setStockActual("");
      setStockMinimo("");
      setFechaActualizacion("");
      setErrores({});
      setMensaje("");
      setModo("consulta");
      return;
    }

    if (indiceActual >= 0) {
      cargarInventario(
        indiceActual
      );
      return;
    }

    setCodigo("");
    setProducto("");
    setStockActual("");
    setStockMinimo("");
    setFechaActualizacion("");
    setErrores({});
    setMensaje("");
    setModo("consulta");
  };

  /* =========================================================
     IMPRIMIR
  ========================================================= */

  const imprimir = () => {
    window.print();
  };

  /* =========================================================
     OBTENER NOMBRE DEL PRODUCTO
  ========================================================= */

  const obtenerNombreProducto = (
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

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="inventario-container">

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
          <strong>Módulo</strong>
          <p>Inventario</p>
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

      <div className="inventario-formulario">

        <h2>
          Registro de Inventario
        </h2>

        {/* CÓDIGO */}

        <div className="campo">

          <label>
            Código de Inventario
          </label>

          <input
            ref={codigoRef}
            id="codigo"
            type="text"
            inputMode="text"
            value={codigo}
            onChange={manejarCodigo}
            onKeyDown={validarCodigo}
            onBlur={validarCodigoAlSalir}
            onMouseDown={
              manejarIntentoCodigo
            }
            placeholder="Ej: INV0000001"
            maxLength={10}
            disabled={!formularioActivo}
            className={
              errores.codigo
                ? "campo-error"
                : ""
            }
          />

          {formularioActivo &&
            !codigo && (
              <small className="mensaje">
                El código debe tener 10
                caracteres.
              </small>
            )}

          {formularioActivo &&
            codigo.length === 10 &&
            codigoExiste && (
              <small className="error">
                ⚠ El código de inventario "
                {codigo}" ya existe.
              </small>
            )}

          {formularioActivo &&
            codigo.length === 10 &&
            !codigoExiste &&
            /^[A-Z0-9]{10}$/.test(
              codigo
            ) && (
              <small className="mensaje">
                ✓ Código disponible.
              </small>
            )}

          {errores.codigo &&
            !(
              formularioActivo &&
              codigo.length === 10 &&
              codigoExiste
            ) && (
              <small className="error">
                ⚠ {errores.codigo}
              </small>
            )}

          <div className="contador">
            {codigo.length}/10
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
            onChange={(e) => {
              setProducto(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                producto: "",
              }));

              setMensaje("");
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
            disabled={!formularioActivo}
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
                  item.estado === "Sí"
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

          <div className="contador">
            {producto.length}/10
          </div>

        </div>

        {/* STOCK ACTUAL */}

        <div className="campo">

          <label>
            Stock Actual
          </label>

          <input
            ref={stockActualRef}
            id="stockActual"
            type="number"
            min="0"
            step="1"
            value={stockActual}
            onChange={(e) => {
              setStockActual(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                stockActual: "",
              }));

              setMensaje("");
            }}
            onKeyDown={
              validarStockActual
            }
            onBlur={
              validarStockActualAlSalir
            }
            onMouseDown={
              manejarIntentoStockActual
            }
            disabled={!formularioActivo}
            className={
              errores.stockActual
                ? "campo-error"
                : ""
            }
          />

          {errores.stockActual && (
            <small className="error">
              ⚠ {errores.stockActual}
            </small>
          )}

          <div className="contador">
            {stockActual.length}/10
          </div>

        </div>

        {/* STOCK MÍNIMO */}

        <div className="campo">

          <label>
            Stock Mínimo
          </label>

          <input
            ref={stockMinimoRef}
            id="stockMinimo"
            type="number"
            min="0"
            step="1"
            value={stockMinimo}
            onChange={(e) => {
              setStockMinimo(
                e.target.value
              );

              setErrores((prev) => ({
                ...prev,
                stockMinimo: "",
              }));

              setMensaje("");
            }}
            onKeyDown={
              validarStockMinimo
            }
            onBlur={
              validarStockMinimoAlSalir
            }
            onMouseDown={
              manejarIntentoStockMinimo
            }
            disabled={!formularioActivo}
            className={
              errores.stockMinimo
                ? "campo-error"
                : ""
            }
          />

          {errores.stockMinimo && (
            <small className="error">
              ⚠ {errores.stockMinimo}
            </small>
          )}

          <div className="contador">
            {stockMinimo.length}/10
          </div>

        </div>

        {/* FECHA */}

        <div className="campo">

          <label>
            Fecha de Actualización
          </label>

          <input
            type="text"
            value={
              fechaActualizacion
            }
            disabled
            placeholder="Se registra al guardar"
          />

        </div>

        {mensaje && (
          <div className="mensaje">
            {mensaje}
          </div>
        )}

      </div>

      {/* NAVEGACIÓN */}

      <div className="botones-navegacion">

        <button
          onClick={irPrimero}
          disabled={
            inventarios.length === 0 ||
            indiceActual <= 0
          }
        >
          Primero
        </button>

        <button
          onClick={irAnterior}
          disabled={
            inventarios.length === 0 ||
            indiceActual <= 0
          }
        >
          Anterior
        </button>

        <button
          onClick={irSiguiente}
          disabled={
            inventarios.length === 0 ||
            indiceActual === -1 ||
            indiceActual >=
              inventarios.length - 1
          }
        >
          Siguiente
        </button>

        <button
          onClick={irUltimo}
          disabled={
            inventarios.length === 0 ||
            indiceActual ===
              inventarios.length - 1
          }
        >
          Último
        </button>

      </div>

      {/* OPERACIONES */}

      <div className="botones-operacion">

        <button onClick={nuevo}>
          Nuevo
        </button>

        <button
          onClick={guardar}
          disabled={!formularioActivo}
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
          disabled={!formularioActivo}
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

      {/* LISTADO */}

      <div className="inventario-listado">

        <h2>
          Inventario Registrado
        </h2>

        <p>
          Seleccione un registro para
          consultar o editar su
          información.
        </p>

        {inventarios.length === 0 ? (
          <p className="sin-registros">
            No existen registros de
            inventario.
          </p>
        ) : (
          <table>

            <thead>

              <tr>
                <th>#</th>
                <th>Código</th>
                <th>Producto</th>
                <th>Stock Actual</th>
                <th>Stock Mínimo</th>
                <th>
                  Estado de Stock
                </th>
                <th>
                  Fecha Actualización
                </th>
              </tr>

            </thead>

            <tbody>

              {inventarios.map(
                (item, index) => {

                  const stockBajo =
                    Number(
                      item.stockActual
                    ) <=
                    Number(
                      item.stockMinimo
                    );

                  return (
                    <tr
                      key={index}
                      className={
                        indiceActual ===
                        index
                          ? "fila-seleccionada"
                          : ""
                      }
                      onClick={() =>
                        cargarInventario(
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
                        {obtenerNombreProducto(
                          item.producto
                        )}
                      </td>

                      <td>
                        {item.stockActual}
                      </td>

                      <td>
                        {item.stockMinimo}
                      </td>

                      <td>
                        <span
                          className={
                            stockBajo
                              ? "stock-bajo"
                              : "stock-normal"
                          }
                        >
                          {stockBajo
                            ? "Stock bajo"
                            : "Stock normal"}
                        </span>
                      </td>

                      <td>
                        {
                          item.fechaActualizacion
                        }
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

export default Inventario;