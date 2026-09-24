import { useState } from "react";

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

import PedidoProveedor from "./components/compras/PedidoProveedor";
import Compra from "./components/compras/Compra";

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

  const [inventarios, setInventarios] = useState([]);

  const [movimientosInventario, setMovimientosInventario] =
    useState([]);

  const [pedidosProveedor, setPedidosProveedor] =
    useState([]);

  const [compras, setCompras] = useState([]);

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
          🏠 Menú Principal
        </button>

        <span>›</span>

        {formulario ? (
          <>
            <button onClick={volverModulo}>
              {modulo}
            </button>

            <span>›</span>

            <strong>{formulario}</strong>
          </>
        ) : (
          <strong>{modulo}</strong>
        )}

      </div>
    );
  };

  /* =========================================================
     MENÚ PRINCIPAL
  ========================================================= */

  if (vista === "menu") {
    return (
      <div className="App">

        <header>
          <h1>Sistema de Gestión Ciclo Librería</h1>
          <p>Sistema de Gestión</p>
        </header>

        <MenuPrincipal
          onSeleccionar={seleccionarModulo}
        />

      </div>
    );
  }

  /* =========================================================
     LOCALIZACIÓN
  ========================================================= */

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

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() => setSubvista("region")}
              >
                🌎
                <strong>Regiones</strong>
                <small>
                  Gestión de regiones
                </small>
              </button>

              <button
                onClick={() => setSubvista("departamento")}
              >
                🗺️
                <strong>Departamentos</strong>
                <small>
                  Gestión de departamentos
                </small>
              </button>

              <button
                onClick={() => setSubvista("distrito")}
              >
                📍
                <strong>Distritos</strong>
                <small>
                  Gestión de distritos
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }

    if (subvista === "region") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Regiones</p>
          </header>

          <BarraNavegacion
            modulo="Localización"
            formulario="Regiones"
          />

          <Region
            regiones={regiones}
            setRegiones={setRegiones}
            onVolver={volverModulo}
          />

        </div>
      );
    }

    if (subvista === "departamento") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Departamentos</p>
          </header>

          <BarraNavegacion
            modulo="Localización"
            formulario="Departamentos"
          />

          <Departamento
            departamentos={departamentos}
            setDepartamentos={setDepartamentos}
            regiones={regiones}
            onVolver={volverModulo}
          />

        </div>
      );
    }

    if (subvista === "distrito") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Distritos</p>
          </header>

          <BarraNavegacion
            modulo="Localización"
            formulario="Distritos"
          />

          <Distrito
            distritos={distritos}
            setDistritos={setDistritos}
            departamentos={departamentos}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }

  /* =========================================================
     EMPRESA
  ========================================================= */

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

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() => setSubvista("empresa")}
              >
                🏢
                <strong>Datos de la Empresa</strong>
                <small>
                  Gestión de datos de la empresa
                </small>
              </button>

              <button
                onClick={() => setSubvista("area")}
              >
                🗂️
                <strong>Áreas</strong>
                <small>
                  Gestión de áreas de la empresa
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }

    if (subvista === "empresa") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Datos de la Empresa</p>
          </header>

          <BarraNavegacion
            modulo="Empresa"
            formulario="Datos de la Empresa"
          />

          <Empresa
            empresas={empresas}
            setEmpresas={setEmpresas}
            distritos={distritos}
            onVolver={volverModulo}
          />

        </div>
      );
    }

    if (subvista === "area") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Áreas</p>
          </header>

          <BarraNavegacion
            modulo="Empresa"
            formulario="Áreas"
          />

          <Area
            areas={areas}
            setAreas={setAreas}
            empresas={empresas}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }

  /* =========================================================
     ROLES
  ========================================================= */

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

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() => setSubvista("rol")}
              >
                👤
                <strong>Roles del Sistema</strong>
                <small>
                  Gestión de roles
                </small>
              </button>

              <button
                onClick={() => setSubvista("empleado")}
              >
                👨‍💼
                <strong>Empleados</strong>
                <small>
                  Gestión de empleados
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }

    if (subvista === "rol") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Roles</p>
          </header>

          <BarraNavegacion
            modulo="Roles y Empleados"
            formulario="Roles"
          />

          <Rol
            roles={roles}
            setRoles={setRoles}
            areas={areas}
            onVolver={volverModulo}
          />

        </div>
      );
    }

    if (subvista === "empleado") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Empleados</p>
          </header>

          <BarraNavegacion
            modulo="Roles y Empleados"
            formulario="Empleados"
          />

          <Empleado
            empleados={empleados}
            setEmpleados={setEmpleados}
            roles={roles}
            distritos={distritos}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }

  /* =========================================================
     CLIENTES Y PROVEEDORES
  ========================================================= */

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

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() => setSubvista("cliente")}
              >
                👥
                <strong>Clientes</strong>
                <small>
                  Gestión de clientes
                </small>
              </button>

              <button
                onClick={() => setSubvista("proveedor")}
              >
                🚚
                <strong>Proveedores</strong>
                <small>
                  Gestión de proveedores
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }

    if (subvista === "cliente") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Clientes</p>
          </header>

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

        </div>
      );
    }

    if (subvista === "proveedor") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Proveedores</p>
          </header>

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

        </div>
      );
    }
  }

  /* =========================================================
     PRODUCTOS
  ========================================================= */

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

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() => setSubvista("familia")}
              >
                📚
                <strong>Familias</strong>
                <small>
                  Gestión de familias
                </small>
              </button>

              <button
                onClick={() => setSubvista("categoria")}
              >
                🗂️
                <strong>Categorías</strong>
                <small>
                  Gestión de categorías
                </small>
              </button>

              <button
                onClick={() => setSubvista("producto")}
              >
                📦
                <strong>Productos</strong>
                <small>
                  Gestión de productos
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }

    if (subvista === "familia") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Familias</p>
          </header>

          <BarraNavegacion
            modulo="Productos"
            formulario="Familias"
          />

          <Familia
            familias={familias}
            setFamilias={setFamilias}
            onVolver={volverModulo}
          />

        </div>
      );
    }

    if (subvista === "categoria") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Categorías</p>
          </header>

          <BarraNavegacion
            modulo="Productos"
            formulario="Categorías"
          />

          <Categoria
            categorias={categorias}
            setCategorias={setCategorias}
            familias={familias}
            onVolver={volverModulo}
          />

        </div>
      );
    }

    if (subvista === "producto") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Productos</p>
          </header>

          <BarraNavegacion
            modulo="Productos"
            formulario="Productos"
          />

          <Producto
            productos={productos}
            setProductos={setProductos}
            categorias={categorias}
            proveedores={proveedores}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }

  /* =========================================================
     INVENTARIO
  ========================================================= */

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

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() => setSubvista("inventario")}
              >
                📦
                <strong>Inventario</strong>
                <small>
                  Control de existencias
                </small>
              </button>

              <button
                onClick={() =>
                  setSubvista("movimientoInventario")
                }
              >
                🔄
                <strong>Movimientos de Inventario</strong>
                <small>
                  Registro de movimientos
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }

    if (subvista === "inventario") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Inventario</p>
          </header>

          <BarraNavegacion
            modulo="Inventario"
            formulario="Inventario"
          />

          <Inventario
            inventarios={inventarios}
            setInventarios={setInventarios}
            productos={productos}
            onVolver={volverModulo}
          />

        </div>
      );
    }

    if (subvista === "movimientoInventario") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Movimientos de Inventario</p>
          </header>

          <BarraNavegacion
            modulo="Inventario"
            formulario="Movimientos de Inventario"
          />

          <MovimientoInventario
            movimientos={movimientosInventario}
            setMovimientos={setMovimientosInventario}
            productos={productos}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }

  /* =========================================================
     COMPRAS
  ========================================================= */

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

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() =>
                  setSubvista("pedidoProveedor")
                }
              >
                📋
                <strong>Pedidos a Proveedores</strong>
                <small>
                  Gestión de pedidos realizados a proveedores
                </small>
              </button>

              <button
                onClick={() =>
                  setSubvista("compra")
                }
              >
                🛒
                <strong>Compras</strong>
                <small>
                  Registro de compras realizadas
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }

    if (subvista === "pedidoProveedor") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Pedidos a Proveedores</p>
          </header>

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

        </div>
      );
    }

    if (subvista === "compra") {
      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Compras</p>
          </header>

          <BarraNavegacion
            modulo="Compras"
            formulario="Compras"
          />

          <Compra
            compras={compras}
            setCompras={setCompras}
            proveedores={proveedores}
            empleados={empleados}
            productos={productos}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }

  return null;
}

export default App;