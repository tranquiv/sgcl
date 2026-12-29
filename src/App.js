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
import CuentasPorCobrar from "./components/cuentas/CuentasPorCobrar";
import Usuario from "./components/usuario/Usuario";

import Dashboard from "./components/DashboardSGCL.js";

import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const normalizarRol = (rol) => {
  const r = String(rol || "").trim().toLowerCase();
  if (r === "admin" || r === "dueno") return "admin";
  return "cajero";
};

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
  const [cuentasCobrar, setCuentasCobrar] = useState([]);

  const esAdmin = normalizarRol(usuarioActual?.rol) === "admin";

  // =========================================================
  // FUNCIONES REUTILIZABLES DE RECARGA DESDE MYSQL
  // =========================================================
  const recargarUsuarios = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/usuarios`);
      if (!res.ok) return;
      const data = await res.json();
      setUsuarios(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al recargar usuarios:", error);
    }
  }, []);

  const recargarFamilias = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/familias`);
      if (!res.ok) return;
      const data = await res.json();
      setFamilias(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al recargar familias:", error);
    }
  }, []);

  const recargarCategorias = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/categorias`);
      if (!res.ok) return;
      const data = await res.json();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al recargar categorías:", error);
    }
  }, []);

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

  const recargarMovimientos = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/movimientos-inventario`);
      if (!res.ok) return;
      const data = await res.json();
      setMovimientosInventario(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al recargar movimientos:", error);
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

  const recargarCuentasCobrar = useCallback(async () => {
    try {
      const respuestaCuentas = await fetch(`${API_URL}/api/cuentas-cobrar`);
      if (!respuestaCuentas.ok) return;
      const datosCuentas = await respuestaCuentas.json();
      setCuentasCobrar(Array.isArray(datosCuentas) ? datosCuentas : []);
    } catch (error) {
      console.error("Error al cargar cuentas por cobrar:", error);
    }
  }, []);

  // =========================================================
  // CARGAR DATOS DESDE MYSQL TRAS INICIAR SESIÓN
  // =========================================================
  useEffect(() => {
    if (!usuarioActual) return;

    let cancelado = false;

    const cargarDatos = async () => {
      const fetchJson = async (url, etiqueta) => {
        const res = await fetch(url);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.mensaje || `Error al cargar ${etiqueta}.`);
        }
        return data;
      };

      const resultados = await Promise.allSettled([
        fetchJson(`${API_URL}/api/usuarios`, "usuarios"),
        fetchJson(`${API_URL}/api/clientes`, "clientes"),
        fetchJson(`${API_URL}/api/familias`, "familias"),
        fetchJson(`${API_URL}/api/categorias`, "categorías"),
        fetchJson(`${API_URL}/api/movimientos-inventario`, "movimientos"),
      ]);

      if (cancelado) return;

      const [resUsr, resCli, resFam, resCat, resMov] = resultados;
      if (resUsr.status === "fulfilled") {
        setUsuarios(Array.isArray(resUsr.value) ? resUsr.value : []);
      }
      if (resCli.status === "fulfilled") {
        setClientes(Array.isArray(resCli.value) ? resCli.value : []);
      }
      if (resFam.status === "fulfilled") {
        setFamilias(Array.isArray(resFam.value) ? resFam.value : []);
      }
      if (resCat.status === "fulfilled") {
        setCategorias(Array.isArray(resCat.value) ? resCat.value : []);
      }
      if (resMov.status === "fulfilled") {
        setMovimientosInventario(
          Array.isArray(resMov.value) ? resMov.value : []
        );
      }

      await Promise.all([
        recargarProductos(),
        recargarVentas(),
        recargarCuentasCobrar(),
      ]);

      const fallos = resultados.filter((r) => r.status === "rejected");
      if (fallos.length > 0) {
        console.warn("Carga parcial desde MySQL:", fallos);
      }
    };

    cargarDatos();
    return () => {
      cancelado = true;
    };
  }, [usuarioActual, recargarProductos, recargarVentas, recargarCuentasCobrar]);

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

    if (modulo === "clientes" || modulo === "clientesProveedores") {
      recargarCuentasCobrar();
      setVista("clientes");
      setSubvista(null);
      return;
    }

    if (modulo === "productos") {
      Promise.all([recargarProductos(), recargarCategorias(), recargarFamilias()]);
      setVista("productos");
      setSubvista("producto");
      return;
    }

    if (modulo === "inventario") {
      Promise.all([recargarProductos(), recargarMovimientos()]);
      setVista("inventario");
      setSubvista("inventario");
      return;
    }

    if (
      modulo === "pedidosVentas" ||
      modulo === "ventas" ||
      modulo === "ventasCaja"
    ) {
      Promise.all([
        recargarVentas(),
        recargarProductos(),
        recargarCuentasCobrar(),
      ]);
      setVista("ventasCaja");
      setSubvista("ventaCaja");
      return;
    }

    if (
      modulo === "cuentasCobrar" ||
      modulo === "cuentas" ||
      modulo === "deudas" ||
      modulo === "cobranzas"
    ) {
      Promise.all([recargarVentas(), recargarCuentasCobrar()]);
      setVista("cuentasCobrar");
      setSubvista(null);
      return;
    }

    if (modulo === "reposicion" || modulo === "compras") {
      recargarProductos();
      setVista("reposicion");
      setSubvista(null);
      return;
    }

    if (modulo === "usuarios") {
      recargarUsuarios();
    }

    if (modulo === "ajustes") {
      Promise.all([recargarFamilias(), recargarCategorias()]);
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
    setUsuarios([]);
    setClientes([]);
    setFamilias([]);
    setCategorias([]);
    setProductos([]);
    setMovimientosInventario([]);
    setVentas([]);
    setCuentasCobrar([]);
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
          cuentasCobrar={cuentasCobrar}
          onVerCuentasCliente={() => {
            recargarCuentasCobrar();
            setVista("cuentasCobrar");
            setSubvista(null);
          }}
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
          recargarProductos={recargarProductos}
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
                onClick={() => {
                  recargarMovimientos();
                  setSubvista("movimientoInventario");
                }}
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
            onVerMovimientos={() => {
              recargarMovimientos();
              setSubvista("movimientoInventario");
            }}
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
            recargarProductos={recargarProductos}
            onVolver={() => setSubvista("inventario")}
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
          recargarVentas={async () => {
            await Promise.all([recargarVentas(), recargarCuentasCobrar()]);
          }}
          onVolver={volverMenuPrincipal}
        />
      );
    }

    // CUENTAS POR COBRAR (ADMIN Y CAJERO)
    if (
      vista === "cuentasCobrar" ||
      vista === "cuentas" ||
      vista === "deudas" ||
      vista === "cobranzas"
    ) {
      return (
        <CuentasPorCobrar
          usuarioActual={usuarioActual}
          recargarVentas={async () => {
            await Promise.all([
              recargarVentas(),
              recargarProductos(),
              recargarCuentasCobrar(),
            ]);
          }}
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
          recargarUsuarios={recargarUsuarios}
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
            recargarCategorias={recargarCategorias}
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
            recargarFamilias={recargarFamilias}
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