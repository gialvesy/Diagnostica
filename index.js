// DOM Elements
const screens = {
    login: document.getElementById('login-screen'),
    main: document.getElementById('main-screen'),
    register: document.getElementById('register-screen'),
    stock: document.getElementById('stock-screen')
};

// Navegação
function showScreen(screenId) {
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    screens[screenId].classList.remove('hidden');
}

// Login Logic
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const userVal = document.getElementById('username').value;
    const passVal = document.getElementById('password').value;
    const errorEl = document.getElementById('login-error');

    const users = Storage.get('users');
    const user = users.find(u => u.username === userVal && u.password === passVal);

    if (user) {
        Storage.saveUser(user);
        document.getElementById('logged-user-name').textContent = user.name;
        showScreen('main');
    } else {
        errorEl.textContent = "Usuário ou senha inválidos!";
        setTimeout(() => { errorEl.textContent = ""; }, 3000);
    }
});

document.getElementById('logout-btn').addEventListener('click', () => {
    Storage.logout();
    showScreen('login');
});

// Main Menu Navigation
document.getElementById('go-to-register').addEventListener('click', () => {
    renderProducts();
    showScreen('register');
});

document.getElementById('go-to-stock').addEventListener('click', () => {
    renderStockOptions();
    renderHistory();
    showScreen('stock');
});

document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', () => showScreen('main'));
});

// Product Registration Logic
function renderProducts(filter = '') {
    const list = document.getElementById('products-list');
    const products = ProductService.list(filter);
    list.innerHTML = '';

    products.forEach(p => {
        const tr = document.createElement('tr');
        const isLow = p.current < p.min;
        tr.innerHTML = `
            <td>${p.name}</td>
            <td>${p.type}</td>
            <td>${p.min}</td>
            <td class="${isLow ? 'alert-min' : ''}">${p.current}</td>
            <td>
                <button onclick="editProduct(${p.id})" class="btn-secondary">Editar</button>
                <button onclick="deleteProduct(${p.id})" class="btn-danger">Excluir</button>
            </td>
        `;
        list.appendChild(tr);
    });
}

document.getElementById('btn-search').addEventListener('click', () => {
    const term = document.getElementById('search-product').value;
    renderProducts(term);
});

const modal = document.getElementById('product-modal');
document.getElementById('open-add-modal').addEventListener('click', () => {
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';
    document.getElementById('modal-title').textContent = 'Novo Produto';
    modal.classList.remove('hidden');
});

document.getElementById('close-modal').addEventListener('click', () => modal.classList.add('hidden'));

document.getElementById('product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const product = {
        id: document.getElementById('product-id').value,
        name: document.getElementById('prod-name').value,
        type: document.getElementById('prod-type').value,
        min: parseInt(document.getElementById('prod-min').value),
        initial: parseInt(document.getElementById('prod-initial').value)
    };

    if (!product.name || !product.type || isNaN(product.min)) {
        alert("Preencha todos os campos corretamente!");
        return;
    }

    ProductService.save(product);
    modal.classList.add('hidden');
    renderProducts();
});

window.editProduct = (id) => {
    const p = ProductService.list().find(prod => prod.id == id);
    document.getElementById('product-id').value = p.id;
    document.getElementById('prod-name').value = p.name;
    document.getElementById('prod-type').value = p.type;
    document.getElementById('prod-min').value = p.min;
    document.getElementById('prod-initial').value = p.current;
    document.getElementById('prod-initial').disabled = true; // Não muda estoque inicial na edição
    document.getElementById('modal-title').textContent = 'Editar Produto';
    modal.classList.remove('hidden');
};

window.deleteProduct = (id) => {
    if (confirm("Deseja realmente excluir este produto?")) {
        ProductService.delete(id);
        renderProducts();
    }
};

// Stock Management Logic
function renderStockOptions() {
    const select = document.getElementById('stock-product');
    const products = ProductService.list().sort((a, b) => a.name.localeCompare(b.name));
    select.innerHTML = '<option value="">Selecione um produto</option>';
    products.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        select.appendChild(opt);
    });
}

function renderHistory() {
    const list = document.getElementById('history-list');
    const movements = MovementService.list();
    list.innerHTML = '';
    movements.forEach(m => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${m.date}</td>
            <td>${m.productName}</td>
            <td>${m.type.toUpperCase()}</td>
            <td>${m.qty}</td>
            <td>${m.user}</td>
        `;
        list.appendChild(tr);
    });
}

document.getElementById('stock-movement-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const prodId = document.getElementById('stock-product').value;
    const type = document.getElementById('movement-type').value;
    const qty = document.getElementById('movement-qty').value;
    const date = document.getElementById('movement-date').value;
    const user = Storage.getLoggedUser();

    if (!prodId || !qty || !date) return;

    const updatedProduct = ProductService.updateStock(prodId, type, qty);
    if (updatedProduct) {
        MovementService.add({
            date,
            productId: prodId,
            productName: updatedProduct.name,
            type,
            qty,
            user: user.name
        });
        renderHistory();
        document.getElementById('stock-movement-form').reset();
        alert("Movimentação registrada com sucesso!");
    }
});

// Inicialização
window.onload = () => {
    const user = Storage.getLoggedUser();
    if (user) {
        document.getElementById('logged-user-name').textContent = user.name;
        showScreen('main');
    } else {
        showScreen('login');
    }
};