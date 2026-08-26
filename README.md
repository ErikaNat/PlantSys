# PlantSys

Sistema de gestión de ventas de plantas para un vivero. Aplicación web con
HTML, CSS y JavaScript vanilla, con datos gestionados **en memoria** (sin
backend ni base de datos).

## Áreas del sistema

1. **Plantas** — ABM del catálogo (nombre, especie, categoría, precio, stock, cuidado).
2. **Ventas** — ABM de ventas (cliente, fecha, planta vendida, cantidad, total). Descuenta stock automáticamente.
3. **Clientes** — ABM de clientes (nombre, teléfono, email, dirección).

## Estructura del proyecto

```
PlantSys/
├── index.html
├── plantas.html
├── ventas.html
├── clientes.html
├── css/styles.css
├── js/
│   ├── data.js       (arrays en memoria compartidos)
│   ├── utils.js       (helpers: IDs, formato moneda/fecha, confirmaciones)
│   ├── plantas.js
│   ├── ventas.js
│   └── clientes.js
├── assets/img/
├── .github/copilot-instructions.md
└── README.md
```

## Cómo ejecutar

Abrir `index.html` en el navegador, o usar la extensión Live Server de VSCode.

## Estado del proyecto

Este commit corresponde a la **estructura base inicial** (rama `main`), antes
de implementar funcionalidades. El desarrollo de cada módulo se realiza en
ramas de feature independientes:

- `feature/1-plantas` → ABM de plantas
- `feature/2-ventas` → ABM de ventas
- `feature/3-clientes` → ABM de clientes

Cada feature se integra primero a `develop` mediante Pull Request con revisión
automatizada de código, y finalmente `develop` se fusiona a `main` cuando las
tres funcionalidades están completas.

## Roadmap de mejoras futuras

- Persistencia con `localStorage` para no perder datos al recargar.
- Reportes/dashboard con totales de ventas por período.
- Exportar catálogo o ventas a CSV.
- Validaciones más estrictas (formato de email/teléfono en clientes).
