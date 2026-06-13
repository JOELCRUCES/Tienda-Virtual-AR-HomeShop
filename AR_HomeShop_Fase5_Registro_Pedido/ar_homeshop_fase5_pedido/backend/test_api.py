import json
import requests

BASE_URL = "http://127.0.0.1:5000"

print("Probando API de AR HomeShop...")
r = requests.get(f"{BASE_URL}/api/productos")
print("GET /api/productos")
print(json.dumps(r.json(), indent=2, ensure_ascii=False))

pedido = {
    "cliente": "Cliente Demo",
    "correo": "cliente@demo.com",
    "telefono": "999999999",
    "direccion": "Arequipa, Perú",
    "items": [{"codigo": "P001", "color": "Blanca", "cantidad": 1}],
}

r = requests.post(f"{BASE_URL}/api/pedidos", json=pedido)
print("\nPOST /api/pedidos")
print(json.dumps(r.json(), indent=2, ensure_ascii=False))
