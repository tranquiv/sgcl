import { useState, useEffect, useCallback } from "react";

import Login from "./components/login/Login";
import Cliente from "./components/cliente/Cliente";

import Familia from "./components/productos/Familia";
import Categoria from "./components/productos/Categoria";
import Producto from "./components/productos/Producto";

import Inventario from "./components/inventario/Inventario";
import MovimientoInventario from "./components/inventario/MovimientoInventario";

import ReposicionStock from "./components/reposicion/ReposicionStock";
import VentaCaja from "./components/ventacaja/VentaCaja";
import Usuario from "./components/usuario/Usuario";

import Dashboard from "./components/DashboardSGCL.js";

import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const normalizarRol = (rol) => {
  const r = String(rol || "").trim().toLowerCase();
  if (r === "admin" || r === "dueno") return "admin";
  return "cajero";
};

/**
 * Componente raíz del Sistema de Gestión Ciclo Librería (SGCL).
 * Administra la autenticación, la navegación entre el Dashboard principal y los
 * módulos operativos, sincronizando los datos provenientes de la API en MySQL.
 */
function App() {
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [vista, setVista] = useState("menu");
  const [subvista, setSubvista] = useState(null);

  const [usuarios, setUsuarios] = useState([]);
  const [clientes, setClientes] = useState([]);

  const [familias, setFamilias] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);

  const [movimientosInventario, setMovimientosInventario] = useState([]);
  const [ventas, setVentas] = useState([]);

  const esAdmin = normalizarRol(usuarioActual?.rol) === "admin";

  // =========================================================
  // FUNCIONES REUTILIZABLES DE RECARGA DESDE MYSQL
  // =========================================================
  const recargarProductos = useCallback(async () => {
    try {
      const respuestaProductos = await fetch(`${API_URL}/api/productos`);
      const datosProductos = await respuestaProductos.json();

      if (!respuestaProductos.ok) {
        throw new Error(
          datosProductos.mensaje || "Error al cargar los productos."
        );
      }

      setProductos(Array.isArray(datosProductos) ? datosProductos : []);
    } catch (error) {
      console.error("Error al recargar productos:", error);
    }
  }, []);

  const recargarVentas = useCallback(async () => {
    try {
      const respuestaVentas = await fetch(`${API_URL}/api/ventas`);
      if (!respuestaVentas.ok) return;
      const datosVentas = await respuestaVentas.json();
      setVentas(Array.isArray(datosVentas) ? datosVentas : []);
    } catch (error) {
      console.error("Error al cargar ventas:", error);
    }
  }, []);

  // =========================================================
  // CARGAR DATOS DESDE MYSQL TRAS INICIAR SESIÓN
  // =========================================================
  useEffect(() => {
    if (!usuarioActual) return;

    const cargarDatos = async () => {
      try {
        // USUARIOS
        const respuestaUsuarios = await fetch(`${API_URL}/api/usuarios`);
        if (respuestaUsuarios.ok) {
          const datosUsuarios = await respuestaUsuarios.json();
          setUsuarios(Array.isArray(datosUsuarios) ? datosUsuarios : []);
        }

        // CLIENTES
        const respuestaClientes = await fetch(`${API_URL}/api/clientes`);
        const datosClientes = await respuestaClientes.json();
        if (!respuestaClientes.ok) {
          throw new Error(
            datosClientes.mensaje || "Error al cargar los clientes."
          );
        }
        setClientes(datosClientes);

        // FAMILIAS
        const respuestaFamilias = await fetch(`${API_URL}/api/familias`);
        const datosFamilias = await respuestaFamilias.json();
        if (!respuestaFamilias.ok) {
          throw new Error(
            datosFamilias.mensaje || "Error al cargar las familias."
          );
        }
        setFamilias(datosFamilias);

        // CATEGORÍAS
        const respuestaCategorias = await fetch(`${API_URL}/api/categorias`);
        const datosCategorias = await respuestaCategorias.json();
        if (!respuestaCategorias.ok) {
          throw new Error(
            datosCategorias.mensaje || "Error al cargar las categorías."
          );
        }
        setCategorias(datosCategorias);

        // PRODUCTOS
        await recargarProductos();

        // MOVIMIENTOS DE INVENTARIO
        const respuestaMovimientosInventario = await fetch(
          `${API_URL}/api/movimientos-inventario`
        );
        const datosMovimientosInventario =
          await respuestaMovimientosInventario.json();
        if (!respuestaMovimientosInventario.ok) {
          throw new Error(
            datosMovimientosInventario.mensaje ||
              "Error al cargar los movimientos de inventario."
          );
        }
        setMovimientosInventario(datosMovimientosInventario);

        // VENTAS
        await recargarVentas();

        console.log("Datos cargados correctamente desde MySQL.");
      } catch (error) {
        console.error("Error al cargar datos desde MySQL:", error);
        alert(
          "No se pudieron cargar todos los datos desde MySQL. Verifique que el backend esté ejecutándose."
        );
      }
    };

    cargarDatos();
  }, [usuarioActual, recargarProductos, recargarVentas]);

  // =========================================================
  // NAVEGACIÓN Y SESIÓN
  // =========================================================
  const seleccionarModulo = (modulo) => {
    if (modulo === "menu") {
      setVista("menu");
      setSubvista(null);
      return;
    }

    const modulosSoloAdmin = ["usuarios", "ajustes", "reposicion", "compras"];
    if (modulosSoloAdmin.includes(modulo) && !esAdmin) {
      setVista("menu");
      setSubvista(null);
      return;
    }

    if (modulo === "productos") {
      recargarProductos();
      setVista("productos");
      setSubvista("producto");
      return;
    }

    if (modulo === "inventario") {
      recargarProductos();
      setVista("inventario");
      setSubvista("inventario");
      return;
    }

    if (
      modulo === "pedidosVentas" ||
      modulo === "ventas" ||
      modulo === "ventasCaja"
    ) {
      Promise.all([recargarVentas(), recargarProductos()]);
      setVista("ventasCaja");
      setSubvista("ventaCaja");
      return;
    }

    if (modulo === "reposicion" || modulo === "compras") {
      recargarProductos();
      setVista("reposicion");
      setSubvista(null);
      return;
    }

    setVista(modulo);
    setSubvista(null);
  };

  const volverMenuPrincipal = () => {
    setVista("menu");
    setSubvista(null);
  };

  const volverModulo = () => {
    setSubvista(null);
  };

  const cerrarSesion = () => {
    setUsuarioActual(null);
    setVista("menu");
    setSubvista(null);
  };

  // =========================================================
  // CONTENIDO DEL PANEL DERECHO SEGÚN MÓDULO / SUBMÓDULO
  // =========================================================
  const renderContenidoModulo = () => {
    // CLIENTES
    if (vista === "clientes" || vista === "clientesProveedores") {
      return (
        <Cliente
          clientes={clientes}
          setClientes={setClientes}
          onVolver={volverMenuPrincipal}
        />
      );
    }

    // PRODUCTOS DIRECTO
    if (vista === "productos") {
      return (
        <Producto
          productos={productos}
          setProductos={setProductos}
          categorias={categorias}
          familias={familias}
          onVolver={volverMenuPrincipal}
        />
      );
    }

    // INVENTARIO
    if (vista === "inventario") {
      if (!subvista) {
        return (
          <div className="submodulo-container">
            <h2>Inventario</h2>
            <p>Seleccione la gestión que desea realizar.</p>
            <div className="submodulo-grid">
              <button type="button" onClick={() => setSubvista("inventario")}>
                <span className="material-symbols-outlined">inventory</span>
                <strong>Inventario</strong>
                <small>Control de existencias</small>
              </button>
              <button
                type="button"
                onClick={() => setSubvista("movimientoInventario")}
              >
                <span className="material-symbols-outlined">swap_horiz</span>
                <strong>Movimientos de Inventario</strong>
                <small>Entradas, salidas y ajustes</small>
              </button>
            </div>
          </div>
        );
      }

      if (subvista === "inventario") {
        return (
          <Inventario
            productos={productos}
            categorias={categorias}
            recargarProductos={recargarProductos}
            onVolver={volverMenuPrincipal}
          />
        );
      }

      if (subvista === "movimientoInventario") {
        return (
          <MovimientoInventario
            movimientos={movimientosInventario}
            setMovimientos={setMovimientosInventario}
            productos={productos}
            usuarios={usuarios}
            usuarioActual={usuarioActual}
            onVolver={volverModulo}
          />
        );
      }
    }

    // REPOSICIÓN DE STOCK Y PRECIOS (SOLO ADMIN)
    if (vista === "reposicion" || vista === "compras") {
      if (!esAdmin) return null;
      return (
        <ReposicionStock
          productos={productos}
          setProductos={setProductos}
          usuarioActual={usuarioActual}
          recargarProductos={recargarProductos}
          onVolver={volverMenuPrincipal}
        />
      );
    }

    // VENTAS Y CAJA
    if (
      vista === "ventasCaja" ||
      vista === "ventas" ||
      vista === "pedidosVentas"
    ) {
      return (
        <VentaCaja
          clientes={clientes}
          setClientes={setClientes}
          usuarios={usuarios}
          usuarioActual={usuarioActual}
          productos={productos}
          setProductos={setProductos}
          recargarProductos={recargarProductos}
          recargarVentas={recargarVentas}
          onVolver={volverMenuPrincipal}
        />
      );
    }

    // USUARIOS Y ROLES (SOLO ADMIN)
    if (vista === "usuarios") {
      if (!esAdmin) return null;
      return (
        <Usuario
          usuarios={usuarios}
          setUsuarios={setUsuarios}
          onVolver={volverMenuPrincipal}
        />
      );
    }

    // AJUSTES: CATEGORÍAS Y FAMILIAS (SOLO ADMIN)
    if (vista === "ajustes") {
      if (!esAdmin) return null;

      if (!subvista) {
        return (
          <div className="submodulo-container">
            <h2>Ajustes</h2>
            <p>Seleccione el catálogo que desea gestionar.</p>
            <div className="submodulo-grid">
              <button type="button" onClick={() => setSubvista("categoria")}>
                <span className="material-symbols-outlined">category</span>
                <strong>Categorías</strong>
                <small>Clasificación de productos</small>
              </button>
              <button type="button" onClick={() => setSubvista("familia")}>
                <span className="material-symbols-outlined">
                  collections_bookmark
                </span>
                <strong>Familias</strong>
                <small>Agrupación general de productos</small>
              </button>
            </div>
          </div>
        );
      }

      if (subvista === "categoria") {
        return (
          <Categoria
            categorias={categorias}
            setCategorias={setCategorias}
            familias={familias}
            onVolver={volverModulo}
          />
        );
      }

      if (subvista === "familia") {
        return (
          <Familia
            familias={familias}
            setFamilias={setFamilias}
            onVolver={volverModulo}
          />
        );
      }
    }

    return null;
  };

  if (!usuarioActual) {
    return (
      <div className="App">
        <Login
          onLoginExitoso={(usr) => {
            setUsuarioActual({
              ...usr,
              rol: normalizarRol(usr?.rol),
            });
            setVista("menu");
            setSubvista(null);
          }}
        />
      </div>
    );
  }

  // =========================================================
  // MARCO GENERAL CON DASHBOARD FIJO Y PANEL DERECHO ACTIVO
  // =========================================================
  return (
    <div className="App">
      <Dashboard
        onSeleccionarModulo={seleccionarModulo}
        vistaActiva={vista}
        clientes={clientes}
        productos={productos}
        ventas={ventas}
        usuarios={usuarios}
        usuarioActual={usuarioActual}
        onCerrarSesion={cerrarSesion}
      >
        {vista !== "menu" && (
          <div className="sgcl-modulo-workspace">{renderContenidoModulo()}</div>
        )}
      </Dashboard>
    </div>
  );
}

export default App;