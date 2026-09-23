
function MenuPrincipal({ onSeleccionar }) {
  return (
    <div className="menu-principal">

      <h2>Menú Principal</h2>

      <p className="subtitulo">
        Seleccione el módulo que desea utilizar
      </p>

      <div className="menu-grid">

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("localizacion")}
        >
          <span className="icono">📍</span>
          <span>Localización</span>
          <small>
            Regiones, Departamentos y Distritos
          </small>
        </button>

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("empresa")}
        >
          <span className="icono">🏢</span>
          <span>Empresa</span>
          <small>
            Datos de la empresa
          </small>
        </button>

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("roles")}
        >
          <span className="icono">👥</span>
          <span>Roles y Empleados</span>
          <small>
            Gestión de roles y empleados
          </small>
        </button>

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("proximamente")}
        >
          <span className="icono">📦</span>
          <span>Productos</span>
          <small>
            Módulo próximamente
          </small>
        </button>

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("proximamente")}
        >
          <span className="icono">🛒</span>
          <span>Compras</span>
          <small>
            Módulo próximamente
          </small>
        </button>

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("proximamente")}
        >
          <span className="icono">💰</span>
          <span>Ventas</span>
          <small>
            Módulo próximamente
          </small>
        </button>

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("proximamente")}
        >
          <span className="icono">📊</span>
          <span>Inventario</span>
          <small>
            Módulo próximamente
          </small>
        </button>

      </div>

    </div>
  );
}

export default MenuPrincipal;