document.addEventListener('DOMContentLoaded', () => {
    // Obtener parámetros de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    const detailContainer = document.getElementById('productDetailContainer');
    const userGreeting = document.getElementById('userGreeting');

    let currentUser = null;
    let selectedColor = '';
    let selectedSize = '';
    let quantity = 1;

    if (!productId) {
        detailContainer.innerHTML = `
            <div class="error-msg-container">
                <i class="fas fa-exclamation-triangle"></i>
                <h2>Producto no especificado</h2>
                <p>Por favor regresa a la tienda principal y selecciona un zapato.</p>
                <a href="index.html" class="btn primary-btn">Ir a la Tienda</a>
            </div>
        `;
        return;
    }

    // Verificar estado de sesión
    fetch('/api/user-status')
        .then(res => res.json())
        .then(data => {
            if (data.loggedIn) {
                currentUser = data.username;
                userGreeting.textContent = `¡Hola, ${currentUser}!`;
                userGreeting.style.display = 'inline-block';
            }
            // Después de verificar sesión, cargar el producto
            loadProductDetails();
        })
        .catch(err => {
            console.error('Error al obtener estado de sesión:', err);
            loadProductDetails();
        });

    function loadProductDetails() {
        fetch(`/api/products/${productId}`)
            .then(res => {
                if (!res.ok) throw new Error('Producto no encontrado');
                return res.json();
            })
            .then(product => {
                // Registrar en el historial si el usuario está logueado
                if (currentUser) {
                    addToHistory(product.id);
                }

                // Inicializar opciones por defecto
                selectedColor = product.colors[0];
                selectedSize = product.sizes[0];

                renderProduct(product);
            })
            .catch(err => {
                detailContainer.innerHTML = `
                    <div class="error-msg-container">
                        <i class="fas fa-search"></i>
                        <h2>Producto no encontrado</h2>
                        <p>El zapato solicitado no existe en nuestro catálogo actual.</p>
                        <a href="index.html" class="btn primary-btn">Regresar a la Tienda</a>
                    </div>
                `;
            });
    }

    function addToHistory(id) {
        fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: id })
        })
        .then(res => res.json())
        .then(data => console.log('Registrado en historial:', data))
        .catch(err => console.error('Error al guardar historial:', err));
    }

    function renderProduct(product) {
        // Generar colores HTML
        const colorsHTML = product.colors.map((color, index) => {
            // Asignar colores CSS aproximados para los botones
            const colorMap = {
                'Negro': '#111111',
                'Rojo': '#e63946',
                'Azul': '#457b9d',
                'Gris': '#8d99ae',
                'Blanco': '#f8f9fa',
                'Azul Marino': '#1d3557',
                'Verde': '#2a9d8f',
                'Rosa': '#ffb5a7',
                'Rosa Pastel': '#ffccd5',
                'Nude': '#e0b1cb',
                'Amarillo': '#e9c46a'
            };
            const hex = colorMap[color] || '#4a4a4a';
            const isActive = index === 0 ? 'active' : '';
            return `<button class="color-dot ${isActive}" data-color="${color}" style="background-color: ${hex}; border: 2px solid ${color === 'Blanco' ? '#ddd' : hex}" title="${color}"></button>`;
        }).join('');

        // Generar tallas HTML
        const sizesHTML = product.sizes.map((size, index) => {
            const isActive = index === 0 ? 'active' : '';
            return `<button class="size-btn ${isActive}" data-size="${size}">${size}</button>`;
        }).join('');

        const detailsHTML = `
            <div class="detail-img-card glass-effect">
                <span class="detail-gender">${product.gender.toUpperCase()}</span>
                <img src="${product.image}" alt="${product.name}" class="product-detail-img">
            </div>
            
            <div class="detail-info-card">
                <span class="detail-brand">${product.brand}</span>
                <h1 class="detail-title">${product.name}</h1>
                <p class="detail-category">${product.category.toUpperCase()}</p>
                <div class="detail-price">$${product.price.toFixed(2)}</div>
                
                <hr class="divider">
                
                <p class="detail-description">${product.description}</p>
                
                <div class="selector-section">
                    <h3>Selecciona Color: <span id="colorNameLabel">${selectedColor}</span></h3>
                    <div class="color-selector">
                        ${colorsHTML}
                    </div>
                </div>
                
                <div class="selector-section">
                    <h3>Selecciona Talla (EUR):</h3>
                    <div class="size-selector">
                        ${sizesHTML}
                    </div>
                </div>
                
                <div class="purchase-section">
                    <div class="qty-selector">
                        <button id="qtyMinus" class="qty-btn"><i class="fas fa-minus"></i></button>
                        <span id="qtyVal">${quantity}</span>
                        <button id="qtyPlus" class="qty-btn"><i class="fas fa-plus"></i></button>
                    </div>
                    <button id="addToCartBtn" class="btn primary-btn large-btn flex-grow">
                        <i class="fas fa-shopping-cart"></i> Añadir al Carrito
                    </button>
                </div>
                
                <div class="shipping-card glass-effect">
                    <div class="shipping-icon"><i class="fas fa-truck-fast"></i></div>
                    <div class="shipping-text">
                        <h4>Detalles del Envío</h4>
                        <p>${product.shippingDetails}</p>
                    </div>
                </div>
            </div>
        `;

        detailContainer.innerHTML = detailsHTML;

        // --- Event Listeners del Producto ---

        // Selección de Color
        const colorDots = detailContainer.querySelectorAll('.color-dot');
        colorDots.forEach(dot => {
            dot.addEventListener('click', () => {
                colorDots.forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
                selectedColor = dot.getAttribute('data-color');
                document.getElementById('colorNameLabel').textContent = selectedColor;
            });
        });

        // Selección de Talla
        const sizeBtns = detailContainer.querySelectorAll('.size-btn');
        sizeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                sizeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                selectedSize = btn.getAttribute('data-size');
            });
        });

        // Control de cantidad
        const qtyMinus = document.getElementById('qtyMinus');
        const qtyPlus = document.getElementById('qtyPlus');
        const qtyVal = document.getElementById('qtyVal');

        qtyMinus.addEventListener('click', () => {
            if (quantity > 1) {
                quantity--;
                qtyVal.textContent = quantity;
            }
        });

        qtyPlus.addEventListener('click', () => {
            if (quantity < 10) {
                quantity++;
                qtyVal.textContent = quantity;
            }
        });

        // Añadir al Carrito
        const cartBtn = document.getElementById('addToCartBtn');
        cartBtn.addEventListener('click', () => {
            if (!currentUser) {
                const wantToRedirect = confirm('¡Inicio de sesión requerido!\n\nDebes iniciar sesión o registrarte para usar el carrito de compras. ¿Deseas ir al inicio a iniciar sesión?');
                if (wantToRedirect) {
                    window.location.href = 'index.html?auth=open';
                }
                return;
            }

            // Llamar a la API para guardar en el carrito
            fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId: product.id,
                    color: selectedColor,
                    size: selectedSize,
                    quantity: quantity
                })
            })
            .then(res => {
                if (!res.ok) throw new Error('Error al añadir al carrito');
                return res.json();
            })
            .then(data => {
                // Retroalimentación visual
                const originalContent = cartBtn.innerHTML;
                cartBtn.style.backgroundColor = '#2a9d8f';
                cartBtn.innerHTML = '<i class="fas fa-check"></i> ¡Añadido con éxito!';
                
                setTimeout(() => {
                    cartBtn.style.backgroundColor = '';
                    cartBtn.innerHTML = originalContent;
                    
                    const goToCart = confirm('¡Producto añadido al carrito!\n\n¿Quieres volver a la tienda para revisar tu carrito de compras?');
                    if (goToCart) {
                        window.location.href = 'index.html';
                    }
                }, 1000);
            })
            .catch(err => {
                console.error(err);
                alert('No se pudo agregar el calzado al carrito. Inténtelo de nuevo.');
            });
        });
    }
});
