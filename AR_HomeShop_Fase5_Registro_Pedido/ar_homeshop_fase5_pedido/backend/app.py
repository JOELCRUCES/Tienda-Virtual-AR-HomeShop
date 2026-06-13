from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
from pathlib import Path
from datetime import datetime

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "tienda.db"

app = Flask(__name__)
CORS(app)


def obtener_conexion():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def inicializar_bd():
    conn = obtener_conexion()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT UNIQUE NOT NULL,
            nombre TEXT NOT NULL,
            descripcion TEXT NOT NULL,
            precio REAL NOT NULL,
            dimensiones TEXT NOT NULL,
            icono TEXT NOT NULL,
            modelo_3d TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS variantes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            producto_id INTEGER NOT NULL,
            color TEXT NOT NULL,
            stock INTEGER NOT NULL,
            FOREIGN KEY (producto_id) REFERENCES productos(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS pedidos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cliente TEXT NOT NULL,
            correo TEXT NOT NULL,
            telefono TEXT,
            direccion TEXT,
            fecha TEXT NOT NULL,
            total REAL NOT NULL,
            estado TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS detalle_pedido (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pedido_id INTEGER NOT NULL,
            producto_codigo TEXT NOT NULL,
            producto_nombre TEXT NOT NULL,
            color TEXT NOT NULL,
            cantidad INTEGER NOT NULL,
            precio_unitario REAL NOT NULL,
            subtotal REAL NOT NULL,
            FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
        )
    """)

    cursor.execute("SELECT COUNT(*) AS total FROM productos")
    if cursor.fetchone()["total"] == 0:
        productos = [
            ("P001", "Lámpara de escritorio", "Lámpara moderna para escritorio, ideal para estudio, lectura o trabajo.", 59.90, "40 cm de alto x 18 cm de ancho", "💡", "models/lampara.glb", [("Blanca", 10), ("Negra", 8)]),
            ("P002", "Maceta decorativa", "Maceta decorativa compacta para sala, dormitorio, oficina o escritorio.", 35.00, "22 cm de alto x 16 cm de diámetro", "🪴", "models/maceta.glb", [("Blanca", 12), ("Verde", 9)]),
            ("P003", "Parlante portátil", "Parlante portátil con diseño moderno para espacios interiores.", 89.90, "18 cm de ancho x 10 cm de alto", "🔊", "models/parlante.glb", [("Negro", 7), ("Azul", 6)]),
        ]
        for codigo, nombre, descripcion, precio, dimensiones, icono, modelo_3d, variantes in productos:
            cursor.execute(
                """INSERT INTO productos (codigo, nombre, descripcion, precio, dimensiones, icono, modelo_3d)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (codigo, nombre, descripcion, precio, dimensiones, icono, modelo_3d),
            )
            producto_id = cursor.lastrowid
            for color, stock in variantes:
                cursor.execute(
                    "INSERT INTO variantes (producto_id, color, stock) VALUES (?, ?, ?)",
                    (producto_id, color, stock),
                )

    conn.commit()
    conn.close()


def producto_a_diccionario(producto, variantes):
    return {
        "codigo": producto["codigo"],
        "nombre": producto["nombre"],
        "descripcion": producto["descripcion"],
        "precio": producto["precio"],
        "dimensiones": producto["dimensiones"],
        "icono": producto["icono"],
        "modelo3D": producto["modelo_3d"],
        "colores": [v["color"] for v in variantes],
        "variantes": [{"color": v["color"], "stock": v["stock"]} for v in variantes],
    }


@app.route("/")
def inicio():
    return jsonify({
        "mensaje": "API de AR HomeShop funcionando correctamente",
        "rutas": ["/api/productos", "/api/productos/P001", "/api/productos/P001/variantes", "/api/pedidos"],
    })


@app.route("/api/productos", methods=["GET"])
def listar_productos():
    conn = obtener_conexion()
    productos = conn.execute("SELECT * FROM productos ORDER BY codigo").fetchall()
    resultado = []
    for producto in productos:
        variantes = conn.execute("SELECT color, stock FROM variantes WHERE producto_id = ?", (producto["id"],)).fetchall()
        resultado.append(producto_a_diccionario(producto, variantes))
    conn.close()
    return jsonify(resultado)


@app.route("/api/productos/<codigo>", methods=["GET"])
def obtener_producto(codigo):
    conn = obtener_conexion()
    producto = conn.execute("SELECT * FROM productos WHERE codigo = ?", (codigo.upper(),)).fetchone()
    if producto is None:
        conn.close()
        return jsonify({"error": "Producto no encontrado"}), 404
    variantes = conn.execute("SELECT color, stock FROM variantes WHERE producto_id = ?", (producto["id"],)).fetchall()
    conn.close()
    return jsonify(producto_a_diccionario(producto, variantes))


@app.route("/api/productos/<codigo>/variantes", methods=["GET"])
def obtener_variantes(codigo):
    conn = obtener_conexion()
    producto = conn.execute("SELECT id FROM productos WHERE codigo = ?", (codigo.upper(),)).fetchone()
    if producto is None:
        conn.close()
        return jsonify({"error": "Producto no encontrado"}), 404
    variantes = conn.execute("SELECT color, stock FROM variantes WHERE producto_id = ?", (producto["id"],)).fetchall()
    conn.close()
    return jsonify([{"color": v["color"], "stock": v["stock"]} for v in variantes])


@app.route("/api/pedidos", methods=["POST"])
def crear_pedido():
    datos = request.get_json(silent=True)
    if not datos:
        return jsonify({"error": "No se recibieron datos"}), 400

    cliente = str(datos.get("cliente", "")).strip()
    correo = str(datos.get("correo", "")).strip()
    telefono = str(datos.get("telefono", "")).strip()
    direccion = str(datos.get("direccion", "")).strip()
    items = datos.get("items", [])

    if not cliente or not correo:
        return jsonify({"error": "El nombre del cliente y el correo son obligatorios"}), 400
    if not items:
        return jsonify({"error": "El pedido debe tener al menos un producto"}), 400

    conn = obtener_conexion()
    total = 0
    detalles = []

    for item in items:
        codigo = str(item.get("codigo", "")).upper()
        color = str(item.get("color", "")).strip()
        cantidad = int(item.get("cantidad", 0))
        if cantidad <= 0:
            conn.close()
            return jsonify({"error": "La cantidad debe ser mayor que cero"}), 400

        producto = conn.execute("SELECT * FROM productos WHERE codigo = ?", (codigo,)).fetchone()
        if producto is None:
            conn.close()
            return jsonify({"error": f"Producto no encontrado: {codigo}"}), 404

        variante = conn.execute(
            "SELECT * FROM variantes WHERE producto_id = ? AND color = ?",
            (producto["id"], color),
        ).fetchone()
        if variante is None:
            conn.close()
            return jsonify({"error": f"Color no válido para {codigo}: {color}"}), 400
        if variante["stock"] < cantidad:
            conn.close()
            return jsonify({"error": f"Stock insuficiente para {producto['nombre']} en color {color}"}), 400

        subtotal = producto["precio"] * cantidad
        total += subtotal
        detalles.append({
            "producto_codigo": producto["codigo"],
            "producto_nombre": producto["nombre"],
            "color": color,
            "cantidad": cantidad,
            "precio_unitario": producto["precio"],
            "subtotal": subtotal,
            "variante_id": variante["id"],
            "stock_actual": variante["stock"],
        })

    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO pedidos (cliente, correo, telefono, direccion, fecha, total, estado)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (cliente, correo, telefono, direccion, datetime.now().isoformat(timespec="seconds"), total, "Registrado"),
    )
    pedido_id = cursor.lastrowid

    for d in detalles:
        cursor.execute(
            """INSERT INTO detalle_pedido
               (pedido_id, producto_codigo, producto_nombre, color, cantidad, precio_unitario, subtotal)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (pedido_id, d["producto_codigo"], d["producto_nombre"], d["color"], d["cantidad"], d["precio_unitario"], d["subtotal"]),
        )
        cursor.execute("UPDATE variantes SET stock = ? WHERE id = ?", (d["stock_actual"] - d["cantidad"], d["variante_id"]))

    conn.commit()
    conn.close()
    return jsonify({"mensaje": "Pedido registrado correctamente", "pedido_id": pedido_id, "total": round(total, 2), "estado": "Registrado"}), 201



@app.route("/api/pedidos", methods=["GET"])
def listar_pedidos():
    conn = obtener_conexion()
    pedidos = conn.execute("""
        SELECT id, cliente, correo, fecha, total, estado
        FROM pedidos
        ORDER BY id DESC
    """).fetchall()
    conn.close()

    return jsonify([
        {
            "id": pedido["id"],
            "cliente": pedido["cliente"],
            "correo": pedido["correo"],
            "fecha": pedido["fecha"],
            "total": pedido["total"],
            "estado": pedido["estado"]
        }
        for pedido in pedidos
    ])


@app.route("/api/pedidos/<int:pedido_id>", methods=["GET"])
def consultar_pedido(pedido_id):
    conn = obtener_conexion()
    pedido = conn.execute("SELECT * FROM pedidos WHERE id = ?", (pedido_id,)).fetchone()
    if pedido is None:
        conn.close()
        return jsonify({"error": "Pedido no encontrado"}), 404
    detalles = conn.execute("SELECT * FROM detalle_pedido WHERE pedido_id = ?", (pedido_id,)).fetchall()
    conn.close()
    return jsonify({
        "id": pedido["id"],
        "cliente": pedido["cliente"],
        "correo": pedido["correo"],
        "telefono": pedido["telefono"],
        "direccion": pedido["direccion"],
        "fecha": pedido["fecha"],
        "total": pedido["total"],
        "estado": pedido["estado"],
        "items": [{
            "codigo": d["producto_codigo"],
            "nombre": d["producto_nombre"],
            "color": d["color"],
            "cantidad": d["cantidad"],
            "precio_unitario": d["precio_unitario"],
            "subtotal": d["subtotal"],
        } for d in detalles],
    })


if __name__ == "__main__":
    inicializar_bd()
    app.run(debug=True, host="127.0.0.1", port=5000)
