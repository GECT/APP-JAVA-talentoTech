document.addEventListener("DOMContentLoaded", () => {
    const productosContainer = document.getElementById("productos-container");
    const categoriaSelect = document.getElementById("categoria-select");
    const carritoBtn = document.getElementById("carrito-btn");
    const carritoContador = document.getElementById("carrito-contador");
    const modal = document.getElementById("carrito-modal");
    const cerrarModalBtn = document.getElementById("cerrar-modal");
    const carritoItemsContainer = document.getElementById("carrito-items");
    const carritoTotalPrecio = document.getElementById("carrito-total-precio");
    const vaciarCarritoBtn = document.getElementById("vaciar-carrito-btn");
    const stockModal = document.getElementById("stock-modal");
    const cerrarStockModalBtn = document.getElementById("cerrar-stock-modal");
    const guardarStockBtn = document.getElementById("guardar-stock-btn");
    const stockInput = document.getElementById("stock-input");
    const stockProductoIdInput = document.getElementById("stock-producto-id");
    const manageCategoriesBtn = document.getElementById("manage-categories-btn");
    const categoryModal = document.getElementById("category-modal");
    const cerrarCategoryModalBtn = document.getElementById("cerrar-category-modal");
    const createCategoryBtn = document.getElementById("create-category-btn");
    const categoryListContainer = document.getElementById("category-list-container");

    const createProductBtn = document.getElementById("create-product-btn");
    const productModal = document.getElementById("product-modal");
    const cerrarProductModalBtn = document.getElementById("cerrar-product-modal");
    const productForm = document.getElementById("product-form");
    const productModalTitle = document.getElementById("product-modal-title");
    const productIdInput = document.getElementById("product-id");

    let todosLosProductos = []; // Guardamos todos los productos aquí

    // Función para renderizar los productos en el DOM
    const renderizarProductos = (productos) => {
        productosContainer.innerHTML = ""; // Limpiamos el contenedor

        if (productos.length === 0) {
            productosContainer.innerHTML = "<p>No hay productos que coincidan con el filtro.</p>";
            return;
        }

        productos.forEach(producto => {
            const productoCard = document.createElement("div");
            productoCard.classList.add("producto-card");
            // Guardamos el ID del producto en el elemento para usarlo después
            productoCard.dataset.productoId = producto.id;

            const precioFormateado = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(producto.precio);

            productoCard.innerHTML = `
                <img src="${producto.imagenUrl || 'https://via.placeholder.com/250'}" alt="Imagen de ${producto.nombre}">
                <div class="producto-info">
                    <h2>${producto.nombre || 'Nombre no disponible'}</h2>
                    <p class="producto-stock">Stock disponible: ${producto.stock ?? 'N/A'}</p>
                    <p class="producto-precio">${producto.precio ? precioFormateado : 'Precio no disponible'}</p>
                </div>
                <div class="producto-acciones">
                    <button class="btn-agregar" ${producto.stock > 0 ? '' : 'disabled'}>${producto.stock > 0 ? 'Añadir al carrito' : 'Sin Stock'}</button>
                    <button class="btn-edit-stock btn-accion">Editar Stock</button>
                    <button class="btn-edit-product btn-accion">Editar</button>
                </div>
            `;
            productosContainer.appendChild(productoCard);
        });
    };

    // Función para popular el selector de categorías
    const popularCategorias = async () => {
        // Ahora obtenemos las categorías desde su propio endpoint
        try {
            const response = await fetch('http://localhost:8080/categorias');
            if (!response.ok) throw new Error('No se pudieron cargar las categorías.');
            const categorias = await response.json();

            renderizarDropdownCategorias(categorias);
        } catch (error) {
            console.error(error);
        }
    };

    const renderizarDropdownCategorias = (categorias) => {
        categoriaSelect.innerHTML = '<option value="todas">Todas</option>'; // Opción por defecto
        categorias.forEach(categoria => {
            const option = document.createElement("option");
            option.value = categoria.nombre;
            option.dataset.id = categoria.id; // Guardamos el ID para usarlo después
            option.textContent = categoria.nombre;
            categoriaSelect.appendChild(option);
        });
    };

    // Event listener para el cambio de categoría
    categoriaSelect.addEventListener("change", (e) => {
        const categoriaSeleccionada = e.target.value;
        if (categoriaSeleccionada === "todas") {
            renderizarProductos(todosLosProductos);
        } else {
            // Filtramos usando la propiedad 'nombre' del objeto categoría
            const productosFiltrados = todosLosProductos.filter(p => p.categoria?.nombre === categoriaSeleccionada);
            renderizarProductos(productosFiltrados);
        }
    });

    // --- LÓGICA DEL CARRITO ---

    // Event listener para los botones "Añadir al carrito"
    productosContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-agregar')) {
            const productoId = e.target.closest('.producto-card').dataset.productoId; // Usamos .closest para asegurar que encontramos el producto-card
            agregarProducto(productoId);
        } else if (e.target.classList.contains('btn-edit-stock')) {
            const productoId = e.target.closest('.producto-card').dataset.productoId;
            abrirModalStock(productoId);
        } else if (e.target.classList.contains('btn-edit-product')) {
            const productoId = e.target.closest('.producto-card').dataset.productoId;
            abrirModalEditarProducto(productoId);
        }
    });

    // Función para obtener el ID del carrito desde localStorage o crear uno nuevo.
    const obtenerOCrearCarritoId = async () => {
        let carritoId = localStorage.getItem('carritoId');
        if (carritoId) {
            return carritoId;
        } else {
            try {
                // Usamos el nuevo endpoint para crear un carrito
                const response = await fetch('http://localhost:8080/carritos', { method: 'POST' });
                if (!response.ok) throw new Error('No se pudo crear el carrito.');
                const nuevoCarrito = await response.json();
                localStorage.setItem('carritoId', nuevoCarrito.id);
                return nuevoCarrito.id;
            } catch (error) {
                console.error("Error crítico al crear el carrito:", error);
                productosContainer.innerHTML = `<p>No se pudo inicializar el carrito. Intenta recargar la página.</p>`;
                return null;
            }
        }
    };

    // Función para agregar un producto al carrito
    const agregarProducto = async (productoId) => {
        const carritoId = await obtenerOCrearCarritoId();
        if (!carritoId) return; // Detener si no se pudo obtener un ID de carrito
        // El endpoint del backend es: /carritos/{carritoId}/productos/{productoId}
        fetch(`http://localhost:8080/carritos/${carritoId}/productos/${productoId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
            // No se necesita 'body' porque los IDs ya van en la URL.
        })
        .then(response => {
            if (!response.ok) throw new Error('No se pudo agregar el producto.');
            // Actualizamos el stock en el front-end
            const productoIndex = todosLosProductos.findIndex(p => p.id == productoId);
            if (productoIndex !== -1) {
                todosLosProductos[productoIndex].stock--;
            }
            return response.json(); // Pasamos la respuesta del carrito
        })
        .then(carrito => {
            console.log('Producto agregado. Respuesta del carrito:', carrito);
            // Damos una pequeña respuesta visual al usuario
            const contadorElem = document.getElementById('carrito-contador');
            contadorElem.style.transform = 'scale(1.5)';
            setTimeout(() => contadorElem.style.transform = 'scale(1)', 200);
            actualizarContadorCarrito(); // Actualizamos el contador
            // Volvemos a renderizar los productos para que se vea el cambio de stock
            renderizarProductos(todosLosProductos.filter(p => categoriaSelect.value === 'todas' || p.categoria?.nombre === categoriaSelect.value));
        })
        .catch(error => {
            console.error("Error al agregar al carrito:", error);
            alert("No se pudo agregar el producto. Es posible que no haya stock.");
        });
    };

    // Función para mostrar el carrito
    const mostrarCarrito = async () => {
        const carritoId = await obtenerOCrearCarritoId();
        if (!carritoId) return;
        fetch(`http://localhost:8080/carritos/${carritoId}`)
            .then(response => response.json())
            .then(carrito => {
                carritoItemsContainer.innerHTML = ''; // Limpiar vista previa                
                if (!carrito.productos || carrito.productos.length === 0) { // CAMBIO: de 'items' a 'productos'
                    carritoItemsContainer.innerHTML = '<p>Tu carrito está vacío.</p>';
                    vaciarCarritoBtn.style.display = 'none'; // Ocultar botón si el carrito está vacío
                } else {
                    vaciarCarritoBtn.style.display = 'inline-block'; // Mostrar botón
                    carrito.productos.forEach(item => { // CAMBIO: de 'items' a 'productos'
                        // Guardamos el ID del producto en el elemento para poder eliminarlo
                        const itemHTML = `
                            <div class="carrito-item" data-producto-id="${item.producto.id}">
                                <img src="${item.producto.imagenUrl || 'https://via.placeholder.com/50'}" alt="${item.producto.nombre}">
                                <div class="carrito-item-info">
                                    <strong>${item.producto.nombre}</strong>
                                    <p>Cantidad: ${item.cantidad}</p>
                                </div>
                                <div class="carrito-item-controles">
                                    <span>${new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(item.producto.precio * item.cantidad)}</span>
                                    <button class="btn-eliminar-item">&times;</button>
                                </div>
                            </div>
                        `;
                        carritoItemsContainer.innerHTML += itemHTML;
                    });
                }

                // Calculamos el total en el front-end
                const totalCalculado = carrito.productos?.reduce((total, item) => {
                    return total + (item.producto.precio * item.cantidad);
                }, 0) || 0;

                carritoTotalPrecio.textContent = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(totalCalculado);
                modal.style.display = 'block';
            })
            .catch(error => console.error("Error al obtener el carrito:", error));
    };

    // Función para eliminar un producto del carrito
    const eliminarProducto = async (productoId) => {
        const carritoId = await obtenerOCrearCarritoId();
        if (!carritoId) return;
        // *** ASUNCIÓN IMPORTANTE ***
        // Asumo que tu endpoint para eliminar un producto es DELETE /carritos/{carritoId}/productos/{productoId}
        // Si es diferente, por favor, ajústalo aquí.
        fetch(`http://localhost:8080/carritos/${carritoId}/productos/${productoId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) throw new Error('No se pudo eliminar el producto.');
            // Volvemos a renderizar el carrito para que se actualice la vista
            mostrarCarrito();
            actualizarContadorCarrito();
        })
        .catch(error => console.error("Error al eliminar producto:", error));
    };

    // Función para vaciar todo el carrito
    const vaciarCarrito = async () => {
        const carritoId = await obtenerOCrearCarritoId();
        if (!carritoId) return;
        // Usamos el endpoint que nos proporcionaste: DELETE /carritos/{id}/vaciar
        fetch(`http://localhost:8080/carritos/${carritoId}/vaciar`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) throw new Error('No se pudo vaciar el carrito.');
            // Actualizamos la vista
            mostrarCarrito();
            actualizarContadorCarrito();
        })
        .catch(error => console.error("Error al vaciar el carrito:", error));
    };

    // Event listener para los botones de eliminar item en el modal
    carritoItemsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-eliminar-item')) {
            const productoId = e.target.closest('.carrito-item').dataset.productoId;
            eliminarProducto(productoId);
        }
    });

    // Event listener para el botón de vaciar carrito
    vaciarCarritoBtn.addEventListener('click', vaciarCarrito);

    // Función para actualizar el contador del ícono del carrito
    const actualizarContadorCarrito = async () => {
        const carritoId = await obtenerOCrearCarritoId();
        if (!carritoId) return;
        fetch(`http://localhost:8080/carritos/${carritoId}`) // Aseguramos que se use el endpoint correcto
            .then(response => response.json())
            .then(carrito => {
                const totalItems = carrito.productos?.reduce((sum, item) => sum + item.cantidad, 0) || 0; // CAMBIO: de 'items' a 'productos'
                carritoContador.textContent = totalItems;
            })
            .catch(error => console.error("Error al actualizar contador:", error));
    };

    // Event listeners para abrir y cerrar el modal
    carritoBtn.addEventListener('click', mostrarCarrito);
    cerrarModalBtn.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target == modal) {
            modal.style.display = 'none';
        }
    });

    // --- LÓGICA DE EDICIÓN DE STOCK ---

    const abrirModalStock = (productoId) => {
        const producto = todosLosProductos.find(p => p.id == productoId);
        if (producto) {
            stockProductoIdInput.value = producto.id;
            stockInput.value = producto.stock;
            stockModal.style.display = 'block';
        }
    };

    const cerrarModalStock = () => {
        stockModal.style.display = 'none';
    };

    const guardarStock = async () => {
        const productoId = stockProductoIdInput.value;
        const nuevoStock = parseInt(stockInput.value, 10);

        if (isNaN(nuevoStock) || nuevoStock < 0) {
            alert("Por favor, introduce un número de stock válido.");
            return;
        }

        try {
            // **ASUNCIÓN**: El endpoint para actualizar stock es PUT /productos/{id}/stock
            const response = await fetch(`http://localhost:8080/productos/${productoId}/stock`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stock: nuevoStock })
            });

            if (!response.ok) {
                throw new Error('No se pudo actualizar el stock.');
            }

            const productoActualizado = await response.json();

            // Actualizar el producto en nuestra lista local
            const index = todosLosProductos.findIndex(p => p.id == productoId);
            if (index !== -1) {
                todosLosProductos[index] = productoActualizado;
            }

            // Volver a renderizar para mostrar los cambios
            renderizarProductos(todosLosProductos.filter(p => categoriaSelect.value === 'todas' || p.categoria?.nombre === categoriaSelect.value));
            cerrarModalStock();

        } catch (error) {
            console.error("Error al guardar el stock:", error);
            alert("Ocurrió un error al guardar el stock.");
        }
    };

    guardarStockBtn.addEventListener('click', guardarStock);
    cerrarStockModalBtn.addEventListener('click', cerrarModalStock);

    // --- LÓGICA DE GESTIÓN DE CATEGORÍAS ---

    const renderizarListaCategorias = (categorias) => {
        categoryListContainer.innerHTML = "";
        if (categorias.length === 0) {
            categoryListContainer.innerHTML = "<p>No hay categorías creadas.</p>";
            return;
        }
        categorias.forEach(cat => {
            const item = document.createElement('div');
            item.className = 'category-list-item';
            item.innerHTML = `
                <span>${cat.nombre}</span>
                <button class="btn-delete-category" data-id="${cat.id}">❌</button>
            `;
            categoryListContainer.appendChild(item);
        });
    };

    const abrirModalCategorias = async () => {
        try {
            const response = await fetch('http://localhost:8080/categorias');
            if (!response.ok) throw new Error('No se pudieron cargar las categorías.');
            const categorias = await response.json();
            renderizarListaCategorias(categorias);
            categoryModal.style.display = 'block';
        } catch (error) {
            console.error(error);
            alert('Error al cargar las categorías.');
        }
    };

    const crearCategoria = async () => {
        const newCategoryNameInput = document.getElementById('new-category-name');
        const nombre = newCategoryNameInput.value.trim();
        if (!nombre) {
            alert('El nombre de la categoría no puede estar vacío.');
            return;
        }

        try {
            const response = await fetch('http://localhost:8080/categorias', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre })
            });
            if (!response.ok) throw new Error('No se pudo crear la categoría.');
            
            newCategoryNameInput.value = ''; // Limpiar input
            abrirModalCategorias(); // Recargar la lista en el modal
            popularCategorias(); // Recargar el dropdown principal
        } catch (error) {
            console.error(error);
            alert('Error al crear la categoría.');
        }
    };

    const eliminarCategoria = async (id) => {
        if (!confirm('¿Estás seguro de que quieres eliminar esta categoría?')) return;

        try {
            const response = await fetch(`http://localhost:8080/categorias/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('No se pudo eliminar la categoría.');

            abrirModalCategorias(); // Recargar la lista en el modal
            popularCategorias(); // Recargar el dropdown principal
        } catch (error) {
            console.error(error);
            alert('Error al eliminar la categoría.');
        }
    };

    manageCategoriesBtn.addEventListener('click', abrirModalCategorias);
    cerrarCategoryModalBtn.addEventListener('click', () => categoryModal.style.display = 'none');
    createCategoryBtn.addEventListener('click', crearCategoria);
    categoryListContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-delete-category')) {
            eliminarCategoria(e.target.dataset.id);
        }
    });

    // --- LÓGICA DE CREACIÓN DE PRODUCTOS ---

    // Se reutiliza para CREAR
    const abrirModalProducto = async () => {
        productForm.reset(); // Limpiar el formulario
        const productCategorySelect = document.getElementById('product-category');
        productCategorySelect.innerHTML = '<option value="">Selecciona una categoría</option>';

        try {
            const response = await fetch('http://localhost:8080/categorias');
            productModalTitle.textContent = "Crear Nuevo Producto";
            document.getElementById('save-product-btn').textContent = "Guardar Producto";
            productIdInput.value = ""; // Asegurarse de que no hay ID
            if (!response.ok) throw new Error('No se pudieron cargar las categorías.');
            const categorias = await response.json();

            categorias.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.id; // El valor será el ID de la categoría
                option.textContent = cat.nombre;
                productCategorySelect.appendChild(option);
            });

            productModal.style.display = 'block';
        } catch (error) {
            console.error(error);
            alert('Error al preparar el formulario de producto.');
        }
    };

    // Nueva función para EDITAR
    const abrirModalEditarProducto = async (productoId) => {
        await abrirModalProducto(); // Reutilizamos la función para poblar categorías

        const producto = todosLosProductos.find(p => p.id == productoId);
        if (!producto) {
            alert('Producto no encontrado.');
            return;
        }

        productModalTitle.textContent = "Editar Producto";
        document.getElementById('save-product-btn').textContent = "Guardar Cambios";

        // Poblar el formulario con los datos del producto
        productIdInput.value = producto.id;
        document.getElementById('product-name').value = producto.nombre;
        document.getElementById('product-price').value = producto.precio;
        document.getElementById('product-stock').value = producto.stock;
        document.getElementById('product-image').value = producto.imagenUrl;
        
        // Seleccionar la categoría correcta en el dropdown
        if (producto.categoria) {
            document.getElementById('product-category').value = producto.categoria.id;
        }
    };

    const guardarProducto = async (e) => {
        e.preventDefault(); // Evitar que el formulario se envíe de la forma tradicional

        const productoId = productIdInput.value;
        const isEditing = !!productoId;

        const nombre = document.getElementById('product-name').value;
        const precio = parseFloat(document.getElementById('product-price').value);
        const stock = parseInt(document.getElementById('product-stock').value, 10);
        const imagenUrl = document.getElementById('product-image').value;
        const categoriaId = document.getElementById('product-category').value;

        if (!nombre || isNaN(precio) || isNaN(stock) || !categoriaId) {
            alert('Por favor, completa todos los campos obligatorios.');
            return;
        }

        const datosProducto = {
            nombre,
            precio,
            stock,
            imagenUrl,
            categoria: { id: parseInt(categoriaId, 10) } // El backend espera un objeto categoría con su ID
        };

        const url = isEditing ? `http://localhost:8080/productos/${productoId}` : 'http://localhost:8080/productos';
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datosProducto)
            });

            if (!response.ok) throw new Error(isEditing ? 'No se pudo actualizar el producto.' : 'No se pudo crear el producto.');

            productModal.style.display = 'none';
            await inicializarTienda(); // Recargar toda la tienda para ver el nuevo producto
        } catch (error) {
            console.error('Error al guardar el producto:', error);
            alert('Ocurrió un error al guardar el producto.');
        }
    };

    createProductBtn.addEventListener('click', abrirModalProducto);
    cerrarProductModalBtn.addEventListener('click', () => productModal.style.display = 'none');
    productForm.addEventListener('submit', guardarProducto);

    // Función de inicialización para cargar todo al inicio
    const inicializarTienda = async () => {
        try {
            const response = await fetch("http://localhost:8080/productos");
            if (!response.ok) {
                throw new Error(`Error de red: ${response.status}`);
            }
            const productos = await response.json();
            
            todosLosProductos = productos;
            renderizarProductos(todosLosProductos);
            await popularCategorias();
            
            // Una vez que la tienda está lista, actualizamos el contador del carrito.
            await actualizarContadorCarrito();
        } catch (error) {
             console.error("Error al inicializar la tienda:", error);
             productosContainer.innerHTML = `<p>Ocurrió un error al cargar los productos. Revisa la consola para más detalles.</p>`;
        }
    };

    // Arrancamos la aplicación
    inicializarTienda();
});
