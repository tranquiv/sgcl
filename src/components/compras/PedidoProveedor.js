import { useRef, useState } from "react";
import "./PedidoProveedor.css";

function PedidoProveedor({
  pedidos,
  setPedidos,
  proveedores,
  productos,
  empleados,
  onVolver,
}) {
  // ==========================================
  // ESTADOS PRINCIPALES
  // ==========================================

  const [modo, setModo] = useState("consulta");
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");

  const [codigo, setCodigo] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [empleado, setEmpleado] = useState("");
  const [estado, setEstado] = useState("REGISTRADO");
  const [observacion, setObservacion] = useState("");
  const [fechaPedido, setFechaPedido] = useState("");

  const [detalles, setDetalles] = useState([]);

  const [productoDetalle, setProductoDetalle] = useState("");
  const [cantidadDetalle, setCantidadDetalle] = useState("");

  const [errores, setErrores] = useState({});

  // ==========================================
  // FILTROS
  // ==========================================

  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [filtroProveedor, setFiltroProveedor] = useState("TODOS");
  const [filtroEmpleado, setFiltroEmpleado] = useState("TODOS");
  const [busquedaCodigo, setBusquedaCodigo] = useState("");

  // ==========================================
  // REFERENCIAS
  // ==========================================

  const codigoRef = useRef(null);
  const proveedorRef = useRef(null);
  const empleadoRef = useRef(null);
  const estadoRef = useRef(null);
  const observacionRef = useRef(null);
  const productoRef = useRef(null);
  const cantidadRef = useRef(null);

  // ==========================================
  // FORMULARIO ACTIVO
  // ==========================================

  const formularioActivo =
    modo === "nuevo" || modo === "editar";

  // ==========================================
  // FECHA Y HORA
  // ==========================================

  const [fecha] = useState(
    new Date().toLocaleDateString("es-PY")
  );

  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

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

  // ==========================================
  // VERIFICAR CÓDIGO REPETIDO
  // ==========================================

  const codigoExiste = pedidos.some(
    (pedido, index) =>
      String(pedido.codigo || "").toUpperCase() ===
        codigo.toUpperCase() &&
      index !== indiceSeleccionado
  );

  // ==========================================
  // VALIDACIONES PRINCIPALES
  // ==========================================

  const codigoValido =
    codigo.length >= 1 &&
    codigo.length <= 10 &&
    /^[A-Z0-9]+$/.test(codigo) &&
    !codigoExiste;

  const proveedorEncontrado = proveedores.find(
    (item) => item.codigo === proveedor
  );

  const proveedorValido =
    proveedor !== "" &&
    proveedorEncontrado &&
    proveedorEncontrado.estado !== "No";

  const empleadoEncontrado = empleados.find(
    (item) => item.codigo === empleado
  );

  const empleadoValido =
    empleado !== "" &&
    empleadoEncontrado;

  const productoEncontrado = productos.find(
    (item) => item.codigo === productoDetalle
  );

  const productoValido =
    productoDetalle !== "" &&
    productoEncontrado &&
    productoEncontrado.estado !== "No";

  const cantidadNumero = Number(cantidadDetalle);

  const cantidadValida =
    cantidadDetalle !== "" &&
    Number.isInteger(cantidadNumero) &&
    cantidadNumero > 0;

  // ==========================================
  // PEDIDOS FILTRADOS
  // ==========================================

  const pedidosFiltrados = pedidos
    .map((pedido, indiceOriginal) => ({
      pedido,
      indiceOriginal,
    }))
    .filter(({ pedido }) => {
      const textoBusqueda =
        busquedaCodigo.trim().toUpperCase();

      const coincideBusqueda =
        textoBusqueda === "" ||
        String(pedido.codigo || "")
          .toUpperCase()
          .includes(textoBusqueda);

      const coincideEstado =
        filtroEstado === "TODOS" ||
        String(pedido.estado || "").toUpperCase() ===
          filtroEstado;

      const coincideProveedor =
        filtroProveedor === "TODOS" ||
        String(pedido.proveedor || "") ===
          filtroProveedor;

      const coincideEmpleado =
        filtroEmpleado === "TODOS" ||
        String(pedido.empleado || "") ===
          filtroEmpleado;

      return (
        coincideBusqueda &&
        coincideEstado &&
        coincideProveedor &&
        coincideEmpleado
      );
    });

  const indicesFiltrados = pedidosFiltrados.map(
    (item) => item.indiceOriginal
  );

  const posicionActualFiltrada =
    indicesFiltrados.indexOf(indiceSeleccionado);

  const filtrosActivos =
    busquedaCodigo.trim() !== "" ||
    filtroEstado !== "TODOS" ||
    filtroProveedor !== "TODOS" ||
    filtroEmpleado !== "TODOS";

  // ==========================================
  // OBTENER NOMBRE DE PROVEEDOR
  // ==========================================

  const obtenerNombreProveedor = (pedido) => {
    if (pedido.nombreProveedor) {
      return pedido.nombreProveedor;
    }

    const encontrado = proveedores.find(
      (item) => item.codigo === pedido.proveedor
    );

    return encontrado?.nombre || "";
  };

  // ==========================================
  // OBTENER NOMBRE DE EMPLEADO
  // ==========================================

  const obtenerNombreEmpleado = (pedido) => {
    if (pedido.nombreEmpleado) {
      return pedido.nombreEmpleado;
    }

    const encontrado = empleados.find(
      (item) => item.codigo === pedido.empleado
    );

    if (!encontrado) return "";

    return `${encontrado.nombre || ""} ${
      encontrado.apellido || ""
    }`.trim();
  };

  // ==========================================
  // LIMPIAR FORMULARIO
  // ==========================================

  const limpiarFormulario = () => {
    setCodigo("");
    setCodigoOriginal("");
    setProveedor("");
    setEmpleado("");
    setEstado("REGISTRADO");
    setObservacion("");
    setFechaPedido("");
    setDetalles([]);

    setProductoDetalle("");
    setCantidadDetalle("");

    setIndiceSeleccionado(-1);
    setErrores({});
  };

  // ==========================================
  // MANEJAR CÓDIGO
  // ==========================================

  const manejarCodigo = (e) => {
    const valor = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);

    setCodigo(valor);

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));
  };

  // ==========================================
  // MANEJAR PROVEEDOR
  // ==========================================

  const manejarProveedor = (e) => {
    const valor = e.target.value;

    setProveedor(valor);

    setErrores((prev) => ({
      ...prev,
      proveedor: "",
    }));
  };

  // ==========================================
  // MANEJAR EMPLEADO
  // ==========================================

  const manejarEmpleado = (e) => {
    const valor = e.target.value;

    setEmpleado(valor);

    setErrores((prev) => ({
      ...prev,
      empleado: "",
    }));
  };

  // ==========================================
  // MANEJAR ESTADO
  // ==========================================

  const manejarEstado = (e) => {
    setEstado(e.target.value);

    setErrores((prev) => ({
      ...prev,
      estado: "",
    }));
  };

  // ==========================================
  // MANEJAR OBSERVACIÓN
  // ==========================================

  const manejarObservacion = (e) => {
    setObservacion(e.target.value);

    setErrores((prev) => ({
      ...prev,
      observacion: "",
    }));
  };

  // ==========================================
  // MANEJAR PRODUCTO
  // ==========================================

  const manejarProducto = (e) => {
    setProductoDetalle(e.target.value);

    setErrores((prev) => ({
      ...prev,
      producto: "",
    }));
  };

  // ==========================================
  // MANEJAR CANTIDAD
  // ==========================================

  const manejarCantidad = (e) => {
    setCantidadDetalle(e.target.value);

    setErrores((prev) => ({
      ...prev,
      cantidad: "",
    }));
  };

  // ==========================================
  // VALIDAR CÓDIGO AL SALIR
  // ==========================================

  const validarCodigoAlSalir = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (codigo.trim() === "") {
      mensaje = "El código del pedido es obligatorio.";
    } else if (codigo.length > 10) {
      mensaje = "El código no puede superar los 10 caracteres.";
    } else if (!/^[A-Z0-9]+$/.test(codigo)) {
      mensaje =
        "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje = `El código de pedido "${codigo}" ya existe.`;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: mensaje,
    }));

    return mensaje === "";
  };

  // ==========================================
  // VALIDAR CÓDIGO PARA MOVER
  // ==========================================

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (codigo.trim() === "") {
      mensaje = "El código del pedido es obligatorio.";
    } else if (codigo.length > 10) {
      mensaje = "El código no puede superar los 10 caracteres.";
    } else if (!/^[A-Z0-9]+$/.test(codigo)) {
      mensaje =
        "El código solo puede contener letras y números.";
    } else if (codigoExiste) {
      mensaje = `El código de pedido "${codigo}" ya existe.`;
    }

    if (mensaje) {
      setErrores((prev) => ({
        ...prev,
        codigo: mensaje,
      }));

      setTimeout(() => {
        codigoRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      codigo: "",
    }));

    return true;
  };

  // ==========================================
  // VALIDAR PROVEEDOR AL SALIR
  // ==========================================

  const validarProveedorAlSalir = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (!proveedor) {
      mensaje = "El proveedor es obligatorio.";
    } else if (!proveedorEncontrado) {
      mensaje = "El proveedor seleccionado no existe.";
    } else if (proveedorEncontrado.estado === "No") {
      mensaje = "El proveedor seleccionado está inactivo.";
    }

    setErrores((prev) => ({
      ...prev,
      proveedor: mensaje,
    }));

    return mensaje === "";
  };

  // ==========================================
  // VALIDAR PROVEEDOR PARA MOVER
  // ==========================================

  const validarProveedorParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (!proveedor) {
      mensaje = "El proveedor es obligatorio.";
    } else if (!proveedorEncontrado) {
      mensaje = "El proveedor seleccionado no existe.";
    } else if (proveedorEncontrado.estado === "No") {
      mensaje = "El proveedor seleccionado está inactivo.";
    }

    if (mensaje) {
      setErrores((prev) => ({
        ...prev,
        proveedor: mensaje,
      }));

      setTimeout(() => {
        proveedorRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      proveedor: "",
    }));

    return true;
  };

  // ==========================================
  // VALIDAR EMPLEADO AL SALIR
  // ==========================================

  const validarEmpleadoAlSalir = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (!empleado) {
      mensaje = "El empleado responsable es obligatorio.";
    } else if (!empleadoEncontrado) {
      mensaje = "El empleado seleccionado no existe.";
    }

    setErrores((prev) => ({
      ...prev,
      empleado: mensaje,
    }));

    return mensaje === "";
  };

  // ==========================================
  // VALIDAR EMPLEADO PARA MOVER
  // ==========================================

  const validarEmpleadoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (!empleado) {
      mensaje = "El empleado responsable es obligatorio.";
    } else if (!empleadoEncontrado) {
      mensaje = "El empleado seleccionado no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({
        ...prev,
        empleado: mensaje,
      }));

      setTimeout(() => {
        empleadoRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      empleado: "",
    }));

    return true;
  };

  // ==========================================
  // VALIDAR ESTADO
  // ==========================================

  const validarEstadoParaMover = () => {
    if (!formularioActivo) return true;

    const valido =
      estado &&
      estado.trim() !== "";

    if (!valido) {
      setErrores((prev) => ({
        ...prev,
        estado: "El estado es obligatorio.",
      }));

      setTimeout(() => {
        estadoRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      estado: "",
    }));

    return true;
  };

  // ==========================================
  // VALIDAR PRODUCTO AL SALIR
  // ==========================================

  const validarProductoAlSalir = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (!productoDetalle) {
      mensaje = "El producto es obligatorio.";
    } else if (!productoEncontrado) {
      mensaje = "El producto seleccionado no existe.";
    } else if (productoEncontrado.estado === "No") {
      mensaje = "El producto seleccionado está inactivo.";
    }

    setErrores((prev) => ({
      ...prev,
      producto: mensaje,
    }));

    return mensaje === "";
  };

  // ==========================================
  // VALIDAR PRODUCTO PARA MOVER
  // ==========================================

  const validarProductoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (!productoDetalle) {
      mensaje = "El producto es obligatorio.";
    } else if (!productoEncontrado) {
      mensaje = "El producto seleccionado no existe.";
    } else if (productoEncontrado.estado === "No") {
      mensaje = "El producto seleccionado está inactivo.";
    }

    if (mensaje) {
      setErrores((prev) => ({
        ...prev,
        producto: mensaje,
      }));

      setTimeout(() => {
        productoRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      producto: "",
    }));

    return true;
  };

  // ==========================================
  // VALIDAR CANTIDAD AL SALIR
  // ==========================================

  const validarCantidadAlSalir = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (cantidadDetalle === "") {
      mensaje = "La cantidad es obligatoria.";
    } else if (
      !Number.isInteger(cantidadNumero) ||
      cantidadNumero <= 0
    ) {
      mensaje =
        "La cantidad debe ser un número entero mayor que 0.";
    }

    setErrores((prev) => ({
      ...prev,
      cantidad: mensaje,
    }));

    return mensaje === "";
  };

  // ==========================================
  // VALIDAR CANTIDAD PARA MOVER
  // ==========================================

  const validarCantidadParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";

    if (cantidadDetalle === "") {
      mensaje = "La cantidad es obligatoria.";
    } else if (
      !Number.isInteger(cantidadNumero) ||
      cantidadNumero <= 0
    ) {
      mensaje =
        "La cantidad debe ser un número entero mayor que 0.";
    }

    if (mensaje) {
      setErrores((prev) => ({
        ...prev,
        cantidad: mensaje,
      }));

      setTimeout(() => {
        cantidadRef.current?.focus();
      }, 0);

      return false;
    }

    setErrores((prev) => ({
      ...prev,
      cantidad: "",
    }));

    return true;
  };

  // ==========================================
  // OBTENER CAMPO ACTUAL
  // ==========================================

  const obtenerCampoActual = () => {
    const activo = document.activeElement;

    if (activo === codigoRef.current) {
      return {
        validar: validarCodigoParaMover,
        ref: codigoRef,
      };
    }

    if (activo === proveedorRef.current) {
      return {
        validar: validarProveedorParaMover,
        ref: proveedorRef,
      };
    }

    if (activo === empleadoRef.current) {
      return {
        validar: validarEmpleadoParaMover,
        ref: empleadoRef,
      };
    }

    if (activo === estadoRef.current) {
      return {
        validar: validarEstadoParaMover,
        ref: estadoRef,
      };
    }

    if (activo === productoRef.current) {
      return {
        validar: validarProductoParaMover,
        ref: productoRef,
      };
    }

    if (activo === cantidadRef.current) {
      return {
        validar: validarCantidadParaMover,
        ref: cantidadRef,
      };
    }

    return null;
  };

  // ==========================================
  // BLOQUEAR CAMBIO DE CAMPO
  // ==========================================

  const bloquearCambioDeCampo = (e) => {
    if (!formularioActivo) return;

    // Si el usuario está haciendo clic
    // dentro del mismo campo, no bloquear.
    if (document.activeElement === e.currentTarget) {
      return;
    }

    const campoActual = obtenerCampoActual();

    if (!campoActual) return;

    const valido = campoActual.validar();

    if (!valido) {
      e.preventDefault();

      setTimeout(() => {
        campoActual.ref.current?.focus();
      }, 0);
    }
  };

  // ==========================================
  // MANEJAR TECLAS
  // ==========================================

  const manejarTeclaCampo = (
    e,
    validar,
    ref,
    siguienteRef,
    mensaje
  ) => {
    if (
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      return;
    }

    const valido = validar();

    if (!valido) {
      e.preventDefault();

      alert(mensaje);

      setTimeout(() => {
        ref.current?.focus();
      }, 0);

      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();

      setTimeout(() => {
        siguienteRef?.current?.focus();
      }, 0);
    }
  };

  // ==========================================
  // CARGAR PEDIDO
  // ==========================================

  const cargarPedido = (indice) => {
    const pedido = pedidos[indice];

    if (!pedido) return;

    setIndiceSeleccionado(indice);

    setCodigo(pedido.codigo || "");
    setCodigoOriginal(pedido.codigo || "");
    setProveedor(pedido.proveedor || "");
    setEmpleado(pedido.empleado || "");
    setEstado(pedido.estado || "REGISTRADO");
    setObservacion(pedido.observacion || "");
    setFechaPedido(pedido.fechaPedido || "");
    setDetalles(pedido.detalles || []);

    setProductoDetalle("");
    setCantidadDetalle("");

    setErrores({});
    setModo("consulta");
  };

  // ==========================================
  // AGREGAR DETALLE
  // ==========================================

  const agregarDetalle = () => {
    if (!validarProductoParaMover()) {
      alert("Seleccione un producto válido.");
      return;
    }

    if (!validarCantidadParaMover()) {
      alert(
        "La cantidad debe ser un número entero mayor que 0."
      );
      return;
    }

    const existeProducto = detalles.some(
      (item) =>
        item.producto === productoDetalle
    );

    if (existeProducto) {
      alert(
        "El producto ya fue agregado al pedido."
      );

      setErrores((prev) => ({
        ...prev,
        producto:
          "El producto ya fue agregado al pedido.",
      }));

      setTimeout(() => {
        productoRef.current?.focus();
      }, 0);

      return;
    }

    const nuevoDetalle = {
      idDetalle:
        `${codigo || "DET"}${Date.now()}`.slice(
          0,
          15
        ),

      producto: productoDetalle,

      nombreProducto:
        productoEncontrado.nombre ||
        productoDetalle,

      cantidad: cantidadNumero,
    };

    setDetalles((prev) => [
      ...prev,
      nuevoDetalle,
    ]);

    setProductoDetalle("");
    setCantidadDetalle("");

    setErrores((prev) => ({
      ...prev,
      producto: "",
      cantidad: "",
    }));

    setTimeout(() => {
      productoRef.current?.focus();
    }, 0);
  };

  // ==========================================
  // ELIMINAR DETALLE
  // ==========================================

  const eliminarDetalle = (indice) => {
    setDetalles((prev) =>
      prev.filter(
        (_, index) => index !== indice
      )
    );
  };

  // ==========================================
  // VALIDAR FORMULARIO COMPLETO
  // ==========================================

  const validarFormulario = () => {
    if (!validarCodigoParaMover()) {
      alert("Debe ingresar un código válido.");
      return false;
    }

    if (!validarProveedorParaMover()) {
      alert("Debe seleccionar un proveedor válido.");
      return false;
    }

    if (!validarEmpleadoParaMover()) {
      alert(
        "Debe seleccionar el empleado responsable."
      );
      return false;
    }

    if (!validarEstadoParaMover()) {
      alert("Debe seleccionar un estado.");
      return false;
    }

    if (detalles.length === 0) {
      alert(
        "Debe agregar al menos un producto al pedido."
      );

      setTimeout(() => {
        productoRef.current?.focus();
      }, 0);

      return false;
    }

    const productosInvalidos =
      detalles.some((detalle) => {
        const producto =
          productos.find(
            (item) =>
              item.codigo ===
              detalle.producto
          );

        return (
          !producto ||
          producto.estado === "No"
        );
      });

    if (productosInvalidos) {
      alert(
        "Uno o más productos del pedido no existen o están inactivos."
      );

      return false;
    }

    return true;
  };

  // ==========================================
  // GUARDAR / ACTUALIZAR
  // ==========================================

  const guardarPedido = async () => {
    if (!validarFormulario()) return;

    const pedido = {
      codigo: codigo
        .trim()
        .toUpperCase(),

      proveedor,

      empleado,

      estado,

      observacion:
        observacion.trim(),

      detalles: detalles.map(
        (detalle) => ({
          producto: detalle.producto,
          cantidad: Number(
            detalle.cantidad
          ),
        })
      ),
    };

    try {
      let respuesta;

      // NUEVO
      if (modo === "nuevo") {
        respuesta = await fetch(
          "http://localhost:5000/api/pedidos-proveedor",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(pedido),
          }
        );
      }

      // EDITAR
      if (modo === "editar") {
        respuesta = await fetch(
          `http://localhost:5000/api/pedidos-proveedor/${codigoOriginal}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(pedido),
          }
        );
      }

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
            "No se pudo guardar el pedido a proveedor."
        );

        return;
      }

      if (modo === "nuevo") {
        setPedidos([
          ...pedidos,
          datos.pedido,
        ]);

        alert(
          "Pedido a proveedor registrado correctamente."
        );
      }

      if (modo === "editar") {
        const pedidosActualizados =
          [...pedidos];

        pedidosActualizados[
          indiceSeleccionado
        ] = datos.pedido;

        setPedidos(
          pedidosActualizados
        );

        alert(
          "Pedido a proveedor actualizado correctamente."
        );
      }

      limpiarFormulario();
      setModo("consulta");

    } catch (error) {
      console.error(
        "Error al guardar pedido a proveedor:",
        error
      );

      alert(
        "No se pudo conectar con el servidor."
      );
    }
  };

  // ==========================================
  // NUEVO
  // ==========================================

  const nuevoPedido = () => {
    limpiarFormulario();

    setFechaPedido(
      obtenerFechaHora()
    );

    setEstado("REGISTRADO");

    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // ==========================================
  // EDITAR
  // ==========================================

  const editarPedido = () => {
    if (indiceSeleccionado === -1) {
      alert(
        "Seleccione un pedido para editar."
      );

      return;
    }

    setCodigoOriginal(
      pedidos[indiceSeleccionado].codigo
    );

    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  // ==========================================
  // DESHACER
  // ==========================================

  const deshacer = () => {
    if (
      modo === "editar" &&
      indiceSeleccionado !== -1
    ) {
      cargarPedido(
        indiceSeleccionado
      );

      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setModo("consulta");
      return;
    }

    alert(
      "No hay cambios para deshacer."
    );
  };

  // ==========================================
  // NAVEGACIÓN CON FILTROS
  // ==========================================

  const primero = () => {
    if (pedidosFiltrados.length === 0) return;

    cargarPedido(
      pedidosFiltrados[0].indiceOriginal
    );
  };

  const anterior = () => {
    if (pedidosFiltrados.length === 0) return;

    if (posicionActualFiltrada === -1) {
      cargarPedido(
        pedidosFiltrados[0].indiceOriginal
      );
      return;
    }

    if (posicionActualFiltrada > 0) {
      cargarPedido(
        pedidosFiltrados[
          posicionActualFiltrada - 1
        ].indiceOriginal
      );
    }
  };

  const siguiente = () => {
    if (pedidosFiltrados.length === 0) return;

    if (posicionActualFiltrada === -1) {
      cargarPedido(
        pedidosFiltrados[0].indiceOriginal
      );
      return;
    }

    if (
      posicionActualFiltrada <
      pedidosFiltrados.length - 1
    ) {
      cargarPedido(
        pedidosFiltrados[
          posicionActualFiltrada + 1
        ].indiceOriginal
      );
    }
  };

  const ultimo = () => {
    if (pedidosFiltrados.length === 0) return;

    cargarPedido(
      pedidosFiltrados[
        pedidosFiltrados.length - 1
      ].indiceOriginal
    );
  };

  // ==========================================
  // LIMPIAR FILTROS
  // ==========================================

  const limpiarFiltros = () => {
    setBusquedaCodigo("");
    setFiltroEstado("TODOS");
    setFiltroProveedor("TODOS");
    setFiltroEmpleado("TODOS");
  };

  // ==========================================
  // IMPRIMIR
  // ==========================================

  const imprimir = () => {
    window.print();
  };

  // ==========================================
  // SELECCIONAR PEDIDO
  // ==========================================

  const seleccionarPedido = (indice) => {
    cargarPedido(indice);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="pedido-proveedor-container">

      {/* ======================================
          ENCABEZADO
      ====================================== */}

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
            Compras
          </p>
        </div>

        <div>
          <strong>
            Fecha
          </strong>
          <p>
            {fecha}
          </p>
        </div>

        <div>
          <strong>
            Hora
          </strong>
          <p>
            {hora}
          </p>
        </div>

      </div>

      {/* ======================================
          FORMULARIO PRINCIPAL
      ====================================== */}

      <div className="pedido-proveedor-formulario">

        <h2>
          Registro de Pedidos a Proveedores
        </h2>

        <div className="form-grid">

          {/* CÓDIGO */}

          <div className="form-group">

            <label>
              Código del Pedido
            </label>

            <input
              ref={codigoRef}
              id="codigo"
              type="text"
              inputMode="text"
              value={codigo}
              maxLength={10}
              disabled={!formularioActivo}
              onChange={manejarCodigo}
              onKeyDown={(e) =>
                manejarTeclaCampo(
                  e,
                  validarCodigoParaMover,
                  codigoRef,
                  proveedorRef,
                  "Debe ingresar un código válido."
                )
              }
              onBlur={validarCodigoAlSalir}
              onMouseDown={bloquearCambioDeCampo}
              placeholder="Ej: PED001"
              className={
                errores.codigo
                  ? "campo-error"
                  : ""
              }
            />

            {formularioActivo &&
              codigo.length === 0 && (
                <small className="mensaje">
                  El código es obligatorio.
                </small>
              )}

            {formularioActivo &&
              codigo.length > 0 &&
              codigo.length < 10 &&
              !codigoExiste && (
                <small className="mensaje">
                  Código ingresado. Puede tener hasta 10 caracteres.
                </small>
              )}

            {formularioActivo &&
              codigo.length > 0 &&
              codigoExiste && (
                <small className="error">
                  ⚠ El código "{codigo}" ya existe.
                </small>
              )}

            {formularioActivo &&
              codigo.length > 0 &&
              !codigoExiste &&
              /^[A-Z0-9]+$/.test(codigo) && (
                <small className="mensaje">
                  ✓ Código disponible.
                </small>
              )}

            {errores.codigo && (
              <small className="error">
                ⚠ {errores.codigo}
              </small>
            )}

            {formularioActivo && (
              <small className="contador">
                {codigo.length}/10
              </small>
            )}

          </div>

          {/* PROVEEDOR */}

          <div className="form-group">

            <label>
              Proveedor
            </label>

            <select
              ref={proveedorRef}
              id="proveedor"
              value={proveedor}
              disabled={!formularioActivo}
              onChange={manejarProveedor}
              onKeyDown={(e) =>
                manejarTeclaCampo(
                  e,
                  validarProveedorParaMover,
                  proveedorRef,
                  empleadoRef,
                  "Debe seleccionar un proveedor válido."
                )
              }
              onBlur={validarProveedorAlSalir}
              onMouseDown={bloquearCambioDeCampo}
              className={
                errores.proveedor
                  ? "campo-error"
                  : ""
              }
            >

              <option value="">
                Seleccione un proveedor
              </option>

              {proveedores
                .filter(
                  (item) =>
                    item.estado !== "No" ||
                    item.codigo === proveedor
                )
                .map((item) => (
                  <option
                    key={item.codigo}
                    value={item.codigo}
                  >
                    {item.codigo} -{" "}
                    {item.nombre}
                    {item.estado === "No"
                      ? " (Inactivo)"
                      : ""}
                  </option>
                ))}

            </select>

            {formularioActivo &&
              !proveedor && (
                <small className="mensaje">
                  Seleccione un proveedor.
                </small>
              )}

            {formularioActivo &&
              proveedorValido && (
                <small className="mensaje">
                  ✓ Proveedor válido.
                </small>
              )}

            {errores.proveedor && (
              <small className="error">
                ⚠ {errores.proveedor}
              </small>
            )}

          </div>

          {/* EMPLEADO */}

          <div className="form-group">

            <label>
              Empleado Responsable
            </label>

            <select
              ref={empleadoRef}
              id="empleado"
              value={empleado}
              disabled={!formularioActivo}
              onChange={manejarEmpleado}
              onKeyDown={(e) =>
                manejarTeclaCampo(
                  e,
                  validarEmpleadoParaMover,
                  empleadoRef,
                  estadoRef,
                  "Debe seleccionar un empleado válido."
                )
              }
              onBlur={validarEmpleadoAlSalir}
              onMouseDown={bloquearCambioDeCampo}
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

            {formularioActivo &&
              !empleado && (
                <small className="mensaje">
                  Seleccione el empleado responsable.
                </small>
              )}

            {formularioActivo &&
              empleadoValido && (
                <small className="mensaje">
                  ✓ Empleado válido.
                </small>
              )}

            {errores.empleado && (
              <small className="error">
                ⚠ {errores.empleado}
              </small>
            )}

          </div>

          {/* ESTADO */}

          <div className="form-group">

            <label>
              Estado
            </label>

            <select
              ref={estadoRef}
              id="estado"
              value={estado}
              disabled={!formularioActivo}
              onChange={manejarEstado}
              onKeyDown={(e) =>
                manejarTeclaCampo(
                  e,
                  validarEstadoParaMover,
                  estadoRef,
                  observacionRef,
                  "Debe seleccionar un estado."
                )
              }
              onMouseDown={bloquearCambioDeCampo}
              className={
                errores.estado
                  ? "campo-error"
                  : ""
              }
            >

              <option value="REGISTRADO">
                REGISTRADO
              </option>

              <option value="ENVIADO">
                ENVIADO
              </option>

              <option value="RECIBIDO">
                RECIBIDO
              </option>

              <option value="CANCELADO">
                CANCELADO
              </option>

            </select>

            {formularioActivo && (
              <small className="mensaje">
                Seleccione el estado del pedido.
              </small>
            )}

            {errores.estado && (
              <small className="error">
                ⚠ {errores.estado}
              </small>
            )}

          </div>

          {/* OBSERVACIÓN */}

          <div className="form-group form-group-full">

            <label>
              Observación
            </label>

            <input
              ref={observacionRef}
              id="observacion"
              type="text"
              value={observacion}
              maxLength={150}
              disabled={!formularioActivo}
              onChange={manejarObservacion}
              placeholder="Observación del pedido"
            />

            {formularioActivo && (
              <small className="contador">
                {observacion.length}/150
              </small>
            )}

          </div>

        </div>

        {/* ======================================
            DETALLE DEL PEDIDO
        ====================================== */}

        <div className="detalle-section">

          <h3>
            Detalle del Pedido
          </h3>

          <div className="detalle-form">

            {/* PRODUCTO */}

            <div className="form-group">

              <label>
                Producto
              </label>

              <select
                ref={productoRef}
                id="productoDetalle"
                value={productoDetalle}
                disabled={!formularioActivo}
                onChange={manejarProducto}
                onKeyDown={(e) =>
                  manejarTeclaCampo(
                    e,
                    validarProductoParaMover,
                    productoRef,
                    cantidadRef,
                    "Debe seleccionar un producto válido."
                  )
                }
                onBlur={validarProductoAlSalir}
                onMouseDown={bloquearCambioDeCampo}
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

              {formularioActivo &&
                !productoDetalle && (
                  <small className="mensaje">
                    Seleccione un producto.
                  </small>
                )}

              {formularioActivo &&
                productoValido && (
                  <small className="mensaje">
                    ✓ Producto válido.
                  </small>
                )}

              {errores.producto && (
                <small className="error">
                  ⚠ {errores.producto}
                </small>
              )}

            </div>

            {/* CANTIDAD */}

            <div className="form-group">

              <label>
                Cantidad
              </label>

              <input
                ref={cantidadRef}
                id="cantidadDetalle"
                type="number"
                min="1"
                step="1"
                value={cantidadDetalle}
                disabled={!formularioActivo}
                onChange={manejarCantidad}
                onKeyDown={(e) =>
                  manejarTeclaCampo(
                    e,
                    validarCantidadParaMover,
                    cantidadRef,
                    productoRef,
                    "Debe ingresar una cantidad válida."
                  )
                }
                onBlur={validarCantidadAlSalir}
                onMouseDown={bloquearCambioDeCampo}
                className={
                  errores.cantidad
                    ? "campo-error"
                    : ""
                }
              />

              {formularioActivo &&
                cantidadDetalle === "" && (
                  <small className="mensaje">
                    Ingrese una cantidad.
                  </small>
                )}

              {formularioActivo &&
                cantidadDetalle !== "" &&
                !cantidadValida && (
                  <small className="error">
                    ⚠ La cantidad debe ser un número entero mayor que 0.
                  </small>
                )}

              {formularioActivo &&
                cantidadValida && (
                  <small className="mensaje">
                    ✓ Cantidad válida.
                  </small>
                )}

              {errores.cantidad && (
                <small className="error">
                  ⚠ {errores.cantidad}
                </small>
              )}

            </div>

            {/* BOTÓN AGREGAR */}

            <div className="detalle-boton">

              <button
                type="button"
                onClick={agregarDetalle}
                disabled={
                  !formularioActivo ||
                  !productoValido ||
                  !cantidadValida
                }
              >
                Agregar Producto
              </button>

            </div>

          </div>

          {/* TABLA DE DETALLES */}

          {detalles.length === 0 ? (

            <p className="sin-detalles">
              No hay productos agregados al pedido.
            </p>

          ) : (

            <div className="tabla-detalle">

              <table>

                <thead>

                  <tr>
                    <th>#</th>
                    <th>Producto</th>
                    <th>Cantidad</th>

                    {modo !== "consulta" && (
                      <th>Acción</th>
                    )}

                  </tr>

                </thead>

                <tbody>

                  {detalles.map(
                    (detalle, index) => (

                      <tr
                        key={
                          detalle.idDetalle ||
                          `${detalle.producto}-${index}`
                        }
                      >

                        <td>
                          {index + 1}
                        </td>

                        <td>
                          {detalle.producto} -{" "}
                          {detalle.nombreProducto}
                        </td>

                        <td>
                          {detalle.cantidad}
                        </td>

                        {modo !== "consulta" && (
                          <td>

                            <button
                              type="button"
                              className="btn-eliminar"
                              onClick={() =>
                                eliminarDetalle(
                                  index
                                )
                              }
                            >
                              Eliminar
                            </button>

                          </td>
                        )}

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

      {/* ======================================
          NAVEGACIÓN
      ====================================== */}

      <div className="botones-navegacion">

        <button
          onClick={primero}
          disabled={
            pedidosFiltrados.length === 0
          }
        >
          Primero
        </button>

        <button
          onClick={anterior}
          disabled={
            pedidosFiltrados.length === 0 ||
            posicionActualFiltrada <= 0
          }
        >
          Anterior
        </button>

        <button
          onClick={siguiente}
          disabled={
            pedidosFiltrados.length === 0 ||
            posicionActualFiltrada ===
              pedidosFiltrados.length - 1
          }
        >
          Siguiente
        </button>

        <button
          onClick={ultimo}
          disabled={
            pedidosFiltrados.length === 0
          }
        >
          Último
        </button>

      </div>

      {/* ======================================
          OPERACIONES
      ====================================== */}

      <div className="botones-operacion">

        <button
          onClick={nuevoPedido}
        >
          Nuevo
        </button>

        <button
          onClick={guardarPedido}
          disabled={!formularioActivo}
        >
          Guardar
        </button>

        <button
          onClick={editarPedido}
          disabled={
            indiceSeleccionado === -1 ||
            modo !== "consulta"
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

        <button
          onClick={imprimir}
        >
          Imprimir
        </button>

        <button
          className="btn-salir"
          onClick={onVolver}
        >
          Salir
        </button>

      </div>

      {/* ======================================
          LISTADO
      ====================================== */}

      <div className="pedido-listado">

        <h3>
          Pedidos a Proveedores Registrados
        </h3>

        <p>
          Seleccione un pedido para consultar o editar sus datos.
        </p>

        {/* ======================================
            FILTROS
        ====================================== */}

        {pedidos.length > 0 && (
          <div className="filtros-tabla">

            <div className="filtro-grupo">

              <label>
                Buscar código
              </label>

              <input
                type="text"
                value={busquedaCodigo}
                maxLength={10}
                placeholder="Ej: PED001"
                onChange={(e) =>
                  setBusquedaCodigo(
                    e.target.value
                      .toUpperCase()
                      .replace(
                        /[^A-Z0-9]/g,
                        ""
                      )
                  )
                }
              />

            </div>

            <div className="filtro-grupo">

              <label>
                Estado
              </label>

              <select
                value={filtroEstado}
                onChange={(e) =>
                  setFiltroEstado(
                    e.target.value
                  )
                }
              >
                <option value="TODOS">
                  Todos los estados
                </option>

                <option value="REGISTRADO">
                  REGISTRADO
                </option>

                <option value="ENVIADO">
                  ENVIADO
                </option>

                <option value="RECIBIDO">
                  RECIBIDO
                </option>

                <option value="CANCELADO">
                  CANCELADO
                </option>
              </select>

            </div>

            <div className="filtro-grupo">

              <label>
                Proveedor
              </label>

              <select
                value={filtroProveedor}
                onChange={(e) =>
                  setFiltroProveedor(
                    e.target.value
                  )
                }
              >

                <option value="TODOS">
                  Todos los proveedores
                </option>

                {proveedores.map((item) => (
                  <option
                    key={item.codigo}
                    value={item.codigo}
                  >
                    {item.codigo} -{" "}
                    {item.nombre}
                  </option>
                ))}

              </select>

            </div>

            <div className="filtro-grupo">

              <label>
                Empleado
              </label>

              <select
                value={filtroEmpleado}
                onChange={(e) =>
                  setFiltroEmpleado(
                    e.target.value
                  )
                }
              >

                <option value="TODOS">
                  Todos los empleados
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

            </div>

            <div className="filtro-acciones">

              <button
                type="button"
                onClick={limpiarFiltros}
                disabled={!filtrosActivos}
              >
                Limpiar filtros
              </button>

            </div>

          </div>
        )}

        {/* ======================================
            RESUMEN DE FILTROS
        ====================================== */}

        {pedidos.length > 0 && (
          <div className="resumen-filtros">
            Mostrando{" "}
            <strong>
              {pedidosFiltrados.length}
            </strong>{" "}
            de{" "}
            <strong>
              {pedidos.length}
            </strong>{" "}
            pedidos
          </div>
        )}

        {/* ======================================
            TABLA
        ====================================== */}

        {pedidos.length === 0 ? (

          <p className="sin-registros">
            No hay pedidos a proveedores registrados.
          </p>

        ) : pedidosFiltrados.length === 0 ? (

          <p className="sin-registros">
            No hay pedidos que coincidan con los filtros seleccionados.
          </p>

        ) : (

          <div className="tabla-container">

            <table>

              <thead>

                <tr>
                  <th>#</th>
                  <th>Código</th>
                  <th>Proveedor</th>
                  <th>Empleado</th>
                  <th>Fecha</th>
                  <th>Productos</th>
                  <th>Estado</th>
                </tr>

              </thead>

              <tbody>

                {pedidosFiltrados.map(
                  ({
                    pedido,
                    indiceOriginal,
                  }, index) => (

                    <tr
                      key={pedido.codigo}
                      className={
                        indiceSeleccionado ===
                        indiceOriginal
                          ? "fila-seleccionada"
                          : ""
                      }
                      onClick={() =>
                        seleccionarPedido(
                          indiceOriginal
                        )
                      }
                    >

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {pedido.codigo}
                      </td>

                      <td>
                        {pedido.proveedor} -{" "}
                        {obtenerNombreProveedor(
                          pedido
                        )}
                      </td>

                      <td>
                        {pedido.empleado} -{" "}
                        {obtenerNombreEmpleado(
                          pedido
                        )}
                      </td>

                      <td>
                        {pedido.fechaPedido}
                      </td>

                      <td>
                        {pedido.detalles?.length || 0}
                      </td>

                      <td>
                        <span
                          className={`estado-${String(
                            pedido.estado || ""
                          ).toLowerCase()}`}
                        >
                          {pedido.estado}
                        </span>
                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default PedidoProveedor;