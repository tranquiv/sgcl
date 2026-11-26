import { useState, useRef, useEffect } from "react";
import "./Empleado.css";

function Empleado({
  empleados = [],
  setEmpleados,
  empresas = [],
  roles = [],
  areas = [],
  distritos = [],
  onVolver,
}) {
  // =====================================================
  // DATOS DEL FORMULARIO
  // =====================================================
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [distrito, setDistrito] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [fechaContratacion, setFechaContratacion] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [rol, setRol] = useState("");
  const [area, setArea] = useState("");
  const [esUsuario, setEsUsuario] = useState("No");
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");

  const [indiceActual, setIndiceActual] = useState(-1);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [modo, setModo] = useState("consulta");
  const [errores, setErrores] = useState({});

  // =====================================================
  // FILTROS DE BÚSQUEDA
  // =====================================================
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEmpresa, setFiltroEmpresa] = useState("TODOS");
  const [filtroUsuario, setFiltroUsuario] = useState("TODOS");
  const [filtroRol, setFiltroRol] = useState("TODOS");
  const [filtroArea, setFiltroArea] = useState("TODOS");
  const [filtroDistrito, setFiltroDistrito] = useState("TODOS");

  const limpiarFiltros = () => {
    setBusquedaTexto("");
    setFiltroEmpresa("TODOS");
    setFiltroUsuario("TODOS");
    setFiltroRol("TODOS");
    setFiltroArea("TODOS");
    setFiltroDistrito("TODOS");
  };

  // =====================================================
  // REFERENCIAS
  // =====================================================
  const codigoRef = useRef(null);
  const nombreRef = useRef(null);
  const apellidoRef = useRef(null);
  const telefonoRef = useRef(null);
  const direccionRef = useRef(null);
  const distritoRef = useRef(null);
  const fechaNacimientoRef = useRef(null);
  const fechaContratacionRef = useRef(null);
  const empresaRef = useRef(null);
  const rolRef = useRef(null);
  const areaRef = useRef(null);
  const esUsuarioRef = useRef(null);
  const usuarioRef = useRef(null);
  const contrasenaRef = useRef(null);

  const [fecha] = useState(new Date().toLocaleDateString("es-PY"));
  const [hora] = useState(
    new Date().toLocaleTimeString("es-PY", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const formularioActivo = modo === "nuevo" || modo === "editar";

  // Carga inicial desde la API de Node.js
  useEffect(() => {
    const obtenerEmpleados = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/empleados");
        if (res.ok) {
          const data = await res.json();
          setEmpleados(data);
        }
      } catch (err) {
        console.error("Error al obtener empleados:", err);
      }
    };
    obtenerEmpleados();
  }, [setEmpleados]);

  // =====================================================
  // VALIDACIONES BÁSICAS Y AUXILIARES
  // =====================================================

  const codigoExiste = (valor, excluirIndice = -1) => {
    return empleados.some(
      (emp, index) =>
        index !== excluirIndice &&
        String(emp.codigo || "").trim() === String(valor || "").trim()
    );
  };

  const empresaExiste = (valor) => {
    return empresas.some(
      (e) => String(e.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
  };

  const rolExiste = (valor) => {
    return roles.some(
      (r) => String(r.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
  };

  const areaExiste = (valor) => {
    return areas.some(
      (a) => String(a.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
  };

  const distritoExiste = (valor) => {
    return distritos.some(
      (d) => String(d.codigo || "").toUpperCase() === String(valor || "").toUpperCase()
    );
  };

  // =====================================================
  // MANEJADORES DE INPUT Y VALIDACIÓN PASO A PASO
  // =====================================================

  const manejarCodigo = (e) => {
    const valor = e.target.value.replace(/\D/g, "").slice(0, 10);
    setCodigo(valor);
    if (valor.length < 1) {
      setNombre("");
      setApellido("");
      setTelefono("");
      setDireccion("");
      setDistrito("");
      setFechaNacimiento("");
      setFechaContratacion("");
      setEmpresa("");
      setRol("");
      setArea("");
      setEsUsuario("No");
      setUsuario("");
      setContrasena("");
    }
    setErrores((prev) => ({ ...prev, codigo: "" }));
  };

  const manejarEsUsuario = (e) => {
    const valor = e.target.value;
    setEsUsuario(valor);
    if (valor === "No") {
      setUsuario("");
      setContrasena("");
      setErrores((prev) => ({ ...prev, usuario: "", contrasena: "" }));
    }
  };

  const validarCodigoParaMover = () => {
    if (!formularioActivo) return true;

    let mensaje = "";
    if (!codigo.trim()) {
      mensaje = "El número de cédula es obligatorio.";
    } else if (!/^\d+$/.test(codigo) || codigo.length < 1 || codigo.length > 10) {
      mensaje = "La cédula debe contener únicamente números (hasta 10 dígitos).";
    } else if (codigoExiste(codigo, indiceActual)) {
      mensaje = `La cédula "${codigo}" ya se encuentra registrada.`;
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, codigo: mensaje }));
      setTimeout(() => codigoRef.current?.focus(), 0);
      return false;
    }

    setErrores((prev) => ({ ...prev, codigo: "" }));
    return true;
  };

  const validarNombreParaMover = () => {
    if (!formularioActivo) return true;
    if (!nombre.trim()) {
      setErrores((prev) => ({ ...prev, nombre: "El nombre es obligatorio." }));
      setTimeout(() => nombreRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, nombre: "" }));
    return true;
  };

  const validarApellidoParaMover = () => {
    if (!formularioActivo) return true;
    if (!apellido.trim()) {
      setErrores((prev) => ({ ...prev, apellido: "El apellido es obligatorio." }));
      setTimeout(() => apellidoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, apellido: "" }));
    return true;
  };

  const validarTelefonoParaMover = () => {
    if (!formularioActivo) return true;
    if (!telefono.trim()) {
      setErrores((prev) => ({ ...prev, telefono: "El teléfono es obligatorio." }));
      setTimeout(() => telefonoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, telefono: "" }));
    return true;
  };

  const validarDireccionParaMover = () => {
    if (!formularioActivo) return true;
    if (!direccion.trim()) {
      setErrores((prev) => ({ ...prev, direccion: "La dirección es obligatoria." }));
      setTimeout(() => direccionRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, direccion: "" }));
    return true;
  };

  const validarDistritoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!distrito) {
      mensaje = "Debe seleccionar un distrito.";
    } else if (!distritoExiste(distrito)) {
      mensaje = "El distrito seleccionado no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, distrito: mensaje }));
      setTimeout(() => distritoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, distrito: "" }));
    return true;
  };

  const obtenerFechaLimite18Anios = () => {
    const hoy = new Date();
    hoy.setFullYear(hoy.getFullYear() - 18);
    return hoy;
  };

  const validarFechaNacimientoParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!fechaNacimiento) {
      mensaje = "La fecha de nacimiento es obligatoria.";
    } else {
      const fechaIngresada = new Date(fechaNacimiento);
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);

      const limite18 = obtenerFechaLimite18Anios();
      limite18.setHours(0, 0, 0, 0);

      if (fechaIngresada > hoy) {
        mensaje = "La fecha de nacimiento no puede ser una fecha futura.";
      } else if (fechaIngresada > limite18) {
        mensaje = "El empleado debe ser mayor de 18 años.";
      }
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, fechaNacimiento: mensaje }));
      setTimeout(() => fechaNacimientoRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, fechaNacimiento: "" }));
    return true;
  };

  const validarFechaContratacionParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!fechaContratacion) {
      mensaje = "La fecha de contratación es obligatoria.";
    } else {
      const fechaIngresada = new Date(fechaContratacion);
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);

      if (fechaIngresada > hoy) {
        mensaje = "La fecha de contratación no puede ser una fecha futura.";
      } else if (fechaNacimiento) {
        const fechaNac = new Date(fechaNacimiento);
        if (fechaIngresada < fechaNac) {
          mensaje = "La fecha de contratación no puede ser anterior a la de nacimiento.";
        }
      }
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, fechaContratacion: mensaje }));
      setTimeout(() => fechaContratacionRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, fechaContratacion: "" }));
    return true;
  };

  const validarEmpresaParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!empresa) {
      mensaje = "Debe seleccionar una empresa.";
    } else if (!empresaExiste(empresa)) {
      mensaje = "La empresa seleccionada no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, empresa: mensaje }));
      setTimeout(() => empresaRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, empresa: "" }));
    return true;
  };

  const validarRolParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!rol) {
      mensaje = "Debe seleccionar un rol.";
    } else if (!rolExiste(rol)) {
      mensaje = "El rol seleccionado no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, rol: mensaje }));
      setTimeout(() => rolRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, rol: "" }));
    return true;
  };

  const validarAreaParaMover = () => {
    if (!formularioActivo) return true;
    let mensaje = "";
    if (!area) {
      mensaje = "Debe seleccionar un área.";
    } else if (!areaExiste(area)) {
      mensaje = "El área seleccionada no existe.";
    }

    if (mensaje) {
      setErrores((prev) => ({ ...prev, area: mensaje }));
      setTimeout(() => areaRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, area: "" }));
    return true;
  };

  const validarUsuarioParaMover = () => {
    if (!formularioActivo || esUsuario !== "Sí") return true;
    if (!usuario.trim()) {
      setErrores((prev) => ({ ...prev, usuario: "El usuario del sistema es obligatorio." }));
      setTimeout(() => usuarioRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, usuario: "" }));
    return true;
  };

  const validarContrasenaParaMover = () => {
    if (!formularioActivo || esUsuario !== "Sí") return true;
    if (!contrasena.trim()) {
      setErrores((prev) => ({ ...prev, contrasena: "La contraseña es obligatoria." }));
      setTimeout(() => contrasenaRef.current?.focus(), 0);
      return false;
    }
    setErrores((prev) => ({ ...prev, contrasena: "" }));
    return true;
  };

  // =====================================================
  // CONTROL DE CLICS (ONMOUSEDOWN) E INTERCEPCIÓN EN CASCADA
  // =====================================================

  const manejarIntentoNombre = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover()) e.preventDefault();
  };

  const manejarIntentoApellido = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover()) e.preventDefault();
  };

  const manejarIntentoTelefono = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover()) e.preventDefault();
  };

  const manejarIntentoDireccion = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover()) e.preventDefault();
  };

  const manejarIntentoDistrito = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover()) e.preventDefault();
  };

  const manejarIntentoFechaNacimiento = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover()) e.preventDefault();
  };

  const manejarIntentoFechaContratacion = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaNacimientoParaMover()) e.preventDefault();
  };

  const manejarIntentoEmpresa = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaContratacionParaMover()) e.preventDefault();
  };

  const manejarIntentoRol = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaContratacionParaMover() || !validarEmpresaParaMover()) e.preventDefault();
  };

  const manejarIntentoArea = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaContratacionParaMover() || !validarEmpresaParaMover() || !validarRolParaMover()) e.preventDefault();
  };

  const manejarIntentoEsUsuario = (e) => {
    if (!formularioActivo) return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaContratacionParaMover() || !validarEmpresaParaMover() || !validarRolParaMover() || !validarAreaParaMover()) e.preventDefault();
  };

  const manejarIntentoUsuario = (e) => {
    if (!formularioActivo || esUsuario !== "Sí") return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaContratacionParaMover() || !validarEmpresaParaMover() || !validarRolParaMover() || !validarAreaParaMover()) e.preventDefault();
  };

  const manejarIntentoContrasena = (e) => {
    if (!formularioActivo || esUsuario !== "Sí") return;
    if (!validarCodigoParaMover() || !validarNombreParaMover() || !validarApellidoParaMover() || !validarTelefonoParaMover() || !validarDireccionParaMover() || !validarDistritoParaMover() || !validarFechaNacimientoParaMover() || !validarFechaContratacionParaMover() || !validarEmpresaParaMover() || !validarRolParaMover() || !validarAreaParaMover() || !validarUsuarioParaMover()) e.preventDefault();
  };

  const prevenirDesenfoque = (e) => {
    if (e.target.closest("button")) return;

    if (!formularioActivo) return;
    const esControl = ["INPUT", "SELECT", "BUTTON", "TEXTAREA"].includes(e.target.tagName);

    if (!esControl) {
      const activo = document.activeElement;
      if (activo === codigoRef.current) validarCodigoParaMover();
      else if (activo === nombreRef.current) { if (validarCodigoParaMover()) validarNombreParaMover(); }
      else if (activo === apellidoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover()) validarApellidoParaMover(); }
      else if (activo === telefonoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover()) validarTelefonoParaMover(); }
      else if (activo === direccionRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarTelefonoParaMover()) validarDireccionParaMover(); }
      else if (activo === distritoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarTelefonoParaMover() && validarDireccionParaMover()) validarDistritoParaMover(); }
      else if (activo === fechaNacimientoRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarTelefonoParaMover() && validarDireccionParaMover() && validarDistritoParaMover()) validarFechaNacimientoParaMover(); }
      else if (activo === fechaContratacionRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarTelefonoParaMover() && validarDireccionParaMover() && validarDistritoParaMover() && validarFechaNacimientoParaMover()) validarFechaContratacionParaMover(); }
      else if (activo === empresaRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarTelefonoParaMover() && validarDireccionParaMover() && validarDistritoParaMover() && validarFechaNacimientoParaMover() && validarFechaContratacionParaMover()) validarEmpresaParaMover(); }
      else if (activo === rolRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarTelefonoParaMover() && validarDireccionParaMover() && validarDistritoParaMover() && validarFechaNacimientoParaMover() && validarFechaContratacionParaMover() && validarEmpresaParaMover()) validarRolParaMover(); }
      else if (activo === areaRef.current) { if (validarCodigoParaMover() && validarNombreParaMover() && validarApellidoParaMover() && validarTelefonoParaMover() && validarDireccionParaMover() && validarDistritoParaMover() && validarFechaNacimientoParaMover() && validarFechaContratacionParaMover() && validarEmpresaParaMover() && validarRolParaMover()) validarAreaParaMover(); }
      else if (activo === usuarioRef.current) { if (esUsuario === "Sí") validarUsuarioParaMover(); }
      else if (activo === contrasenaRef.current) { if (esUsuario === "Sí") { if (validarUsuarioParaMover()) validarContrasenaParaMover(); } }
    }
  };

  const manejarTecla = (e, validador, siguienteRef) => {
    if (e.key === "Tab" || e.key === "Enter") {
      if (!validador()) {
        e.preventDefault();
      } else if (e.key === "Enter") {
        e.preventDefault();
        setTimeout(() => siguienteRef?.current?.focus(), 0);
      }
    }
  };

  // =====================================================
  // OPERACIONES CRUD Y ACCIONES
  // =====================================================

  const limpiarFormulario = () => {
    setCodigo("");
    setNombre("");
    setApellido("");
    setTelefono("");
    setDireccion("");
    setDistrito("");
    setFechaNacimiento("");
    setFechaContratacion("");
    setEmpresa("");
    setRol("");
    setArea("");
    setEsUsuario("No");
    setUsuario("");
    setContrasena("");
    setErrores({});
  };

  const nuevo = () => {
    limpiarFormulario();
    setIndiceActual(-1);
    setCodigoOriginal("");
    setModo("nuevo");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const validarTodosLosCampos = () => {
    if (!validarCodigoParaMover()) return false;
    if (!validarNombreParaMover()) return false;
    if (!validarApellidoParaMover()) return false;
    if (!validarTelefonoParaMover()) return false;
    if (!validarDireccionParaMover()) return false;
    if (!validarDistritoParaMover()) return false;
    if (!validarFechaNacimientoParaMover()) return false;
    if (!validarFechaContratacionParaMover()) return false;
    if (!validarEmpresaParaMover()) return false;
    if (!validarRolParaMover()) return false;
    if (!validarAreaParaMover()) return false;
    if (esUsuario === "Sí") {
      if (!validarUsuarioParaMover()) return false;
      if (!validarContrasenaParaMover()) return false;
    }
    return true;
  };

  const guardar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const nuevoEmpleado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      distrito,
      fechaNacimiento,
      fechaContratacion,
      empresa,
      rol,
      area,
      esUsuario,
      usuario: esUsuario === "Sí" ? usuario.trim() : null,
      contrasena: esUsuario === "Sí" ? contrasena.trim() : null,
    };

    try {
      const respuesta = await fetch("http://localhost:5000/api/empleados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoEmpleado),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al registrar el empleado.");
        return;
      }

      const empleadoGuardado = datos.empleado || nuevoEmpleado;

      setEmpleados((prev) => [...prev, empleadoGuardado]);
      alert("Empleado registrado correctamente.");

      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const cargarEmpleado = (indice) => {
    if (formularioActivo) {
      alert("Debe guardar o deshacer los cambios antes de seleccionar otro registro.");
      return;
    }
    if (indice < 0 || indice >= empleados.length) return;

    const emp = empleados[indice];
    setCodigo(String(emp.codigo || ""));
    setNombre(emp.nombre || "");
    setApellido(emp.apellido || "");
    setTelefono(emp.telefono || "");
    setDireccion(emp.direccion || "");
    setDistrito(emp.distrito || "");
    setFechaNacimiento(emp.fechaNacimiento ? emp.fechaNacimiento.split("T")[0] : emp.fecha_nacimiento ? emp.fecha_nacimiento.split("T")[0] : "");
    setFechaContratacion(emp.fechaContratacion ? emp.fechaContratacion.split("T")[0] : emp.fecha_contratacion ? emp.fecha_contratacion.split("T")[0] : "");
    setEmpresa(emp.empresa || emp.id_empresa || "");
    setRol(emp.rol || "");
    setArea(emp.area || emp.id_area || "");
    setEsUsuario(emp.esUsuario || emp.es_usuario || emp.esAdministrador || emp.es_administrador || "No");
    setUsuario(emp.usuario || "");
    setContrasena(emp.contrasena || "");

    setCodigoOriginal(emp.codigo || "");
    setIndiceActual(indice);
    setErrores({});
    setModo("consulta");
  };

  const editar = () => {
    if (indiceActual === -1) {
      alert("Seleccione un empleado para editar.");
      return;
    }

    setCodigoOriginal(empleados[indiceActual].codigo);
    setErrores({});
    setModo("editar");

    setTimeout(() => {
      codigoRef.current?.focus();
    }, 100);
  };

  const actualizar = async (e) => {
    if (e) e.preventDefault();

    if (!validarTodosLosCampos()) return;

    const empleadoActualizado = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      distrito,
      fechaNacimiento,
      fechaContratacion,
      empresa,
      rol,
      area,
      esUsuario,
      usuario: esUsuario === "Sí" ? usuario.trim() : null,
      contrasena: esUsuario === "Sí" ? contrasena.trim() : null,
    };

    try {
      const respuesta = await fetch(
        `http://localhost:5000/api/empleados/${codigoOriginal}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(empleadoActualizado),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        alert(datos.mensaje || datos.error || "Error al actualizar el empleado.");
        return;
      }

      const empleadoModificado = datos.empleado || empleadoActualizado;

      setEmpleados((prev) =>
        prev.map((emp, index) =>
          index === indiceActual ? empleadoModificado : emp
        )
      );

      setCodigoOriginal(empleadoModificado.codigo);
      setModo("consulta");
      setErrores({});

      alert("Datos del empleado actualizados correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  const deshacer = () => {
    setErrores({});

    if (modo === "editar" && indiceActual !== -1) {
      cargarEmpleado(indiceActual);
      return;
    }

    if (modo === "nuevo") {
      limpiarFormulario();
      setIndiceActual(-1);
      setCodigoOriginal("");
      setModo("consulta");
      return;
    }

    alert("No hay cambios para deshacer.");
  };

  const imprimir = () => {
    window.print();
  };

  const salir = () => {
    if (formularioActivo) {
      const confirmar = window.confirm(
        "Hay cambios en el formulario. ¿Desea salir sin guardar?"
      );
      if (!confirmar) return;
    }

    if (onVolver) {
      onVolver();
    }
  };

  // Auxiliares para mostrar nombres en el listado
  const obtenerNombreEmpresa = (codigoEmpresa) => {
    const empresaEncontrada = empresas.find(
      (e) => String(e.codigo).toUpperCase() === String(codigoEmpresa).toUpperCase()
    );
    return empresaEncontrada ? `${empresaEncontrada.codigo} - ${empresaEncontrada.nombre}` : codigoEmpresa;
  };

  const obtenerNombreRol = (codigoRol) => {
    const rolEncontrado = roles.find(
      (r) => String(r.codigo).toUpperCase() === String(codigoRol).toUpperCase()
    );
    return rolEncontrado ? `${rolEncontrado.codigo} - ${rolEncontrado.nombre}` : codigoRol;
  };

  const obtenerNombreArea = (codigoArea) => {
    const areaEncontrada = areas.find(
      (a) => String(a.codigo).toUpperCase() === String(codigoArea).toUpperCase()
    );
    return areaEncontrada ? `${areaEncontrada.codigo} - ${areaEncontrada.nombre}` : codigoArea;
  };

  const obtenerNombreDistrito = (codigoDistrito) => {
    const distritoEncontrado = distritos.find(
      (d) => String(d.codigo).toUpperCase() === String(codigoDistrito).toUpperCase()
    );
    return distritoEncontrado
      ? `${distritoEncontrado.codigo} - ${distritoEncontrado.nombre}`
      : codigoDistrito;
  };

  // =====================================================
  // LÓGICA DE FILTRADO Y NAVEGACIÓN
  // =====================================================

  const empleadosFiltrados = empleados
    .map((emp, indiceOriginal) => ({ emp, indiceOriginal }))
    .filter(({ emp }) => {
      const busqueda = busquedaTexto.trim().toLowerCase();
      const coincideBusqueda =
        busqueda === "" ||
        String(emp.codigo || "").toLowerCase().includes(busqueda) ||
        String(emp.nombre || "").toLowerCase().includes(busqueda) ||
        String(emp.apellido || "").toLowerCase().includes(busqueda);

      const coincideEmpresa =
        filtroEmpresa === "TODOS" || String(emp.empresa || emp.id_empresa || "").toUpperCase() === filtroEmpresa.toUpperCase();

      const usuarioValor = emp.esUsuario || emp.es_usuario || emp.esAdministrador || emp.es_administrador || "No";
      const coincideUsuario =
        filtroUsuario === "TODOS" || String(usuarioValor) === filtroUsuario;

      const coincideRol =
        filtroRol === "TODOS" || String(emp.rol || "").toUpperCase() === filtroRol.toUpperCase();

      const coincideArea =
        filtroArea === "TODOS" || String(emp.area || emp.id_area || "").toUpperCase() === filtroArea.toUpperCase();

      const coincideDistrito =
        filtroDistrito === "TODOS" || String(emp.distrito || "").toUpperCase() === filtroDistrito.toUpperCase();

      return coincideBusqueda && coincideEmpresa && coincideUsuario && coincideRol && coincideArea && coincideDistrito;
    });

  const indicesFiltrados = empleadosFiltrados.map((item) => item.indiceOriginal);
  const posicionActualFiltrada = indicesFiltrados.indexOf(indiceActual);

  const primero = () =>
    empleadosFiltrados.length > 0 && cargarEmpleado(empleadosFiltrados[0].indiceOriginal);
  const anterior = () =>
    posicionActualFiltrada > 0 && cargarEmpleado(empleadosFiltrados[posicionActualFiltrada - 1].indiceOriginal);
  const siguiente = () =>
    posicionActualFiltrada >= 0 &&
    posicionActualFiltrada < empleadosFiltrados.length - 1 &&
    cargarEmpleado(empleadosFiltrados[posicionActualFiltrada + 1].indiceOriginal);
  const ultimo = () =>
    empleadosFiltrados.length > 0 && cargarEmpleado(empleadosFiltrados[empleadosFiltrados.length - 1].indiceOriginal);

  const hoyStr = new Date().toISOString().split("T")[0];
  const maxNacimientoDate = obtenerFechaLimite18Anios();
  const maxNacimientoStr = maxNacimientoDate.toISOString().split("T")[0];

  return (
    <div className="empleado-container" onMouseDown={prevenirDesenfoque}>
      {/* ENCABEZADO */}
      <div className="form-header">
        <div>
          <strong>DATOS DE LA EMPRESA</strong>
          <p>SGCL - Sistema de Gestión Ciclo Librería</p>
        </div>
        <div>
          <strong>MÓDULO</strong>
          <p>Roles y Empleados - Empleados</p>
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

      {/* FORMULARIO */}
      <div className="empleado-formulario">
        <h2>Gestión de Empleados</h2>

        <form onSubmit={modo === "editar" ? actualizar : guardar}>
          <div className="campos-grid">
            {/* 1. CÉDULA */}
            <div className="campo">
              <label htmlFor="cedula-emp">Cédula</label>
              <input
                id="cedula-emp"
                ref={codigoRef}
                type="text"
                inputMode="numeric"
                value={codigo}
                onChange={manejarCodigo}
                onBlur={validarCodigoParaMover}
                onKeyDown={(e) => manejarTecla(e, validarCodigoParaMover, nombreRef)}
                placeholder="Ej: 1234567"
                maxLength={10}
                disabled={!formularioActivo}
                className={errores.codigo ? "campo-error" : ""}
              />
              {formularioActivo && errores.codigo && (
                <small className="error">⚠ {errores.codigo}</small>
              )}
              {formularioActivo && (
                <div className="contador">{codigo.length}/10</div>
              )}
            </div>

            {/* 2. NOMBRE */}
            <div className="campo">
              <label htmlFor="nombre-emp">Nombre</label>
              <input
                id="nombre-emp"
                ref={nombreRef}
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setErrores((prev) => ({ ...prev, nombre: "" }));
                }}
                onBlur={validarNombreParaMover}
                onMouseDown={manejarIntentoNombre}
                onKeyDown={(e) => manejarTecla(e, validarNombreParaMover, apellidoRef)}
                placeholder="Nombre del empleado"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.nombre ? "campo-error" : ""}
              />
              {formularioActivo && errores.nombre && (
                <small className="error">⚠ {errores.nombre}</small>
              )}
              {formularioActivo && (
                <div className="contador">{nombre.length}/100</div>
              )}
            </div>

            {/* 3. APELLIDO */}
            <div className="campo">
              <label htmlFor="apellido-emp">Apellido</label>
              <input
                id="apellido-emp"
                ref={apellidoRef}
                type="text"
                value={apellido}
                onChange={(e) => {
                  setApellido(e.target.value);
                  setErrores((prev) => ({ ...prev, apellido: "" }));
                }}
                onBlur={validarApellidoParaMover}
                onMouseDown={manejarIntentoApellido}
                onKeyDown={(e) => manejarTecla(e, validarApellidoParaMover, telefonoRef)}
                placeholder="Apellido del empleado"
                maxLength={100}
                disabled={!formularioActivo}
                className={errores.apellido ? "campo-error" : ""}
              />
              {formularioActivo && errores.apellido && (
                <small className="error">⚠ {errores.apellido}</small>
              )}
              {formularioActivo && (
                <div className="contador">{apellido.length}/100</div>
              )}
            </div>

            {/* 4. TELÉFONO */}
            <div className="campo">
              <label htmlFor="telefono-emp">Teléfono</label>
              <input
                id="telefono-emp"
                ref={telefonoRef}
                type="text"
                inputMode="tel"
                value={telefono}
                onChange={(e) => {
                  setTelefono(e.target.value);
                  setErrores((prev) => ({ ...prev, telefono: "" }));
                }}
                onBlur={validarTelefonoParaMover}
                onMouseDown={manejarIntentoTelefono}
                onKeyDown={(e) => manejarTecla(e, validarTelefonoParaMover, direccionRef)}
                placeholder="Ej: 0981123456"
                maxLength={20}
                disabled={!formularioActivo}
                className={errores.telefono ? "campo-error" : ""}
              />
              {formularioActivo && errores.telefono && (
                <small className="error">⚠ {errores.telefono}</small>
              )}
              {formularioActivo && (
                <div className="contador">{telefono.length}/20</div>
              )}
            </div>

            {/* 5. DIRECCIÓN */}
            <div className="campo">
              <label htmlFor="direccion-emp">Dirección</label>
              <input
                id="direccion-emp"
                ref={direccionRef}
                type="text"
                value={direccion}
                onChange={(e) => {
                  setDireccion(e.target.value);
                  setErrores((prev) => ({ ...prev, direccion: "" }));
                }}
                onBlur={validarDireccionParaMover}
                onMouseDown={manejarIntentoDireccion}
                onKeyDown={(e) => manejarTecla(e, validarDireccionParaMover, distritoRef)}
                placeholder="Dirección del empleado"
                maxLength={150}
                disabled={!formularioActivo}
                className={errores.direccion ? "campo-error" : ""}
              />
              {formularioActivo && errores.direccion && (
                <small className="error">⚠ {errores.direccion}</small>
              )}
              {formularioActivo && (
                <div className="contador">{direccion.length}/150</div>
              )}
            </div>

            {/* 6. DISTRITO */}
            <div className="campo">
              <label htmlFor="distrito-emp">Distrito</label>
              <select
                id="distrito-emp"
                ref={distritoRef}
                value={distrito}
                onChange={(e) => {
                  setDistrito(e.target.value);
                  setErrores((prev) => ({ ...prev, distrito: "" }));
                }}
                onBlur={validarDistritoParaMover}
                onMouseDown={manejarIntentoDistrito}
                onKeyDown={(e) => manejarTecla(e, validarDistritoParaMover, fechaNacimientoRef)}
                disabled={!formularioActivo}
                className={errores.distrito ? "campo-error" : ""}
              >
                <option value="">
                  {distritos.length === 0
                    ? "No hay distritos registrados"
                    : "Seleccione un distrito"}
                </option>
                {distritos.map((dist) => (
                  <option key={dist.codigo} value={dist.codigo}>
                    {dist.codigo} - {dist.nombre}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.distrito && (
                <small className="error">⚠ {errores.distrito}</small>
              )}
            </div>

            {/* 7. FECHA DE NACIMIENTO */}
            <div className="campo">
              <label htmlFor="fnac-emp">Fecha de Nacimiento</label>
              <input
                id="fnac-emp"
                ref={fechaNacimientoRef}
                type="date"
                max={maxNacimientoStr}
                value={fechaNacimiento}
                onChange={(e) => {
                  setFechaNacimiento(e.target.value);
                  setErrores((prev) => ({ ...prev, fechaNacimiento: "" }));
                }}
                onBlur={validarFechaNacimientoParaMover}
                onMouseDown={manejarIntentoFechaNacimiento}
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    validarFechaNacimientoParaMover,
                    fechaContratacionRef
                  )
                }
                disabled={!formularioActivo}
                className={errores.fechaNacimiento ? "campo-error" : ""}
              />
              {formularioActivo && errores.fechaNacimiento && (
                <small className="error">⚠ {errores.fechaNacimiento}</small>
              )}
            </div>

            {/* 8. FECHA DE CONTRATACIÓN */}
            <div className="campo">
              <label htmlFor="fcont-emp">Fecha de Contratación</label>
              <input
                id="fcont-emp"
                ref={fechaContratacionRef}
                type="date"
                max={hoyStr}
                value={fechaContratacion}
                onChange={(e) => {
                  setFechaContratacion(e.target.value);
                  setErrores((prev) => ({ ...prev, fechaContratacion: "" }));
                }}
                onBlur={validarFechaContratacionParaMover}
                onMouseDown={manejarIntentoFechaContratacion}
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    validarFechaContratacionParaMover,
                    empresaRef
                  )
                }
                disabled={!formularioActivo}
                className={errores.fechaContratacion ? "campo-error" : ""}
              />
              {formularioActivo && errores.fechaContratacion && (
                <small className="error">⚠ {errores.fechaContratacion}</small>
              )}
            </div>

            {/* 9. EMPRESA */}
            <div className="campo">
              <label htmlFor="empresa-emp">Empresa</label>
              <select
                id="empresa-emp"
                ref={empresaRef}
                value={empresa}
                onChange={(e) => {
                  setEmpresa(e.target.value);
                  setErrores((prev) => ({ ...prev, empresa: "" }));
                }}
                onBlur={validarEmpresaParaMover}
                onMouseDown={manejarIntentoEmpresa}
                onKeyDown={(e) => manejarTecla(e, validarEmpresaParaMover, rolRef)}
                disabled={!formularioActivo}
                className={errores.empresa ? "campo-error" : ""}
              >
                <option value="">
                  {empresas.length === 0
                    ? "No hay empresas registradas"
                    : "Seleccione una empresa"}
                </option>
                {empresas.map((emp) => (
                  <option key={emp.codigo} value={emp.codigo}>
                    {emp.codigo} - {emp.nombre}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.empresa && (
                <small className="error">⚠ {errores.empresa}</small>
              )}
            </div>

            {/* 10. ROL */}
            <div className="campo">
              <label htmlFor="rol-emp">Rol</label>
              <select
                id="rol-emp"
                ref={rolRef}
                value={rol}
                onChange={(e) => {
                  setRol(e.target.value);
                  setErrores((prev) => ({ ...prev, rol: "" }));
                }}
                onBlur={validarRolParaMover}
                onMouseDown={manejarIntentoRol}
                onKeyDown={(e) => manejarTecla(e, validarRolParaMover, areaRef)}
                disabled={!formularioActivo}
                className={errores.rol ? "campo-error" : ""}
              >
                <option value="">
                  {roles.length === 0 ? "No hay roles registrados" : "Seleccione un rol"}
                </option>
                {roles.map((r) => (
                  <option key={r.codigo} value={r.codigo}>
                    {r.codigo} - {r.nombre}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.rol && (
                <small className="error">⚠ {errores.rol}</small>
              )}
            </div>

            {/* 11. ÁREA */}
            <div className="campo">
              <label htmlFor="area-emp">Área</label>
              <select
                id="area-emp"
                ref={areaRef}
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  setErrores((prev) => ({ ...prev, area: "" }));
                }}
                onBlur={validarAreaParaMover}
                onMouseDown={manejarIntentoArea}
                onKeyDown={(e) => manejarTecla(e, validarAreaParaMover, esUsuarioRef)}
                disabled={!formularioActivo}
                className={errores.area ? "campo-error" : ""}
              >
                <option value="">
                  {areas.length === 0 ? "No hay áreas registradas" : "Seleccione un área"}
                </option>
                {areas.map((a) => (
                  <option key={a.codigo} value={a.codigo}>
                    {a.codigo} - {a.nombre}
                  </option>
                ))}
              </select>
              {formularioActivo && errores.area && (
                <small className="error">⚠ {errores.area}</small>
              )}
            </div>

            {/* 12. ¿ES USUARIO? */}
            <div className="campo">
              <label htmlFor="usuario-sistema-emp">¿Es Usuario?</label>
              <select
                id="usuario-sistema-emp"
                ref={esUsuarioRef}
                value={esUsuario}
                onChange={manejarEsUsuario}
                onMouseDown={manejarIntentoEsUsuario}
                onKeyDown={(e) =>
                  manejarTecla(
                    e,
                    () => true,
                    esUsuario === "Sí" ? usuarioRef : null
                  )
                }
                disabled={!formularioActivo}
              >
                <option value="No">No</option>
                <option value="Sí">Sí</option>
              </select>
            </div>

            {/* CAMPOS CONDICIONALES PARA USUARIO */}
            {esUsuario === "Sí" && (
              <>
                <div className="campo">
                  <label htmlFor="usuario-emp">Usuario</label>
                  <input
                    id="usuario-emp"
                    ref={usuarioRef}
                    type="text"
                    value={usuario}
                    onChange={(e) => {
                      setUsuario(e.target.value);
                      setErrores((prev) => ({ ...prev, usuario: "" }));
                    }}
                    onBlur={validarUsuarioParaMover}
                    onMouseDown={manejarIntentoUsuario}
                    onKeyDown={(e) => manejarTecla(e, validarUsuarioParaMover, contrasenaRef)}
                    placeholder="Usuario del sistema"
                    maxLength={50}
                    disabled={!formularioActivo}
                    className={errores.usuario ? "campo-error" : ""}
                  />
                  {formularioActivo && errores.usuario && (
                    <small className="error">⚠ {errores.usuario}</small>
                  )}
                  {formularioActivo && (
                    <div className="contador">{usuario.length}/50</div>
                  )}
                </div>

                <div className="campo">
                  <label htmlFor="contrasena-emp">Contraseña</label>
                  <input
                    id="contrasena-emp"
                    ref={contrasenaRef}
                    type="password"
                    value={contrasena}
                    onChange={(e) => {
                      setContrasena(e.target.value);
                      setErrores((prev) => ({ ...prev, contrasena: "" }));
                    }}
                    onBlur={validarContrasenaParaMover}
                    onMouseDown={manejarIntentoContrasena}
                    onKeyDown={(e) => manejarTecla(e, validarContrasenaParaMover, null)}
                    placeholder="Contraseña"
                    maxLength={100}
                    disabled={!formularioActivo}
                    className={errores.contrasena ? "campo-error" : ""}
                  />
                  {formularioActivo && errores.contrasena && (
                    <small className="error">⚠ {errores.contrasena}</small>
                  )}
                  {formularioActivo && (
                    <div className="contador">{contrasena.length}/100</div>
                  )}
                </div>
              </>
            )}
          </div>
        </form>
      </div>

      {/* OPERACIONES */}
      <div className="botones-operacion">
        <button type="button" onClick={nuevo} disabled={formularioActivo}>
          <span className="material-symbols-outlined">add_circle</span> Nuevo
        </button>
        <button
          type="button"
          onClick={modo === "editar" ? actualizar : guardar}
          disabled={!formularioActivo}
        >
          <span className="material-symbols-outlined">save</span> Guardar
        </button>
        <button
          type="button"
          onClick={editar}
          disabled={indiceActual === -1 || formularioActivo}
        >
          <span className="material-symbols-outlined">edit</span> Editar
        </button>
        <button type="button" onClick={deshacer} disabled={!formularioActivo}>
          <span className="material-symbols-outlined">undo</span> Deshacer
        </button>
        <button type="button" onClick={imprimir} disabled={formularioActivo}>
          <span className="material-symbols-outlined">print</span> Imprimir
        </button>
        <button type="button" className="btn-salir" onClick={salir}>
          <span className="material-symbols-outlined">logout</span> Salir
        </button>
      </div>

      {/* LISTADO DE EMPLEADOS */}
      <div className="empleado-listado">
        <div className="listado-header">
          <div>
            <h2>Empleados Registrados</h2>
            <p className="descripcion-listado">
              Seleccione un registro para consultar sus datos.
            </p>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        {empleados.length > 0 && (
          <div className="filtros-tabla">
            <div className="filtro-grupo">
              <label>Buscar Empleado</label>
              <input
                type="text"
                value={busquedaTexto}
                placeholder="Cédula, nombre o apellido"
                onChange={(e) => setBusquedaTexto(e.target.value)}
              />
            </div>

            <div className="filtro-grupo">
              <label>Empresa</label>
              <select value={filtroEmpresa} onChange={(e) => setFiltroEmpresa(e.target.value)}>
                <option value="TODOS">Todas las empresas</option>
                {empresas.map((emp) => (
                  <option key={emp.codigo} value={emp.codigo}>
                    {emp.codigo} - {emp.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Usuario</label>
              <select value={filtroUsuario} onChange={(e) => setFiltroUsuario(e.target.value)}>
                <option value="TODOS">Todos</option>
                <option value="Sí">Sí</option>
                <option value="No">No</option>
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Rol</label>
              <select value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)}>
                <option value="TODOS">Todos los roles</option>
                {roles.map((r) => (
                  <option key={r.codigo} value={r.codigo}>
                    {r.codigo} - {r.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Área</label>
              <select value={filtroArea} onChange={(e) => setFiltroArea(e.target.value)}>
                <option value="TODOS">Todas las áreas</option>
                {areas.map((a) => (
                  <option key={a.codigo} value={a.codigo}>
                    {a.codigo} - {a.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-grupo">
              <label>Distrito</label>
              <select value={filtroDistrito} onChange={(e) => setFiltroDistrito(e.target.value)}>
                <option value="TODOS">Todos los distritos</option>
                {distritos.map((d) => (
                  <option key={d.codigo} value={d.codigo}>
                    {d.codigo} - {d.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="filtro-acciones">
              <button type="button" onClick={limpiarFiltros}>
                Limpiar Filtros
              </button>
            </div>
          </div>
        )}

        {/* TABLA DE REGISTROS */}
        {empleados.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay empleados registrados.</p>
            <small>Presione "Nuevo" para registrar el primer empleado.</small>
          </div>
        ) : empleadosFiltrados.length === 0 ? (
          <div className="lista-vacia">
            <p>No hay resultados para los filtros aplicados.</p>
          </div>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cédula</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Teléfono</th>
                  <th>Dirección</th>
                  <th>Distrito</th>
                  <th>Nacimiento</th>
                  <th>Contratación</th>
                  <th>Empresa</th>
                  <th>Rol</th>
                  <th>Área</th>
                  <th>Usuario</th>
                </tr>
              </thead>
              <tbody>
                {empleadosFiltrados.map(({ emp, indiceOriginal }, index) => (
                  <tr
                    key={emp.codigo || index}
                    onClick={() => cargarEmpleado(indiceOriginal)}
                    className={indiceActual === indiceOriginal ? "fila-seleccionada" : ""}
                  >
                    <td>{index + 1}</td>
                    <td>{emp.codigo}</td>
                    <td>{emp.nombre}</td>
                    <td>{emp.apellido}</td>
                    <td>{emp.telefono}</td>
                    <td>{emp.direccion}</td>
                    <td>{obtenerNombreDistrito(emp.distrito)}</td>
                    <td>{emp.fechaNacimiento ? emp.fechaNacimiento.split("T")[0] : emp.fecha_nacimiento ? emp.fecha_nacimiento.split("T")[0] : "-"}</td>
                    <td>{emp.fechaContratacion ? emp.fechaContratacion.split("T")[0] : emp.fecha_contratacion ? emp.fecha_contratacion.split("T")[0] : "-"}</td>
                    <td>{obtenerNombreEmpresa(emp.empresa || emp.id_empresa)}</td>
                    <td>{obtenerNombreRol(emp.rol)}</td>
                    <td>{obtenerNombreArea(emp.area || emp.id_area)}</td>
                    <td>{emp.esUsuario || emp.es_usuario || emp.esAdministrador || emp.es_administrador || "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* NAVEGACIÓN */}
        <div className="botones-navegacion">
          <button type="button" onClick={primero} disabled={empleadosFiltrados.length === 0 || posicionActualFiltrada === 0}>
            <span className="material-symbols-outlined">first_page</span> Primero
          </button>
          <button type="button" onClick={anterior} disabled={posicionActualFiltrada <= 0}>
            <span className="material-symbols-outlined">navigate_before</span> Anterior
          </button>
          <button
            type="button"
            onClick={siguiente}
            disabled={posicionActualFiltrada === -1 || posicionActualFiltrada >= empleadosFiltrados.length - 1}
          >
            Siguiente <span className="material-symbols-outlined">navigate_next</span>
          </button>
          <button
            type="button"
            onClick={ultimo}
            disabled={empleadosFiltrados.length === 0 || posicionActualFiltrada === empleadosFiltrados.length - 1}
          >
            Último <span className="material-symbols-outlined">last_page</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Empleado;