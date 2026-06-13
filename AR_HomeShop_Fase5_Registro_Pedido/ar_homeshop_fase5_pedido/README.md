# AR HomeShop — Fase 5: Registro de pedido desde el carrito

Esta versión conserva todo lo anterior:

- Catálogo.
- Carrito.
- Modelos 3D.
- Realidad aumentada.
- Backend con Flask.
- Base de datos SQLite.

Además, conecta el botón **Finalizar compra** con un formulario real de pedido.

## Funciones agregadas

- Formulario de datos del cliente.
- Registro de pedido desde el carrito.
- Envío del pedido al backend mediante `fetch`.
- Validación de nombre y correo.
- Registro del pedido en SQLite.
- Registro del detalle de productos comprados.
- Descuento de stock.
- Mensaje de confirmación con número de pedido.
- Limpieza automática del carrito después de registrar el pedido.
- Nueva ruta `GET /api/pedidos` para listar pedidos registrados.

## Cómo ejecutar correctamente

Debes ejecutar dos partes:

### 1. Backend

Abre una terminal en la carpeta del proyecto:

```bash
cd backend
pip install -r requirements.txt
python app.py
```

También puedes ejecutar:

```text
iniciar_backend.bat
```

El backend debe quedar activo en:

```text
http://127.0.0.1:5000
```

Prueba en el navegador:

```text
http://127.0.0.1:5000/api/productos
```

### 2. Frontend

Abre el proyecto con Visual Studio Code y ejecuta `index.html` con **Live Server**.

## Flujo de prueba

1. Abre la tienda.
2. Entra al catálogo.
3. Selecciona un producto.
4. Elige color y cantidad.
5. Agrega al carrito.
6. Entra al carrito.
7. Presiona **Finalizar compra**.
8. Completa el formulario.
9. Presiona **Registrar pedido**.
10. Se mostrará el número de pedido y el total.

## Rutas de API disponibles

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/productos` | Lista todos los productos |
| GET | `/api/productos/P001` | Consulta un producto |
| GET | `/api/productos/P001/variantes` | Muestra colores y stock |
| POST | `/api/pedidos` | Registra un pedido |
| GET | `/api/pedidos` | Lista pedidos registrados |
| GET | `/api/pedidos/1` | Consulta un pedido específico |

## Ver pedidos registrados

Con el backend activo, abre:

```text
http://127.0.0.1:5000/api/pedidos
```

## Próxima fase sugerida

Crear una página de confirmación o historial de pedidos dentro del frontend para consultar el pedido sin abrir directamente la API.
