function MenuPrincipal({ onSeleccionar }) {
  return (
    <div className="menu-principal">
      <h2>Menú Principal</h2>
      <p className="subtitulo">Seleccione el módulo que desea utilizar</p>

      <div className="menu-grid">
        {/* =========================
            LOCALIZACIÓN
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("localizacion")}
        >
          <span className="material-symbols-outlined">location_on</span>
          <span>Localización</span>
          <small>Regiones, Departamentos y Distritos</small>
        </button>

        {/* =========================
            EMPRESA
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("empresa")}
        >
          <span className="material-symbols-outlined">business</span>
          <span>Empresa</span>
          <small>Datos de la empresa y áreas</small>
        </button>

        {/* =========================
            ROLES Y EMPLEADOS
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("roles")}
        >
          <span className="material-symbols-outlined">group</span>
          <span>Roles y Empleados</span>
          <small>Gestión de roles y empleados</small>
        </button>

        {/* =========================
            CLIENTES Y PROVEEDORES
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("clientesProveedores")}
        >
          <span className="material-symbols-outlined">handshake</span>
          <span>Clientes y Proveedores</span>
          <small>Gestión de clientes y proveedores</small>
        </button>

        {/* =========================
            PRODUCTOS
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("productos")}
        >
          <span className="material-symbols-outlined">inventory_2</span>
          <span>Productos</span>
          <small>Familias, categorías y productos</small>
        </button>

        {/* =========================
            INVENTARIO
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("inventario")}
        >
          <span className="material-symbols-outlined">inventory</span>
          <span>Inventario</span>
          <small>Control de existencias y movimientos</small>
        </button>

        {/* =========================
            COMPRAS
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("compras")}
        >
          <span className="material-symbols-outlined">shopping_cart</span>
          <span>Compras</span>
          <small>Pedidos a proveedores y compras</small>
        </button>

        {/* =========================
            VENTAS Y CAJA
        ========================= */}
        <button
          type="button"
          className="menu-opcion"
          onClick={() => onSeleccionar("ventasCaja")}
        >
          <span className="material-symbols-outlined">point_of_sale</span>
          <span>Ventas y Caja</span>
          <small>Facturación, comprobantes y caja</small>
        </button>
      </div>
    </div>
  );
}

export default MenuPrincipal;