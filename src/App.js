import { useState } from "react";

import Region from "./components/geolocalizacion/Region";
import Departamento from "./components/geolocalizacion/Departamento";
import Distrito from "./components/geolocalizacion/Distrito";

import Empresa from "./components/empresa/Empresa";
import Area from "./components/empresa/Area";

import Rol from "./components/roles/Rol";
import Empleado from "./components/roles/Empleado";

import MenuPrincipal from "./components/MenuPrincipal";

import "./App.css";
import "./components/MenuPrincipal.css";

function App() {

  // =========================
  // NAVEGACIÓN
  // =========================

  const [vista, setVista] = useState("menu");
  const [subvista, setSubvista] = useState(null);


  // =========================
  // DATOS DEL SISTEMA
  // =========================

  const [regiones, setRegiones] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [distritos, setDistritos] = useState([]);

  const [empresas, setEmpresas] = useState([]);
  const [areas, setAreas] = useState([]);

  const [roles, setRoles] = useState([]);
  const [empleados, setEmpleados] = useState([]);


  // =========================
  // SELECCIONAR MÓDULO
  // =========================

  const seleccionarModulo = (modulo) => {

    setVista(modulo);
    setSubvista(null);

  };


  // =========================
  // VOLVER AL MENÚ PRINCIPAL
  // =========================

  const volverMenuPrincipal = () => {

    setVista("menu");
    setSubvista(null);

  };


  // =========================
  // VOLVER AL MENÚ DEL MÓDULO
  // =========================

  const volverModulo = () => {

    setSubvista(null);

  };


  // =========================
  // BARRA DE NAVEGACIÓN
  // =========================

  const BarraNavegacion = ({ modulo, formulario }) => {

    return (
      <div className="barra-navegacion">

        <button
          onClick={volverMenuPrincipal}
        >
          🏠 Menú Principal
        </button>

        <span>›</span>

        {formulario ? (
          <>
            <button
              onClick={volverModulo}
            >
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


  // =========================================================
  // MENÚ PRINCIPAL
  // =========================================================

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


  // =========================================================
  // LOCALIZACIÓN
  // =========================================================

  if (vista === "localizacion") {

    // -----------------------------------------
    // MENÚ DE LOCALIZACIÓN
    // -----------------------------------------

    if (!subvista) {

      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Localización</p>
          </header>

          <BarraNavegacion
            modulo="Localización"
          />

          <div className="submodulo-container">

            <h2>Gestión de Localización</h2>

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() => setSubvista("region")}
              >
                📍
                <strong>Regiones</strong>
                <small>
                  Gestión de regiones del Paraguay
                </small>
              </button>

              <button
                onClick={() => setSubvista("departamento")}
              >
                🗺️
                <strong>Departamentos</strong>
                <small>
                  Gestión de departamentos del Paraguay
                </small>
              </button>

              <button
                onClick={() => setSubvista("distrito")}
              >
                📌
                <strong>Distritos</strong>
                <small>
                  Gestión de distritos del Paraguay
                </small>
              </button>

            </div>

          </div>

        </div>
      );
    }


    // -----------------------------------------
    // REGIONES
    // -----------------------------------------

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


    // -----------------------------------------
    // DEPARTAMENTOS
    // -----------------------------------------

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
            regiones={regiones}
            departamentos={departamentos}
            setDepartamentos={setDepartamentos}
            onVolver={volverModulo}
          />

        </div>
      );
    }


    // -----------------------------------------
    // DISTRITOS
    // -----------------------------------------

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
            departamentos={departamentos}
            distritos={distritos}
            setDistritos={setDistritos}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }


  // =========================================================
  // EMPRESA
  // =========================================================

  if (vista === "empresa") {

    // -----------------------------------------
    // MENÚ DE EMPRESA
    // -----------------------------------------

    if (!subvista) {

      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Empresa</p>
          </header>

          <BarraNavegacion
            modulo="Empresa"
          />

          <div className="submodulo-container">

            <h2>Gestión de Empresa</h2>

            <p>
              Seleccione la gestión que desea realizar.
            </p>

            <div className="submodulo-grid">

              <button
                onClick={() =>
                  setSubvista("empresa")
                }
              >
                🏢
                <strong>Datos de empresa</strong>
                <small>
                  Gestión de los datos de la empresa
                </small>
              </button>

              <button
                onClick={() =>
                  setSubvista("area")
                }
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


    // -----------------------------------------
    // DATOS DE EMPRESA
    // -----------------------------------------

    if (subvista === "empresa") {

      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Gestión de Datos de la Empresa</p>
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


    // -----------------------------------------
    // ÁREAS
    // -----------------------------------------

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
            empresas={empresas}
            areas={areas}
            setAreas={setAreas}
            onVolver={volverModulo}
          />

        </div>
      );
    }
  }


  // =========================================================
  // ROLES Y EMPLEADOS
  // =========================================================

  if (vista === "roles") {

    // -----------------------------------------
    // MENÚ ROLES Y EMPLEADOS
    // -----------------------------------------

    if (!subvista) {

      return (
        <div className="App">

          <header>
            <h1>Sistema de Gestión Ciclo Librería</h1>
            <p>Roles y Empleados</p>
          </header>

          <BarraNavegacion
            modulo="Roles y Empleados"
          />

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
                <strong>Roles</strong>
                <small>
                  Gestión de roles del sistema
                </small>
              </button>

              <button
                onClick={() => setSubvista("empleado")}
              >
                👥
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


    // -----------------------------------------
    // ROLES
    // -----------------------------------------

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
          />

        </div>
      );
    }


    // -----------------------------------------
    // EMPLEADOS
    // -----------------------------------------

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
          />

        </div>
      );
    }
  }


  // =========================================================
  // MÓDULOS PRÓXIMAMENTE
  // =========================================================

  if (vista === "proximamente") {

    return (
      <div className="App">

        <header>
          <h1>Sistema de Gestión Ciclo Librería</h1>
          <p>Sistema de Gestión</p>
        </header>

        <BarraNavegacion
          modulo="Módulo en desarrollo"
        />

        <div className="proximamente">

          <div className="proximamente-icono">
            🚧
          </div>

          <h2>Módulo en desarrollo</h2>

          <p>
            Este módulo será implementado próximamente.
          </p>

          <button
            onClick={volverMenuPrincipal}
          >
            🏠 Volver al Menú Principal
          </button>

        </div>

      </div>
    );
  }


  return null;
}

export default App;