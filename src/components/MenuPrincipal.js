function MenuPrincipal({ onSeleccionar }) {
  return (
    <div className="menu-principal">

      <h2>Menú Principal</h2>

      <p className="subtitulo">
        Seleccione el módulo que desea utilizar
      </p>

      <div className="menu-grid">

        {/* =========================
            LOCALIZACIÓN
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("localizacion")}
        >
          <span className="icono"></span>
          {/*<span className="icono">📍</span>*/}

          <span>Localización</span>

          <small>
            Regiones, Departamentos y Distritos
          </small>
        </button>


        {/* =========================
            EMPRESA
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("empresa")}
        >
          <span className="icono"></span>
          {/*<span className="icono">🏢</span>*/}

          <span>Empresa</span>

          <small>
            Datos de la empresa y áreas
          </small>
        </button>


        {/* =========================
            ROLES Y EMPLEADOS
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("roles")}
        >
          <span className="icono"></span>
          {/*<span className="icono">👥</span>*/}

          <span>Roles y Empleados</span>

          <small>
            Gestión de roles y empleados
          </small>
        </button>


        {/* =========================
            CLIENTES Y PROVEEDORES
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("clientesProveedores")}
        >
          <span className="icono"></span>
          {/*<span className="icono">🤝</span>*/}

          <span>Clientes y Proveedores</span>

          <small>
            Gestión de clientes y proveedores
          </small>
        </button>


        {/* =========================
            PRODUCTOS
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("productos")}
        >
          <span className="icono"></span>
          {/*<span className="icono">📦</span>*/}
          <span>Productos</span>
          <small>Familias, categorías y productos</small>
        </button>

         {/* =========================
            INVENTARIO
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("inventario")}
        >
          <span className="icono"></span>
          {/*<span className="icono">📊</span>*/}
          <span>Inventario</span>
          <small>Control de existencias y movimientos</small>
        </button>


        {/* =========================
            COMPRAS
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("compras")}
          
        >
          <span className="icono"></span>
          {/*<span className="icono">🛒</span>*/}

          <span>Compras</span>

          <small>
            Módulo próximamente
          </small>
        </button>


        {/* =========================
            VENTAS
        ========================= */}

        <button
          className="menu-opcion"
          onClick={() => onSeleccionar("proximamente")}
        >
          <span className="icono"></span>
          {/*<span className="icono">💰</span>*/}

          <span>Ventas</span>

          <small>
            Módulo próximamente
          </small>
        </button>


       
      </div>

    </div>
  );
}

export default MenuPrincipal;