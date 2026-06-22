// Gerenciamento de Dados (Simulando Banco de Dados com LocalStorage)
const Storage = {
    get(key) {
        return JSON.parse(localStorage.getItem(key)) || [];
    },
    set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },
    saveUser(user) {
        sessionStorage.setItem('loggedUser', JSON.stringify(user));
    },
    getLoggedUser() {
        return JSON.parse(sessionStorage.getItem('loggedUser'));
    },
    logout() {
        sessionStorage.removeItem('loggedUser');
    }
};

// Dados Iniciais (População conforme requisito 3.2)
function initData() {
    if (Storage.get('products').length === 0) {
        const initialProducts = [
            { id: 1, name: 'Cimento CP II', type: 'Cimento', min: 10, current: 50 },
            { id: 2, name: 'Tinta Acrílica Branca 18L', type: 'Tinta', min: 5, current: 12 },
            { id: 3, name: 'Argamassa ACIII', type: 'Argamassa', min: 20, current: 15 }
        ];
        Storage.set('products', initialProducts);
    }
    
    if (Storage.get('movements').length === 0) {
        const initialMovements = [
            { id: 1, date: '2024-08-10', productId: 1, productName: 'Cimento CP II', type: 'entrada', qty: 50, user: 'Admin' },
            { id: 2, date: '2024-08-12', productId: 2, productName: 'Tinta Acrílica Branca 18L', type: 'entrada', qty: 12, user: 'Admin' },
            { id: 3, date: '2024-08-14', productId: 3, productName: 'Argamassa ACIII', type: 'entrada', qty: 15, user: 'Admin' }
        ];
        Storage.set('movements', initialMovements);
    }

    // Usuários padrão
    if (Storage.get('users').length === 0) {
        Storage.set('users', [{ username: 'admin', password: '123', name: 'Administrador' }]);
    }
}

initData();

// Funções de Negócio
const ProductService = {
    list(filter = '') {
        const products = Storage.get('products');
        if (!filter) return products;
        return products.filter(p => 
            p.name.toLowerCase().includes(filter.toLowerCase()) || 
            p.type.toLowerCase().includes(filter.toLowerCase())
        );
    },
    save(product) {
        const products = Storage.get('products');
        if (product.id) {
            const index = products.findIndex(p => p.id == product.id);
            products[index] = { ...products[index], ...product };
        } else {
            product.id = Date.now();
            product.current = parseInt(product.initial) || 0;
            products.push(product);
        }
        Storage.set('products', products);
    },
    delete(id) {
        const products = Storage.get('products').filter(p => p.id != id);
        Storage.set('products', products);
    },
    updateStock(productId, type, qty) {
        const products = Storage.get('products');
        const index = products.findIndex(p => p.id == productId);
        if (index !== -1) {
            if (type === 'entrada') {
                products[index].current += parseInt(qty);
            } else {
                products[index].current -= parseInt(qty);
                if (products[index].current < products[index].min) {
                    alert(`ALERTA: O produto ${products[index].name} está abaixo do estoque mínimo!`);
                }
            }
            Storage.set('products', products);
            return products[index];
        }
        return null;
    }
};

const MovementService = {
    list() {
        return Storage.get('movements');
    },
    add(movement) {
        const movements = Storage.get('movements');
        movement.id = Date.now();
        movements.unshift(movement); // Mais recentes primeiro
        Storage.set('movements', movements);
    }
};