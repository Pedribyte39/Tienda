document.addEventListener('DOMContentLoaded', () => {
    // --- ESTADO DE LA APLICACIÓN ---
    let currentUser = null;
    let products = [];
    let cart = [];

    // --- ELEMENTOS DEL DOM ---
    const navbar = document.querySelector('.navbar');
    const userGreeting = document.getElementById('userGreeting');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Controles de Tienda
    const productSearch = document.getElementById('productSearch');
    const filterBrand = document.getElementById('filterBrand');
    const filterGender = document.getElementById('filterGender');
    const filterCategory = document.getElementById('filterCategory');
    
    // Grillas de Productos
    const newProductsGrid = document.getElementById('newProductsGrid');
    const mainProductsGrid = document.getElementById('mainProductsGrid');
    const historySection = document.getElementById('view-history');
    const historyProductsGrid = document.getElementById('historyProductsGrid');

    // Modales y Carrito
    const cartBtn = document.getElementById('cartBtn');
    const closeCart = document.getElementById('closeCart');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartCount = document.getElementById('cartCount');
    const cartTotalValue = document.getElementById('cartTotalValue');
    const checkoutBtn = document.getElementById('checkoutBtn');

    const authModalOverlay = document.getElementById('authModalOverlay');
    const closeAuth = document.getElementById('closeAuth');
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    
    // Formularios Auth
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginError = document.getElementById('loginError');
    const registerError = document.getElementById('registerError');

    // --- EFECTO NAVBAR SCROLL ---
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- CARGAR ESTADO DE USUARIO ---
    function checkUserStatus() {
        return fetch('/api/user-status')
            .then(res => res.json())
            .then(data => {
                if (data.loggedIn) {
                    currentUser = data.username;
                    userGreeting.innerHTML = `<i class="fas fa-user"></i> ¡Hola, <span>${currentUser}</span>!`;
                    userGreeting.style.display = 'inline-block';
                    loginBtn.style.display = 'none';
                    logoutBtn.style.display = 'inline-block';
                    
                    // Mostrar historial
                    historySection.style.display = 'block';
                    loadHistory();
                    
                    // Cargar carrito de compras
                    loadCart();
                } else {
                    currentUser = null;
                    userGreeting.style.display = 'none';
                    loginBtn.style.display = 'inline-block';
                    logoutBtn.style.display = 'none';
                    historySection.style.display = 'none';
                    
                    // Reiniciar carrito local
                    cart = [];
                    updateCartUI();
                }
            })
            .catch(err => console.error('Error al obtener estado de usuario:', err));
    }

    // --- CARGAR PRODUCTOS ---
    function loadProducts() {
        // Cargar novedades (más nuevos)
        fetch('/api/products')
            .then(res => res.json())
            .then(allProducts => {
                products = allProducts;
                
                // Productos con isNew: true
                const newest = products.filter(p => p.isNew);
                renderProductGrid(newest, newProductsGrid);
                
                // Cargar catálogo completo (filtrado por defecto)
                fetchFilteredProducts();
            })
            .catch(err => {
                console.error('Error al cargar productos:', err);
                newProductsGrid.innerHTML = '<div class="error-msg">Error al cargar productos.</div>';
                mainProductsGrid.innerHTML = '<div class="error-msg">Error al cargar productos.</div>';
            });
    }

    // Filtros dinámicos
    function fetchFilteredProducts() {
        const search = productSearch.value;
        const brand = filterBrand.value;
        const gender = filterGender.value;
        const category = filterCategory.value;

        let url = `/api/products?brand=${brand}&gender=${gender}&category=${category}`;
        if (search) {
            url += `&search=${encodeURIComponent(search)}`;
        }

        mainProductsGrid.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Filtrando catálogo...</div>';

        fetch(url)
            .then(res => res.json())
            .then(filtered => {
                renderProductGrid(filtered, mainProductsGrid);
            })
            .catch(err => {
                console.error(err);
                mainProductsGrid.innerHTML = '<div class="error-msg">Error al filtrar catálogo.</div>';
            });
    }

    // Escuchadores de eventos para filtros
    let searchTimeout;
    productSearch.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(fetchFilteredProducts, 300); // Debounce de 300ms
    });

    filterBrand.addEventListener('change', fetchFilteredProducts);
    filterGender.addEventListener('change', fetchFilteredProducts);
    filterCategory.addEventListener('change', fetchFilteredProducts);

    // --- RENDERIZAR GRILLA ---
    function renderProductGrid(items, container) {
        container.innerHTML = '';
        if (items.length === 0) {
            container.innerHTML = '<div class="empty-products-msg">No se encontraron zapatos que coincidan con los criterios.</div>';
            return;
        }

        items.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            card.innerHTML = `
                <div class="product-img-wrap" onclick="openProductDetails(${product.id})">
                    <img src="${product.image}" alt="${product.name}">
                    ${product.isNew ? '<span class="tag">Nuevo</span>' : ''}
                </div>
                <div class="product-info">
                    <div onclick="openProductDetails(${product.id})" style="cursor:pointer;">
                        <h3>${product.name}</h3>
                        <p class="brand">${product.brand}</p>
                    </div>
                    <div class="price-row">
                        <span class="price">$${product.price.toFixed(2)}</span>
                        <button class="add-to-cart-btn" data-id="${product.id}" title="Añadir al carrito">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });

        // Registrar eventos de añadir al carrito
        const addBtns = container.querySelectorAll('.add-to-cart-btn');
        addBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                addToCart(id, btn);
            });
        });
    }

    // Abrir detalles del producto en pestaña nueva
    window.openProductDetails = function(id) {
        window.open(`details.html?id=${id}`, '_blank');
    };

    // --- HISTORIAL ---
    function loadHistory() {
        fetch('/api/history')
            .then(res => {
                if (!res.ok) throw new Error();
                return res.json();
            })
            .then(historyItems => {
                if (historyItems.length > 0) {
                    historySection.style.display = 'block';
                    renderProductGrid(historyItems, historyProductsGrid);
                } else {
                    historySection.style.display = 'none';
                }
            })
            .catch(() => {
                historySection.style.display = 'none';
            });
    }

    // --- CARRITO DE COMPRAS ---
    function loadCart() {
        fetch('/api/cart')
            .then(res => {
                if (res.status === 401) return []; // No logueado
                return res.json();
            })
            .then(cartData => {
                cart = cartData;
                updateCartUI();
            })
            .catch(err => console.error('Error al cargar carrito:', err));
    }

    function addToCart(productId, btnElement) {
        if (!currentUser) {
            // Abrir modal auth si no está logueado
            authModalOverlay.classList.add('active');
            return;
        }

        // Obtener el producto completo para usar el color/talla por defecto (primer elemento)
        const product = products.find(p => p.id === parseInt(productId));
        const color = product ? product.colors[0] : 'default';
        const size = product ? product.sizes[0] : 'default';

        fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                productId: productId,
                color: color,
                size: size,
                quantity: 1
            })
        })
        .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            cart = data.cart;
            updateCartUI();

            // Retroalimentación visual en el botón
            if (btnElement) {
                const icon = btnElement.querySelector('i');
                icon.classList.remove('fa-plus');
                icon.classList.add('fa-check');
                btnElement.style.backgroundColor = '#2a9d8f';
                setTimeout(() => {
                    icon.classList.remove('fa-check');
                    icon.classList.add('fa-plus');
                    btnElement.style.backgroundColor = '';
                }, 1000);
            }
        })
        .catch(err => {
            console.error(err);
            alert('No se pudo añadir al carrito. Intente de nuevo.');
        });
    }

    function removeFromCart(key) {
        fetch(`/api/cart/${key}`, {
            method: 'DELETE'
        })
        .then(res => res.json())
        .then(data => {
            cart = data.cart;
            updateCartUI();
        })
        .catch(err => console.error('Error al remover del carrito:', err));
    }

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;

        cartItemsContainer.innerHTML = '';

        if (!currentUser) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg"><i class="fas fa-lock" style="font-size: 2rem; margin-bottom: 10px;"></i><br>Inicia sesión para ver tu carrito</div>';
            cartTotalValue.textContent = '$0.00';
            checkoutBtn.disabled = true;
            return;
        }

        checkoutBtn.disabled = false;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg"><i class="fas fa-shopping-basket" style="font-size: 2rem; margin-bottom: 10px;"></i><br>Tu carrito está vacío</div>';
            cartTotalValue.textContent = '$0.00';
            return;
        }

        let total = 0;

        cart.forEach(item => {
            total += item.price * item.quantity;
            
            const itemHTML = `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p class="cart-item-meta">${item.color} | Talla: ${item.size}</p>
                        <span class="price">$${item.price.toFixed(2)} x ${item.quantity}</span>
                    </div>
                    <button class="remove-item" data-key="${item.key}"><i class="fas fa-trash"></i></button>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
        });

        cartTotalValue.textContent = `$${total.toFixed(2)}`;

        // Escuchadores de eliminación
        const removeBtns = cartItemsContainer.querySelectorAll('.remove-item');
        removeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const key = btn.getAttribute('data-key');
                removeFromCart(key);
            });
        });
    }

    // Checkout / Comprar
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return;

        fetch('/api/cart/checkout', { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert(data.message);
                    cartOverlay.classList.remove('active');
                    loadCart(); // Recargar carrito (estará vacío)
                } else {
                    alert(data.error || 'Error al procesar la compra.');
                }
            })
            .catch(err => {
                console.error(err);
                alert('Ocurrió un error al procesar el pago.');
            });
    });

    // Control Sidebar Carrito
    cartBtn.addEventListener('click', () => {
        cartOverlay.classList.add('active');
    });

    closeCart.addEventListener('click', () => {
        cartOverlay.classList.remove('active');
    });

    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) {
            cartOverlay.classList.remove('active');
        }
    });

    // --- AUTENTICACIÓN (LOGIN/REGISTRO) ---

    // Toggle Modal Auth
    loginBtn.addEventListener('click', () => {
        authModalOverlay.classList.add('active');
    });

    closeAuth.addEventListener('click', () => {
        authModalOverlay.classList.remove('active');
    });

    authModalOverlay.addEventListener('click', (e) => {
        if (e.target === authModalOverlay) {
            authModalOverlay.classList.remove('active');
        }
    });

    // Cambiar entre pestañas
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            authForms.forEach(f => f.classList.remove('active'));
            loginError.style.display = 'none';
            registerError.style.display = 'none';

            tab.classList.add('active');
            const targetId = tab.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Procesar Registro
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;

        registerError.style.display = 'none';
        // Validaciones cliente
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRe.test(email.toLowerCase())) {
            registerError.textContent = 'Por favor ingresa un correo electrónico válido.';
            registerError.style.display = 'block';
            return;
        }
        if (password.length < 6) {
            registerError.textContent = 'La contraseña debe tener al menos 6 caracteres.';
            registerError.style.display = 'block';
            return;
        }

        fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => { throw new Error(err.error); });
            }
            return res.json();
        })
        .then(data => {
            authModalOverlay.classList.remove('active');
            registerForm.reset();
            checkUserStatus(); // Actualizar estado de sesión
        })
        .catch(err => {
            registerError.textContent = err.message || 'Error en el registro';
            registerError.style.display = 'block';
        });
    });

    // Procesar Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        loginError.style.display = 'none';

        fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => { throw new Error(err.error); });
            }
            return res.json();
        })
        .then(data => {
            authModalOverlay.classList.remove('active');
            loginForm.reset();
            checkUserStatus(); // Actualizar estado de sesión
        })
        .catch(err => {
            loginError.textContent = err.message || 'Credenciales inválidas';
            loginError.style.display = 'block';
        });
    });

    // Cierre de Sesión
    logoutBtn.addEventListener('click', () => {
        fetch('/api/logout', { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    checkUserStatus(); // Actualizar interfaz
                }
            })
            .catch(err => console.error('Error al cerrar sesión:', err));
    });

    // Abrir modal automáticamente si la URL tiene ?auth=open
    const queryParams = new URLSearchParams(window.location.search);
    if (queryParams.get('auth') === 'open') {
        authModalOverlay.classList.add('active');
    }

    // --- INICIALIZACIÓN ---
    checkUserStatus().then(() => {
        loadProducts();
    });
});
