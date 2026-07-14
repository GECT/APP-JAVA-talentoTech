# API REST de E-commerce

Este proyecto es una API REST desarrollada con Spring Boot para gestionar las operaciones básicas de una tienda online, como el manejo de productos, categorías y carritos de compra.

## 1. Descripción del Proyecto

La API es un e-commerce, permite a un frontend interactuar con la base de datos para:

- Gestionar Productos: Crear, leer, actualizar y eliminar productos.
- Gestionar Categorías: Organizar los productos en diferentes categorías.
- Gestionar Carritos de Compra: Crear carritos, agregar o quitar productos y vaciarlos.
- Control de Stock: El stock de los productos se actualiza automáticamente al agregarlos o quitarlos del carrito.

Al iniciar, la aplicación verifica si la base de datos está vacía y, de ser así, la puebla con un conjunto de datos de ejemplo (categorías y productos) para facilitar las pruebas.

## 2. Tecnologías Utilizadas

- Java 17
- Spring Boot 3
- Spring Web: Para la creación de controladores REST.
- Spring Data JPA: Para la persistencia de datos.
- Hibernate: Como implementación de JPA.
- MySQL: Como motor de base de datos.
- Maven: Para la gestión de dependencias y construcción del proyecto.

## 3. Instrucciones para Ejecutar la Aplicación

Sigue estos pasos para levantar el proyecto en tu entorno local.

### Requisitos Previos

- JDK 17 o una versión superior.
- Maven instalado y configurado en tu sistema.
- Un servidor de **MySQL** en ejecución (puedes usar XAMPP, WAMP, Docker, etc.).

### Pasos

1.  Clonar el Repositorio
    ```bash
    git clone <URL_DEL_REPOSITORIO>
    cd ecomerce
    ```

2.  Configurar la Base de Datos
    - Asegúrate de que tu servidor MySQL esté corriendo.
    - Crea una nueva base de datos con el nombre `ecommerce`.
      ```sql
      CREATE DATABASE ecommerce;
      ```
    - La configuración de la conexión se encuentra en `src/main/resources/application.properties`. Por defecto, está configurada para conectarse a un servidor local (`localhost:3306`) con el usuario `root` y sin contraseña, lo cual es común en instalaciones de XAMPP. Si tu configuración es diferente, ajusta las siguientes propiedades:
      ```properties
      spring.datasource.url=jdbc:mysql://localhost:3306/ecommerce
      spring.datasource.username=tu_usuario
      spring.datasource.password=tu_contraseña
      ```

3.  Ejecutar la Aplicación
    - Abre una terminal en la raíz del proyecto.
    - Ejecuta el siguiente comando de Maven para compilar y levantar la aplicación:
      ```bash
      mvn spring-boot:run
      ```
    - Una vez que la aplicación se inicie correctamente, el servidor estará escuchando en el puerto `8080`.
    
    
    
    
    
    # Pruebas — Proyecto Final

## Thunder Client

## Bloque 1 — @ControllerAdvice

**POST** `http://localhost:8080/productos`  
Body → nombre vacío:
```json
{
  "nombre": "",
  "precio": 100,
  "stock": 10,
  "categoria": { "id": 1 }
}
```
Resultado: `400 Bad Request`
```json
{
  "nombre": "El nombre del producto no puede estar vacío"
}
```

---

**POST** `http://localhost:8080/productos`  
Body → varios campos inválidos a la vez:
```json
{
  "nombre": "",
  "precio": -50,
  "stock": -1,
  "categoria": { "id": 1 }
}
```
Resultado: `400 Bad Request`
```json
{
  "nombre": "El nombre del producto no puede estar vacío",
  "precio": "El precio debe ser mayor que cero",
  "stock": "El stock no puede ser negativo"
}
```

---

**GET** `http://localhost:8080/productos/999`  
Resultado: `404 Not Found`
```
No se encontró un producto con id 999
```

---

**GET** `http://localhost:8080/productos/categoria/ropa`  
Resultado: productos de "Ropa masculina" y "Ropa femenina"

**GET** `http://localhost:8080/productos/categoria/ROPA`  
Resultado: mismo resultado — `IgnoreCase` no distingue mayúsculas

---

## Bloque 2 — Carrito

**POST** `http://localhost:8080/carritos`  
Sin body.  
Resultado: `201 Created`
```json
{
  "id": 1,
  "productos": []
}
```

---

**POST** `http://localhost:8080/carritos/1/productos/1`  
Sin body.  
Resultado: `200 OK` con el producto adentro del carrito.

---

**GET** `http://localhost:8080/productos/1`  
Resultado: el campo `stock` bajó en 1.

---

**POST** `http://localhost:8080/carritos/1/productos/1`  
Sin body — agregar el mismo producto por segunda vez.  
**GET** `http://localhost:8080/carritos/1`  
Resultado: el mismo producto aparece dos veces.

> Limitación de `@ManyToMany` directo: no tenemos un campo `cantidad`. En un sistema real se usaría una entidad intermedia `CarritoProducto` con ese campo.

---

## Bloque 3 — Stock insuficiente

Primero llevar el stock a 0:

**PUT** `http://localhost:8080/productos/2`
```json
{
  "nombre": "Camiseta slim fit manga larga",
  "precio": 22.30,
  "stock": 0,
  "categoria": { "id": 1 }
}
```

Luego intentar agregarlo al carrito:

**POST** `http://localhost:8080/carritos/1/productos/2`  
Sin body.  
Resultado: `400 Bad Request`
```
El producto "Camiseta slim fit manga larga" no tiene stock disponible.
```

---

## Bloque 4 — Vaciar y eliminar carrito

**DELETE** `http://localhost:8080/carritos/1/vaciar`  
Resultado: `200 OK` con `"productos": []`

---

**DELETE** `http://localhost:8080/carritos/1`  
Resultado: `200 OK`

**GET** `http://localhost:8080/carritos/1`  
Resultado: `404 Not Found`
```
No se encontró un carrito con id 1
```

