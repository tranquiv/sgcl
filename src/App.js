import { useState, useEffect } from "react";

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

import VentaCaja from "./components/ventacaja/VentaCaja";

import MenuPrincipal from "./components/MenuPrincipal";

import "./App.css";
import "./components/MenuPrincipal.css";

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

  // =========================================================
  // FUNCIÓN REUTILIZABLE PARA CARGAR / RECARGAR PRODUCTOS
  // =========================================================
  const recargarProductos = async () => {
    try {
      const respuestaProductos = await fetch(
        "http://localhost:5000/api/productos"
      );

      const datosProductos = await respuestaProductos.json();

      if (!respuestaProductos.ok) {
        throw new Error(
          datosProductos.mensaje ||
          "Error al cargar los productos."
        );
      }

      setProductos(datosProductos);
    } catch (error) {
      console.error("Error al recargar productos:", error);
    }
  };

  // =========================================================
  // CARGAR DATOS DESDE MYSQL
  // =========================================================
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // REGIONES
        const respuestaRegiones = await fetch("http://localhost:5000/api/regiones");
        const datosRegiones = await respuestaRegiones.json();
        if (!respuestaRegiones.ok) throw new Error(datosRegiones.mensaje || "Error al cargar las regiones.");
        setRegiones(
          datosRegiones.map((region) => ({
            codigo: region.codigo ?? region.id_region,
            nombre: region.nombre ?? region.nombre_region,
            estado: "Sí",
          }))
        );

        // DEPARTAMENTOS
        const respuestaDepartamentos = await fetch("http://localhost:5000/api/departamentos");
        const datosDepartamentos = await respuestaDepartamentos.json();
        if (!respuestaDepartamentos.ok) throw new Error(datosDepartamentos.mensaje || "Error al cargar los departamentos.");
        setDepartamentos(
          datosDepartamentos.map((departamento) => ({
            codigo: departamento.codigo ?? departamento.id_departamento,
            nombre: departamento.nombre ?? departamento.nombre_departamento,
            region: departamento.region ?? departamento.id_region,
            estado: "Sí",
          }))
        );

        // DISTRITOS
        const respuestaDistritos = await fetch("http://localhost:5000/api/distritos");
        const datosDistritos = await respuestaDistritos.json();
        if (!respuestaDistritos.ok) throw new Error(datosDistritos.mensaje || "Error al cargar los distritos.");
        setDistritos(
          datosDistritos.map((distrito) => ({
            codigo: distrito.codigo ?? distrito.id_distrito,
            nombre: distrito.nombre ?? distrito.nombre_distrito,
            departamento: distrito.departamento ?? distrito.id_departamento,
            estado: "Sí",
          }))
        );

        // EMPRESAS
        const respuestaEmpresas = await fetch("http://localhost:5000/api/empresas");
        const datosEmpresas = await respuestaEmpresas.json();
        if (!respuestaEmpresas.ok) throw new Error(datosEmpresas.mensaje || "Error al cargar las empresas.");
        setEmpresas(datosEmpresas);

        // ÁREAS
        const respuestaAreas = await fetch("http://localhost:5000/api/areas");
        const datosAreas = await respuestaAreas.json();
        if (!respuestaAreas.ok) throw new Error(datosAreas.mensaje || "Error al cargar las áreas.");
        setAreas(datosAreas);

        // ROLES
        const respuestaRoles = await fetch("http://localhost:5000/api/roles");
        const datosRoles = await respuestaRoles.json();
        if (!respuestaRoles.ok) throw new Error(datosRoles.mensaje || "Error al cargar los roles.");
        setRoles(datosRoles);

        // EMPLEADOS
        const respuestaEmpleados = await fetch("http://localhost:5000/api/empleados");
        const datosEmpleados = await respuestaEmpleados.json();
        if (!respuestaEmpleados.ok) throw new Error(datosEmpleados.mensaje || "Error al cargar los empleados.");
        setEmpleados(datosEmpleados);

        // CLIENTES
        const respuestaClientes = await fetch("http://localhost:5000/api/clientes");
        const datosClientes = await respuestaClientes.json();
        if (!respuestaClientes.ok) throw new Error(datosClientes.mensaje || "Error al cargar los clientes.");
        setClientes(datosClientes);

        // PROVEEDORES
        const respuestaProveedores = await fetch("http://localhost:5000/api/proveedores");
        const datosProveedores = await respuestaProveedores.json();
        if (!respuestaProveedores.ok) throw new Error(datosProveedores.mensaje || "Error al cargar los proveedores.");
        setProveedores(datosProveedores);

        // FAMILIAS
        const respuestaFamilias = await fetch("http://localhost:5000/api/familias");
        const datosFamilias = await respuestaFamilias.json();
        if (!respuestaFamilias.ok) throw new Error(datosFamilias.mensaje || "Error al cargar las familias.");
        setFamilias(datosFamilias);

        // CATEGORÍAS
        const respuestaCategorias = await fetch("http://localhost:5000/api/categorias");
        const datosCategorias = await respuestaCategorias.json();
        if (!respuestaCategorias.ok) throw new Error(datosCategorias.mensaje || "Error al cargar las categorías.");
        setCategorias(datosCategorias);

        // PRODUCTOS
        await recargarProductos();

        // MOVIMIENTOS DE INVENTARIO
        const respuestaMovimientosInventario = await fetch("http://localhost:5000/api/movimientos-inventario");
        const datosMovimientosInventario = await respuestaMovimientosInventario.json();
        if (!respuestaMovimientosInventario.ok) throw new Error(datosMovimientosInventario.mensaje || "Error al cargar los movimientos de inventario.");
        setMovimientosInventario(datosMovimientosInventario);

        // PEDIDOS A PROVEEDORES
        const respuestaPedidosProveedor = await fetch("http://localhost:5000/api/pedidos-proveedor");
        const datosPedidosProveedor = await respuestaPedidosProveedor.json();
        if (!respuestaPedidosProveedor.ok) throw new Error(datosPedidosProveedor.mensaje || "Error al cargar los pedidos a proveedores.");
        setPedidosProveedor(datosPedidosProveedor);

        // COMPRAS
        const respuestaCompras = await fetch("http://localhost:5000/api/compras");
        const datosCompras = await respuestaCompras.json();
        if (!respuestaCompras.ok) throw new Error(datosCompras.mensaje || "Error al cargar las compras.");
        setCompras(datosCompras);

        console.log("Datos cargados correctamente desde MySQL.");
      } catch (error) {
        console.error("Error al cargar datos desde MySQL:", error);
        alert("No se pudieron cargar todos los datos desde MySQL. Verifique que el backend esté ejecutándose.");
      }
    };
    cargarDatos();
  }, []);

  // =========================================================
  // NAVEGACIÓN
  // =========================================================
  const seleccionarModulo = (modulo) => {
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
        <button onClick={volverMenuPrincipal}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>home</span> Menú Principal
        </button>
        <span className="separador">›</span>
        {formulario ? (
          <>
            <button onClick={volverModulo}>{modulo}</button>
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
  // MENÚ PRINCIPAL
  // =========================================================
  if (vista === "menu") {
    return (
      <div className="App">
        <header>
          <h1>Sistema de Gestión Ciclo Librería</h1>
          <p>Potrero Guazú - Caazapá</p>
        </header>
        <MenuPrincipal onSeleccionar={seleccionarModulo} />
      </div>
    );
  }

  // =========================================================
  // LOCALIZACIÓN
  // =========================================================
  if (vista === "localizacion") {
    if (!subvista) {
      return (
        <div className="App">
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Localización</p>
          </header>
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
        </div>
      );
    }
    if (subvista === "region") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Localización" formulario="Regiones" />
          <Region regiones={regiones} setRegiones={setRegiones} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "departamento") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Localización" formulario="Departamentos" />
          <Departamento departamentos={departamentos} setDepartamentos={setDepartamentos} regiones={regiones} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "distrito") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Localización" formulario="Distritos" />
          <Distrito distritos={distritos} setDistritos={setDistritos} departamentos={departamentos} onVolver={volverModulo} />
        </div>
      );
    }
  }

  // =========================================================
  // EMPRESA
  // =========================================================
  if (vista === "empresa") {
    if (!subvista) {
      return (
        <div className="App">
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Empresa</p>
          </header>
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
        </div>
      );
    }
    if (subvista === "empresa") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Empresa" formulario="Datos de la Empresa" />
          <Empresa empresas={empresas} setEmpresas={setEmpresas} distritos={distritos} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "area") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Empresa" formulario="Áreas" />
          <Area areas={areas} setAreas={setAreas} empresas={empresas} onVolver={volverModulo} />
        </div>
      );
    }
  }

  // =========================================================
  // ROLES
  // =========================================================
  if (vista === "roles") {
    if (!subvista) {
      return (
        <div className="App">
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Roles y Empleados</p>
          </header>
          <BarraNavegacion modulo="Roles y Empleados" />
          <div className="submodulo-container">
            <h2>Roles y Empleados</h2>
            <p>Seleccione la gestión que desea realizar.</p>
            <div className="submodulo-grid">
              <button onClick={() => setSubvista("rol")}>
                <span className="material-symbols-outlined">admin_panel_settings</span>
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
        </div>
      );
    }
    if (subvista === "rol") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Roles y Empleados" formulario="Roles" />
          <Rol roles={roles} setRoles={setRoles} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "empleado") {
      return (
        <div className="App">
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
        </div>
      );
    }
  }

  // =========================================================
  // CLIENTES Y PROVEEDORES
  // =========================================================
  if (vista === "clientesProveedores") {
    if (!subvista) {
      return (
        <div className="App">
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Clientes y Proveedores</p>
          </header>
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
        </div>
      );
    }
    if (subvista === "cliente") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Clientes y Proveedores" formulario="Clientes" />
          <Cliente clientes={clientes} setClientes={setClientes} distritos={distritos} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "proveedor") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Clientes y Proveedores" formulario="Proveedores" />
          <Proveedor proveedores={proveedores} setProveedores={setProveedores} distritos={distritos} onVolver={volverModulo} />
        </div>
      );
    }
  }

  // =========================================================
  // PRODUCTOS
  // =========================================================
  if (vista === "productos") {
    if (!subvista) {
      return (
        <div className="App">
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Productos</p>
          </header>
          <BarraNavegacion modulo="Productos" />
          <div className="submodulo-container">
            <h2>Productos</h2>
            <p>Seleccione la gestión que desea realizar.</p>
            <div className="submodulo-grid">
              <button onClick={() => setSubvista("familia")}>
                <span className="material-symbols-outlined">collections_bookmark</span>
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
        </div>
      );
    }
    if (subvista === "familia") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Productos" formulario="Familias" />
          <Familia familias={familias} setFamilias={setFamilias} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "categoria") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Productos" formulario="Categorías" />
          <Categoria categorias={categorias} setCategorias={setCategorias} familias={familias} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "producto") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Productos" formulario="Productos" />
          <Producto productos={productos} setProductos={setProductos} categorias={categorias} proveedores={proveedores} onVolver={volverModulo} />
        </div>
      );
    }
  }

  // =========================================================
  // INVENTARIO
  // =========================================================
  if (vista === "inventario") {
    if (!subvista) {
      return (
        <div className="App">
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Inventario</p>
          </header>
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
              <button onClick={() => setSubvista("movimientoInventario")}>
                <span className="material-symbols-outlined">sync_alt</span>
                <strong>Movimientos de Inventario</strong>
                <small>Registro de movimientos</small>
              </button>
            </div>
          </div>
        </div>
      );
    }
    if (subvista === "inventario") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Inventario" formulario="Inventario" />
          <Inventario productos={productos} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "movimientoInventario") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Inventario" formulario="Movimientos de Inventario" />
          <MovimientoInventario movimientos={movimientosInventario} setMovimientos={setMovimientosInventario} productos={productos} empleados={empleados} onVolver={volverModulo} />
        </div>
      );
    }
  }

  // =========================================================
  // COMPRAS
  // =========================================================
  if (vista === "compras") {
    if (!subvista) {
      return (
        <div className="App">
          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Compras</p>
          </header>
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
                <span className="material-symbols-outlined">shopping_cart_checkout</span>
                <strong>Compras</strong>
                <small>Registro de compras realizadas</small>
              </button>
            </div>
          </div>
        </div>
      );
    }
    if (subvista === "pedidoProveedor") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Compras" formulario="Pedidos a Proveedores" />
          <PedidoProveedor pedidos={pedidosProveedor} setPedidos={setPedidosProveedor} proveedores={proveedores} productos={productos} empleados={empleados} onVolver={volverModulo} />
        </div>
      );
    }
    if (subvista === "compra") {
      return (
        <div className="App">
          <BarraNavegacion modulo="Compras" formulario="Compras" />
          <Compra compras={compras} setCompras={setCompras} pedidosProveedor={pedidosProveedor} proveedores={proveedores} empleados={empleados} productos={productos} setProductos={setProductos} recargarProductos={recargarProductos} onVolver={volverModulo} />
        </div>
      );
    }
  }

  // =========================================================
  // VENTAS Y CAJA
  // =========================================================
  if (vista === "ventasCaja" || vista === "ventas") {
    return (
      <div className="App">
        <BarraNavegacion modulo="Ventas y Caja" />
        <VentaCaja
          clientes={clientes}
          empleados={empleados}
          productos={productos}
          setProductos={setProductos}
          recargarProductos={recargarProductos}
          onVolver={volverMenuPrincipal}
        />
      </div>
    );
  }

  return null;
}

export default App;