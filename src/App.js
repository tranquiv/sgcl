import { useState, useEffect, useCallback } from "react";

import Region from "./components/geolocalizacion/Region";
import Departamento from "./components/geolocalizacion/Departamento";
import Distrito from "./components/geolocalizacion/Distrito";

import Empresa from "./components/empresa/Empresa";
import Area from "./components/empresa/Area";

import Rol from "./components/roles/Rol";
import Empleado from "./components/roles/Empleado";

import Cliente from "./components/cliente/Cliente";
import Proveedor from "./components/proveedor/Proveedor";

import Familia from "./components/productos/Familia";
import Categoria from "./components/productos/Categoria";
import Producto from "./components/productos/Producto";

import Inventario from "./components/inventario/Inventario";
import MovimientoInventario from "./components/inventario/MovimientoInventario";

import PedidoProveedor from "./components/compras/PedidoProveedor.js";
import Compra from "./components/compras/Compra";

import PedidoCliente from "./components/ventacaja/PedidoCliente";
import VentaCaja from "./components/ventacaja/VentaCaja";
import GestionInformativa from "./components/informativa/GestionInformativa";

import Dashboard from "./components/DashboardSGCL.js";
import MenuPrincipal from "./components/MenuPrincipal";

import "./App.css";
import "./components/MenuPrincipal.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

/**
 * Componente raíz del Sistema de Gestión Ciclo Librería (SGCL).
 * Administra la navegación entre el Dashboard principal y los módulos operativos
 * e informativos, sincronizando los datos provenientes de la API en MySQL.
 */
function App() {
  const [vista, setVista] = useState("menu");
  const [subvista, setSubvista] = useState(null);

  const [regiones, setRegiones] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [distritos, setDistritos] = useState([]);

  const [empresas, setEmpresas] = useState([]);
  const [areas, setAreas] = useState([]);

  const [roles, setRoles] = useState([]);
  const [empleados, setEmpleados] = useState([]);

  const [clientes, setClientes] = useState([]);
  const [proveedores, setProveedores] = useState([]);

  const [familias, setFamilias] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);

  const [movimientosInventario, setMovimientosInventario] = useState([]);
  const [pedidosProveedor, setPedidosProveedor] = useState([]);
  const [compras, setCompras] = useState([]);
  const [pedidosCliente, setPedidosCliente] = useState([]);
  const [ventas, setVentas] = useState([]);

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

  const recargarPedidosCliente = useCallback(async () => {
    try {
      const respuestaPedidosCliente = await fetch(
        `${API_URL}/api/pedidos-cliente`
      );
      if (!respuestaPedidosCliente.ok) return;
      const datosPedidosCliente = await respuestaPedidosCliente.json();
      setPedidosCliente(
        Array.isArray(datosPedidosCliente) ? datosPedidosCliente : []
      );
    } catch (error) {
      console.error("Error al recargar pedidos de clientes:", error);
    }
  }, []);

  // =========================================================
  // CARGAR DATOS DESDE MYSQL
  // =========================================================
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // REGIONES
        const respuestaRegiones = await fetch(`${API_URL}/api/regiones`);
        const datosRegiones = await respuestaRegiones.json();
        if (!respuestaRegiones.ok) {
          throw new Error(
            datosRegiones.mensaje || "Error al cargar las regiones."
          );
        }
        setRegiones(
          datosRegiones.map((region) => ({
            codigo: region.codigo ?? region.id_region,
            nombre: region.nombre ?? region.nombre_region,
            estado: "Sí",
          }))
        );

        // DEPARTAMENTOS
        const respuestaDepartamentos = await fetch(
          `${API_URL}/api/departamentos`
        );
        const datosDepartamentos = await respuestaDepartamentos.json();
        if (!respuestaDepartamentos.ok) {
          throw new Error(
            datosDepartamentos.mensaje || "Error al cargar los departamentos."
          );
        }
        setDepartamentos(
          datosDepartamentos.map((departamento) => ({
            codigo: departamento.codigo ?? departamento.id_departamento,
            nombre: departamento.nombre ?? departamento.nombre_departamento,
            region: departamento.region ?? departamento.id_region,
            estado: "Sí",
          }))
        );

        // DISTRITOS
        const respuestaDistritos = await fetch(`${API_URL}/api/distritos`);
        const datosDistritos = await respuestaDistritos.json();
        if (!respuestaDistritos.ok) {
          throw new Error(
            datosDistritos.mensaje || "Error al cargar los distritos."
          );
        }
        setDistritos(
          datosDistritos.map((distrito) => ({
            codigo: distrito.codigo ?? distrito.id_distrito,
            nombre: distrito.nombre ?? distrito.nombre_distrito,
            departamento: distrito.departamento ?? distrito.id_departamento,
            estado: "Sí",
          }))
        );

        // EMPRESAS
        const respuestaEmpresas = await fetch(`${API_URL}/api/empresas`);
        const datosEmpresas = await respuestaEmpresas.json();
        if (!respuestaEmpresas.ok) {
          throw new Error(
            datosEmpresas.mensaje || "Error al cargar las empresas."
          );
        }
        setEmpresas(datosEmpresas);

        // ÁREAS
        const respuestaAreas = await fetch(`${API_URL}/api/areas`);
        const datosAreas = await respuestaAreas.json();
        if (!respuestaAreas.ok) {
          throw new Error(datosAreas.mensaje || "Error al cargar las áreas.");
        }
        setAreas(datosAreas);

        // ROLES
        const respuestaRoles = await fetch(`${API_URL}/api/roles`);
        const datosRoles = await respuestaRoles.json();
        if (!respuestaRoles.ok) {
          throw new Error(datosRoles.mensaje || "Error al cargar los roles.");
        }
        setRoles(datosRoles);

        // EMPLEADOS
        const respuestaEmpleados = await fetch(`${API_URL}/api/empleados`);
        const datosEmpleados = await respuestaEmpleados.json();
        if (!respuestaEmpleados.ok) {
          throw new Error(
            datosEmpleados.mensaje || "Error al cargar los empleados."
          );
        }
        setEmpleados(datosEmpleados);

        // CLIENTES
        const respuestaClientes = await fetch(`${API_URL}/api/clientes`);
        const datosClientes = await respuestaClientes.json();
        if (!respuestaClientes.ok) {
          throw new Error(
            datosClientes.mensaje || "Error al cargar los clientes."
          );
        }
        setClientes(datosClientes);

        // PROVEEDORES
        const respuestaProveedores = await fetch(`${API_URL}/api/proveedores`);
        const datosProveedores = await respuestaProveedores.json();
        if (!respuestaProveedores.ok) {
          throw new Error(
            datosProveedores.mensaje || "Error al cargar los proveedores."
          );
        }
        setProveedores(datosProveedores);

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

        // PEDIDOS A PROVEEDORES
        const respuestaPedidosProveedor = await fetch(
          `${API_URL}/api/pedidos-proveedor`
        );
        const datosPedidosProveedor = await respuestaPedidosProveedor.json();
        if (!respuestaPedidosProveedor.ok) {
          throw new Error(
            datosPedidosProveedor.mensaje ||
              "Error al cargar los pedidos a proveedores."
          );
        }
        setPedidosProveedor(datosPedidosProveedor);

        // COMPRAS
        const respuestaCompras = await fetch(`${API_URL}/api/compras`);
        const datosCompras = await respuestaCompras.json();
        if (!respuestaCompras.ok) {
          throw new Error(
            datosCompras.mensaje || "Error al cargar las compras."
          );
        }
        setCompras(datosCompras);

        // PEDIDOS DE CLIENTES Y VENTAS
        await Promise.all([recargarPedidosCliente(), recargarVentas()]);

        console.log("Datos cargados correctamente desde MySQL.");
      } catch (error) {
        console.error("Error al cargar datos desde MySQL:", error);
        alert(
          "No se pudieron cargar todos los datos desde MySQL. Verifique que el backend esté ejecutándose."
        );
      }
    };
    cargarDatos();
  }, [recargarProductos, recargarPedidosCliente, recargarVentas]);

  // =========================================================
  // NAVEGACIÓN
  // =========================================================
  const seleccionarModulo = (modulo) => {
    if (modulo === "menu") {
      setVista("menu");
      setSubvista(null);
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
      modulo === "ventasCaja" ||
      modulo === "pedidosCliente"
    ) {
      Promise.all([
        recargarPedidosCliente(),
        recargarVentas(),
        recargarProductos(),
      ]);
      setVista("pedidosVentas");
      setSubvista(
        modulo === "pedidosCliente"
          ? "pedidoCliente"
          : modulo === "ventas" || modulo === "ventasCaja"
          ? "ventaCaja"
          : null
      );
      return;
    }
    if (modulo === "gestionInformativa") {
      Promise.all([recargarVentas(), recargarPedidosCliente(), recargarProductos()]);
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

  const BarraNavegacion = ({ modulo, formulario }) => {
    return (
      <div className="barra-navegacion">
        <button type="button" onClick={volverMenuPrincipal}>
          <span
            className="material-symbols-outlined"
            style={{ fontSize: "18px" }}
          >
            dashboard
          </span>{" "}
          Dashboard
        </button>
        <span className="separador">›</span>
        {formulario ? (
          <>
            <button type="button" onClick={volverModulo}>
              {modulo}
            </button>
            <span className="separador">›</span>
            <strong>{formulario}</strong>
          </>
        ) : (
          <strong>{modulo}</strong>
        )}
      </div>
    );
  };

  // =========================================================
  // CONTENIDO DEL PANEL DERECHO SEGÚN MÓDULO / SUBMÓDULO
  // =========================================================
  const renderContenidoModulo = () => {
    if (vista === "menuClasico") {
      return (
        <>
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Potrero Guazú - Caazapá</p>
          </header>
          <MenuPrincipal onSeleccionar={seleccionarModulo} />
        </>
      );
    }

    // GESTIÓN INFORMATIVA
    if (vista === "gestionInformativa") {
      return (
        <>
          <BarraNavegacion modulo="Gestión Informativa" />
          <GestionInformativa
            ventas={ventas}
            productos={productos}
            clientes={clientes}
            compras={compras}
            pedidosCliente={pedidosCliente}
            empleados={empleados}
            empresas={empresas}
            onVolver={volverMenuPrincipal}
          />
        </>
      );
    }

    // LOCALIZACIÓN
    if (vista === "localizacion") {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Localización" />
            <div className="submodulo-container">
              <h2>Localización</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button onClick={() => setSubvista("region")}>
                  <span className="material-symbols-outlined">public</span>
                  <strong>Regiones</strong>
                  <small>Gestión de regiones</small>
                </button>
                <button onClick={() => setSubvista("departamento")}>
                  <span className="material-symbols-outlined">map</span>
                  <strong>Departamentos</strong>
                  <small>Gestión de departamentos</small>
                </button>
                <button onClick={() => setSubvista("distrito")}>
                  <span className="material-symbols-outlined">pin_drop</span>
                  <strong>Distritos</strong>
                  <small>Gestión de distritos</small>
                </button>
              </div>
            </div>
          </>
        );
      }
      if (subvista === "region") {
        return (
          <>
            <BarraNavegacion modulo="Localización" formulario="Regiones" />
            <Region
              regiones={regiones}
              setRegiones={setRegiones}
              onVolver={volverModulo}
            />
          </>
        );
      }
      if (subvista === "departamento") {
        return (
          <>
            <BarraNavegacion modulo="Localización" formulario="Departamentos" />
            <Departamento
              departamentos={departamentos}
              setDepartamentos={setDepartamentos}
              regiones={regiones}
              onVolver={volverModulo}
            />
          </>
        );
      }
      if (subvista === "distrito") {
        return (
          <>
            <BarraNavegacion modulo="Localización" formulario="Distritos" />
            <Distrito
              distritos={distritos}
              setDistritos={setDistritos}
              departamentos={departamentos}
              onVolver={volverModulo}
            />
          </>
        );
      }
    }

    // EMPRESA
    if (vista === "empresa") {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Empresa" />
            <div className="submodulo-container">
              <h2>Empresa</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button onClick={() => setSubvista("empresa")}>
                  <span className="material-symbols-outlined">apartment</span>
                  <strong>Datos de la Empresa</strong>
                  <small>Gestión de datos de la empresa</small>
                </button>
                <button onClick={() => setSubvista("area")}>
                  <span className="material-symbols-outlined">lan</span>
                  <strong>Áreas</strong>
                  <small>Gestión de áreas de la empresa</small>
                </button>
              </div>
            </div>
          </>
        );
      }
      if (subvista === "empresa") {
        return (
          <>
            <BarraNavegacion modulo="Empresa" formulario="Datos de la Empresa" />
            <Empresa
              empresas={empresas}
              setEmpresas={setEmpresas}
              distritos={distritos}
              onVolver={volverModulo}
            />
          </>
        );
      }
      if (subvista === "area") {
        return (
          <>
            <BarraNavegacion modulo="Empresa" formulario="Áreas" />
            <Area
              areas={areas}
              setAreas={setAreas}
              empresas={empresas}
              onVolver={volverModulo}
            />
          </>
        );
      }
    }

    // ROLES
    if (vista === "roles") {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Roles y Empleados" />
            <div className="submodulo-container">
              <h2>Roles y Empleados</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button onClick={() => setSubvista("rol")}>
                  <span className="material-symbols-outlined">
                    admin_panel_settings
                  </span>
                  <strong>Roles del Sistema</strong>
                  <small>Gestión de roles</small>
                </button>
                <button onClick={() => setSubvista("empleado")}>
                  <span className="material-symbols-outlined">badge</span>
                  <strong>Empleados</strong>
                  <small>Gestión de empleados</small>
                </button>
              </div>
            </div>
          </>
        );
      }
      if (subvista === "rol") {
        return (
          <>
            <BarraNavegacion modulo="Roles y Empleados" formulario="Roles" />
            <Rol roles={roles} setRoles={setRoles} onVolver={volverModulo} />
          </>
        );
      }
      if (subvista === "empleado") {
        return (
          <>
            <BarraNavegacion modulo="Roles y Empleados" formulario="Empleados" />
            <Empleado
              empleados={empleados}
              setEmpleados={setEmpleados}
              empresas={empresas}
              roles={roles}
              areas={areas}
              distritos={distritos}
              onVolver={volverModulo}
            />
          </>
        );
      }
    }

    // CLIENTES Y PROVEEDORES
    if (vista === "clientesProveedores") {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Clientes y Proveedores" />
            <div className="submodulo-container">
              <h2>Clientes y Proveedores</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button onClick={() => setSubvista("cliente")}>
                  <span className="material-symbols-outlined">groups</span>
                  <strong>Clientes</strong>
                  <small>Gestión de clientes</small>
                </button>
                <button onClick={() => setSubvista("proveedor")}>
                  <span className="material-symbols-outlined">local_shipping</span>
                  <strong>Proveedores</strong>
                  <small>Gestión de proveedores</small>
                </button>
              </div>
            </div>
          </>
        );
      }
      if (subvista === "cliente") {
        return (
          <>
            <BarraNavegacion
              modulo="Clientes y Proveedores"
              formulario="Clientes"
            />
            <Cliente
              clientes={clientes}
              setClientes={setClientes}
              distritos={distritos}
              onVolver={volverModulo}
            />
          </>
        );
      }
      if (subvista === "proveedor") {
        return (
          <>
            <BarraNavegacion
              modulo="Clientes y Proveedores"
              formulario="Proveedores"
            />
            <Proveedor
              proveedores={proveedores}
              setProveedores={setProveedores}
              distritos={distritos}
              onVolver={volverModulo}
            />
          </>
        );
      }
    }

    // PRODUCTOS
    if (vista === "productos") {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Productos" />
            <div className="submodulo-container">
              <h2>Productos</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button onClick={() => setSubvista("familia")}>
                  <span className="material-symbols-outlined">
                    collections_bookmark
                  </span>
                  <strong>Familias</strong>
                  <small>Gestión de familias</small>
                </button>
                <button onClick={() => setSubvista("categoria")}>
                  <span className="material-symbols-outlined">category</span>
                  <strong>Categorías</strong>
                  <small>Gestión de categorías</small>
                </button>
                <button onClick={() => setSubvista("producto")}>
                  <span className="material-symbols-outlined">inventory_2</span>
                  <strong>Productos</strong>
                  <small>Gestión de productos</small>
                </button>
              </div>
            </div>
          </>
        );
      }
      if (subvista === "familia") {
        return (
          <>
            <BarraNavegacion modulo="Productos" formulario="Familias" />
            <Familia
              familias={familias}
              setFamilias={setFamilias}
              onVolver={volverModulo}
            />
          </>
        );
      }
      if (subvista === "categoria") {
        return (
          <>
            <BarraNavegacion modulo="Productos" formulario="Categorías" />
            <Categoria
              categorias={categorias}
              setCategorias={setCategorias}
              familias={familias}
              onVolver={volverModulo}
            />
          </>
        );
      }
      if (subvista === "producto") {
        return (
          <>
            <BarraNavegacion modulo="Productos" formulario="Productos" />
            <Producto
              productos={productos}
              setProductos={setProductos}
              categorias={categorias}
              proveedores={proveedores}
              onVolver={volverModulo}
            />
          </>
        );
      }
    }

    // INVENTARIO
    if (vista === "inventario") {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Inventario" />
            <div className="submodulo-container">
              <h2>Inventario</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button onClick={() => setSubvista("inventario")}>
                  <span className="material-symbols-outlined">inventory</span>
                  <strong>Inventario</strong>
                  <small>Control de existencias</small>
                </button>
              </div>
            </div>
          </>
        );
      }
      if (subvista === "inventario") {
        return (
          <>
            <BarraNavegacion modulo="Inventario" formulario="Inventario" />
            <Inventario
              productos={productos}
              categorias={categorias}
              proveedores={proveedores}
              recargarProductos={recargarProductos}
              onVolver={volverMenuPrincipal}
            />
          </>
        );
      }
      if (subvista === "movimientoInventario") {
        return (
          <>
            <BarraNavegacion
              modulo="Inventario"
              formulario="Movimientos de Inventario"
            />
            <MovimientoInventario
              movimientos={movimientosInventario}
              setMovimientos={setMovimientosInventario}
              productos={productos}
              empleados={empleados}
              onVolver={volverModulo}
            />
          </>
        );
      }
    }

    // COMPRAS
    if (vista === "compras") {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Compras" />
            <div className="submodulo-container">
              <h2>Compras</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button onClick={() => setSubvista("pedidoProveedor")}>
                  <span className="material-symbols-outlined">list_alt</span>
                  <strong>Pedidos a Proveedores</strong>
                  <small>Gestión de pedidos realizados a proveedores</small>
                </button>
                <button onClick={() => setSubvista("compra")}>
                  <span className="material-symbols-outlined">
                    shopping_cart_checkout
                  </span>
                  <strong>Compras</strong>
                  <small>Registro de compras realizadas</small>
                </button>
              </div>
            </div>
          </>
        );
      }
      if (subvista === "pedidoProveedor") {
        return (
          <>
            <BarraNavegacion
              modulo="Compras"
              formulario="Pedidos a Proveedores"
            />
            <PedidoProveedor
              pedidos={pedidosProveedor}
              setPedidos={setPedidosProveedor}
              proveedores={proveedores}
              productos={productos}
              empleados={empleados}
              onVolver={volverModulo}
            />
          </>
        );
      }
      if (subvista === "compra") {
        return (
          <>
            <BarraNavegacion modulo="Compras" formulario="Compras" />
            <Compra
              compras={compras}
              setCompras={setCompras}
              pedidosProveedor={pedidosProveedor}
              proveedores={proveedores}
              empleados={empleados}
              productos={productos}
              setProductos={setProductos}
              recargarProductos={recargarProductos}
              onVolver={volverModulo}
            />
          </>
        );
      }
    }

    // PEDIDOS Y VENTAS (Pedidos de Clientes + Ventas y Caja en un solo lugar)
    if (
      vista === "pedidosVentas" ||
      vista === "ventasCaja" ||
      vista === "ventas" ||
      vista === "pedidosCliente"
    ) {
      if (!subvista) {
        return (
          <>
            <BarraNavegacion modulo="Pedidos y Ventas" />
            <div className="submodulo-container">
              <h2>Pedidos y Ventas</h2>
              <p>Seleccione la gestión que desea realizar.</p>
              <div className="submodulo-grid">
                <button
                  onClick={() => {
                    recargarPedidosCliente();
                    setSubvista("pedidoCliente");
                  }}
                >
                  <span className="material-symbols-outlined">assignment</span>
                  <strong>Pedidos de Clientes</strong>
                  <small>Solicitudes previas de clientes antes de vender</small>
                </button>
                <button
                  onClick={() => {
                    recargarPedidosCliente();
                    recargarVentas();
                    recargarProductos();
                    setSubvista("ventaCaja");
                  }}
                >
                  <span className="material-symbols-outlined">point_of_sale</span>
                  <strong>Ventas y Caja</strong>
                  <small>Facturación, tickets y control de caja</small>
                </button>
              </div>
            </div>
          </>
        );
      }

      const subtituloActual =
        subvista === "pedidoCliente" ? "Pedidos de Clientes" : "Ventas y Caja";

      return (
        <>
          <BarraNavegacion
            modulo="Pedidos y Ventas"
            formulario={subtituloActual}
          />

          <div className="submodulo-selector-tabs no-print">
            <button
              type="button"
              className={subvista === "pedidoCliente" ? "activo" : ""}
              onClick={() => {
                recargarPedidosCliente();
                setSubvista("pedidoCliente");
              }}
            >
              <span className="material-symbols-outlined">assignment</span>
              <span>Pedidos de Clientes</span>
            </button>
            <button
              type="button"
              className={subvista === "ventaCaja" ? "activo" : ""}
              onClick={() => {
                recargarPedidosCliente();
                recargarVentas();
                recargarProductos();
                setSubvista("ventaCaja");
              }}
            >
              <span className="material-symbols-outlined">point_of_sale</span>
              <span>Ventas y Caja</span>
            </button>
          </div>

          {subvista === "pedidoCliente" ? (
            <PedidoCliente
              pedidosCliente={pedidosCliente}
              setPedidosCliente={setPedidosCliente}
              onRecargarPedidos={recargarPedidosCliente}
              clientes={clientes}
              empleados={empleados}
              productos={productos}
              onVolver={volverModulo}
            />
          ) : (
            <VentaCaja
              clientes={clientes}
              setClientes={setClientes}
              distritos={distritos}
              empleados={empleados}
              productos={productos}
              setProductos={setProductos}
              recargarProductos={recargarProductos}
              pedidosCliente={pedidosCliente}
              onRecargarPedidos={recargarPedidosCliente}
              recargarPedidosCliente={recargarPedidosCliente}
              recargarVentas={recargarVentas}
              onVolver={volverModulo}
            />
          )}
        </>
      );
    }

    return null;
  };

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
        compras={compras}
        pedidosCliente={pedidosCliente}
        empleados={empleados}
        empresas={empresas}
      >
        {vista !== "menu" && (
          <div className="sgcl-modulo-workspace">{renderContenidoModulo()}</div>
        )}
      </Dashboard>
    </div>
  );
}

export default App;