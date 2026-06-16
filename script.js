// ========================================
// 🔥 FIREBASE CONFIGURATION
// ========================================
// ⚠️ IMPORTANTE: Substitua pelos dados do seu projeto Firebase
// Para obter: Firebase Console → Configurações do Projeto → Seus Apps → Config

const firebaseConfig = {
    apiKey: "AIzaSyAFpXTtipmnzgaWeGMKvgKuFapkERdXmiY",
    authDomain: "oscaren-d0913.firebaseapp.com",
    projectId: "oscaren-d0913",
    storageBucket: "oscaren-d0913.firebasestorage.app",
    messagingSenderId: "759732855504",
    appId: "1:759732855504:web:43e6f0d2f8912255bc74d5"
};

let db;
let firebaseReady = false;

try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    // Enable offline persistence
    db.enablePersistence({ synchronizeTabs: true }).catch(err => {
        if (err.code === 'failed-precondition') {
            console.warn('Persistence failed: multiple tabs open');
        } else if (err.code === 'unimplemented') {
            console.warn('Persistence not available in this browser');
        }
    });
    firebaseReady = true;
} catch (error) {
    console.error('Firebase initialization error:', error);
    firebaseReady = false;
}

// ========================================
// 📦 IN-MEMORY DATA CACHE
// ========================================
let appData = {
    users: [],
    categories: [],
    films: [],
    nominations: [],
    votes: []
};

let dataLoaded = false;

// ========================================
// 🔐 SESSION MANAGEMENT
// ========================================
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

function setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

function isLoggedIn() {
    return getCurrentUser() !== null;
}

function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'admin';
}

// ========================================
// 📥 DATA LOADING FROM FIRESTORE
// ========================================
async function loadCollection(collectionName) {
    const snapshot = await db.collection(collectionName).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function loadAllData() {
    try {
        const [users, categories, films, nominations, votes] = await Promise.all([
            loadCollection('users'),
            loadCollection('categories'),
            loadCollection('films'),
            loadCollection('nominations'),
            loadCollection('votes')
        ]);
        appData = { users, categories, films, nominations, votes };
        dataLoaded = true;
    } catch (error) {
        console.error('Error loading data:', error);
        throw error;
    }
}

// ========================================
// 🌱 DEFAULT DATA SEEDING
// ========================================
async function seedDefaultData() {
    const batch = db.batch();

    // Default admin user
    const adminRef = db.collection('users').doc('admin1');
    batch.set(adminRef, {
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        name: 'Administrador',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    // Default categories
    const defaultCategories = [
        { id: 'cat1', name: 'Melhor Filme', icon: 'film' },
        { id: 'cat2', name: 'Melhor Diretor', icon: 'clapperboard' },
        { id: 'cat3', name: 'Melhor Ator', icon: 'star' },
        { id: 'cat4', name: 'Melhor Atriz', icon: 'sparkles' },
        { id: 'cat5', name: 'Melhor Roteiro', icon: 'scroll-text' },
        { id: 'cat6', name: 'Melhor Trilha Sonora', icon: 'music' },
    ];
    defaultCategories.forEach(cat => {
        const ref = db.collection('categories').doc(cat.id);
        batch.set(ref, { name: cat.name, icon: cat.icon, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
    });

    // Default films
    const defaultFilms = [
        { id: 'f1', title: 'Oppenheimer', year: 2023, director: 'Christopher Nolan', image: 'http://static.photos/technology/640x360/10' },
        { id: 'f2', title: 'Barbie', year: 2023, director: 'Greta Gerwig', image: 'http://static.photos/abstract/640x360/20' },
        { id: 'f3', title: 'Pobres Criaturas', year: 2023, director: 'Yorgos Lanthimos', image: 'http://static.photos/vintage/640x360/30' },
        { id: 'f4', title: 'Assassinos da Lua das Flores', year: 2023, director: 'Martin Scorsese', image: 'http://static.photos/nature/640x360/40' },
        { id: 'f5', title: 'A Zona de Interesse', year: 2023, director: 'Jonathan Glazer', image: 'http://static.photos/monochrome/640x360/50' },
        { id: 'f6', title: 'Filhos de uma Nação', year: 2023, director: 'Alexander Payne', image: 'http://static.photos/education/640x360/60' },
        { id: 'f7', title: 'Maestro', year: 2023, director: 'Bradley Cooper', image: 'http://static.photos/monochrome/640x360/70' },
        { id: 'f8', title: 'Neve Profunda', year: 2023, director: 'Justine Triet', image: 'http://static.photos/nature/640x360/80' },
    ];
    defaultFilms.forEach(film => {
        const ref = db.collection('films').doc(film.id);
        batch.set(ref, {
            title: film.title, year: film.year, director: film.director, image: film.image,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
    });

    // Default nominations
    const defaultNominations = [
        { id: 'nom1', categoryId: 'cat1', filmId: 'f1' },
        { id: 'nom2', categoryId: 'cat1', filmId: 'f2' },
        { id: 'nom3', categoryId: 'cat1', filmId: 'f3' },
        { id: 'nom4', categoryId: 'cat1', filmId: 'f4' },
        { id: 'nom5', categoryId: 'cat2', filmId: 'f1' },
        { id: 'nom6', categoryId: 'cat2', filmId: 'f4' },
        { id: 'nom7', categoryId: 'cat2', filmId: 'f7' },
        { id: 'nom8', categoryId: 'cat2', filmId: 'f8' },
        { id: 'nom9', categoryId: 'cat3', filmId: 'f1' },
        { id: 'nom10', categoryId: 'cat3', filmId: 'f4' },
        { id: 'nom11', categoryId: 'cat3', filmId: 'f7' },
        { id: 'nom12', categoryId: 'cat4', filmId: 'f2' },
        { id: 'nom13', categoryId: 'cat4', filmId: 'f3' },
        { id: 'nom14', categoryId: 'cat4', filmId: 'f8' },
        { id: 'nom15', categoryId: 'cat5', filmId: 'f1' },
        { id: 'nom16', categoryId: 'cat5', filmId: 'f3' },
        { id: 'nom17', categoryId: 'cat5', filmId: 'f5' },
        { id: 'nom18', categoryId: 'cat5', filmId: 'f8' },
        { id: 'nom19', categoryId: 'cat6', filmId: 'f1' },
        { id: 'nom20', categoryId: 'cat6', filmId: 'f3' },
        { id: 'nom21', categoryId: 'cat6', filmId: 'f7' },
    ];
    defaultNominations.forEach(nom => {
        const ref = db.collection('nominations').doc(nom.id);
        batch.set(ref, { categoryId: nom.categoryId, filmId: nom.filmId, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
    });

    await batch.commit();
    console.log('✅ Default data seeded to Firestore');
}

// ========================================
// 👂 REAL-TIME LISTENERS
// ========================================
let listenersSetup = false;

function setupListeners() {
    if (listenersSetup) return;
    listenersSetup = true;

    // Categories listener
    db.collection('categories').onSnapshot(snapshot => {
        appData.categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        scheduleRerender();
    }, error => console.error('Categories listener error:', error));

    // Films listener
    db.collection('films').onSnapshot(snapshot => {
        appData.films = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        scheduleRerender();
    }, error => console.error('Films listener error:', error));

    // Nominations listener
    db.collection('nominations').onSnapshot(snapshot => {
        appData.nominations = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        scheduleRerender();
    }, error => console.error('Nominations listener error:', error));

    // Votes listener
    db.collection('votes').onSnapshot(snapshot => {
        appData.votes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        scheduleRerender();
    }, error => console.error('Votes listener error:', error));

    // Users listener
    db.collection('users').onSnapshot(snapshot => {
        appData.users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        scheduleRerender();
    }, error => console.error('Users listener error:', error));
}

// Debounce re-renders to avoid flickering
let rerenderScheduled = false;
function scheduleRerender() {
    if (!rerenderScheduled && dataLoaded) {
        rerenderScheduled = true;
        requestAnimationFrame(() => {
            rerenderScheduled = false;
            renderPage();
        });
    }
}

// ========================================
// 🔐 AUTH OPERATIONS (FIRESTORE)
// ========================================
async function login(username, password) {
    try {
        const snapshot = await db.collection('users')
            .where('username', '==', username)
            .limit(1)
            .get();

        if (snapshot.empty) {
            return { success: false, message: 'Usuário ou senha incorretos' };
        }

        const userDoc = snapshot.docs[0];
        const userData = userDoc.data();

        if (userData.password !== password) {
            return { success: false, message: 'Usuário ou senha incorretos' };
        }

        const user = {
            id: userDoc.id,
            username: userData.username,
            role: userData.role,
            name: userData.name
        };
        setCurrentUser(user);
        return { success: true, user };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Erro ao fazer login. Tente novamente.' };
    }
}

async function register(username, password, name) {
    try {
        // Check if username exists
        const snapshot = await db.collection('users')
            .where('username', '==', username)
            .limit(1)
            .get();

        if (!snapshot.empty) {
            return { success: false, message: 'Nome de usuário já existe' };
        }

        const docRef = await db.collection('users').add({
            username,
            password,
            role: 'user',
            name,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        const user = { id: docRef.id, username, role: 'user', name };
        setCurrentUser(user);
        return { success: true, user };
    } catch (error) {
        console.error('Register error:', error);
        return { success: false, message: 'Erro ao registrar. Tente novamente.' };
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    updateNavAuth();
    navigateTo('home');
    showToast('Logout realizado com sucesso', 'info');
}

// ========================================
// 🗳️ VOTING LOGIC
// ========================================
function hasVotedInCategory(userId, categoryId) {
    return appData.votes.some(v => v.userId === userId && v.categoryId === categoryId);
}

function getUserVoteInCategory(userId, categoryId) {
    return appData.votes.find(v => v.userId === userId && v.categoryId === categoryId);
}

async function castVote(userId, categoryId, nominationId) {
    // Use userId_categoryId as document ID for easy upsert
    const voteDocId = `${userId}_${categoryId}`;
    try {
        await db.collection('votes').doc(voteDocId).set({
            userId,
            categoryId,
            nominationId,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (error) {
        console.error('Vote error:', error);
        throw error;
    }
}

function getVotesForNomination(nominationId) {
    return appData.votes.filter(v => v.nominationId === nominationId).length;
}

function getTotalVotesInCategory(categoryId) {
    return appData.votes.filter(v => v.categoryId === categoryId).length;
}

// ========================================
// 🍞 TOAST SYSTEM
// ========================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const colors = {
        success: 'bg-green-800 border-green-600 text-green-100',
        error: 'bg-red-800 border-red-600 text-red-100',
        info: 'bg-navy-700 border-gold-600 text-gold-200',
        warning: 'bg-yellow-800 border-yellow-600 text-yellow-100'
    };
    const icons = {
        success: 'check-circle',
        error: 'x-circle',
        info: 'info',
        warning: 'alert-triangle'
    };

    const toast = document.createElement('div');
    toast.className = `toast flex items-center gap-2 px-4 py-3 rounded-lg border ${colors[type]} text-sm font-medium shadow-lg`;
    toast.innerHTML = `<i data-lucide="${icons[type]}" class="w-4 h-4 flex-shrink-0"></i><span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons({ nodes: [toast] });

    setTimeout(() => { toast.remove(); }, 3000);
}

// ========================================
// 📱 MOBILE MENU
// ========================================
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

// ========================================
// 🧭 NAVIGATION
// ========================================
let currentPage = 'home';

function navigateTo(page) {
    currentPage = page;
    renderPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========================================
// 🎨 RENDER PAGES
// ========================================
function renderPage() {
    const main = document.getElementById('main-content');
    updateNavAuth();

    if (!firebaseReady) {
        main.innerHTML = renderFirebaseConfigPage();
        lucide.createIcons();
        return;
    }

    if (!dataLoaded) {
        main.innerHTML = renderLoadingPage();
        lucide.createIcons();
        return;
    }

    switch (currentPage) {
        case 'home': main.innerHTML = renderHomePage(); break;
        case 'categories': main.innerHTML = renderCategoriesPage(); break;
        case 'category-detail': main.innerHTML = renderCategoryDetailPage(); break;
        case 'results': main.innerHTML = renderResultsPage(); break;
        case 'admin':
            if (!isAdmin()) { navigateTo('home'); return; }
            main.innerHTML = renderAdminPage();
            break;
        case 'login': main.innerHTML = renderLoginPage(); break;
        case 'register': main.innerHTML = renderRegisterPage(); break;
        default: main.innerHTML = renderHomePage();
    }

    lucide.createIcons();
}

function updateNavAuth() {
    const user = getCurrentUser();
    const navAuth = document.getElementById('nav-auth');
    const mobileNavAuth = document.getElementById('mobile-nav-auth');

    if (user) {
        const adminBtn = user.role === 'admin'
            ? `<button onclick="navigateTo('admin')" class="text-sm font-medium text-gold-400 hover:text-gold-300 transition-colors">Admin</button>`
            : '';

        navAuth.innerHTML = `
            <div class="flex items-center gap-3">
                ${adminBtn}
                <div class="flex items-center gap-2 text-navy-200">
                    <i data-lucide="user" class="w-4 h-4"></i>
                    <span class="text-sm">${user.name || user.username}</span>
                </div>
                <button onclick="logout()" class="text-sm px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-navy-200 hover:text-gold-400 transition-all border border-navy-600">
                    Sair
                </button>
            </div>
        `;

        const mobileAdminBtn = user.role === 'admin'
            ? `<button onclick="navigateTo('admin'); toggleMobileMenu();" class="block w-full text-left px-3 py-2 text-sm text-gold-400 hover:bg-navy-800/50 rounded-lg transition">⚙️ Admin</button>`
            : '';

        mobileNavAuth.innerHTML = `
            ${mobileAdminBtn}
            <div class="px-3 py-2 text-sm text-navy-300">👤 ${user.name || user.username}</div>
            <button onclick="logout(); toggleMobileMenu();" class="block w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-navy-800/50 rounded-lg transition">Sair</button>
        `;
    } else {
        navAuth.innerHTML = `
            <div class="flex items-center gap-2">
                <button onclick="navigateTo('login')" class="text-sm px-4 py-1.5 rounded-lg text-navy-200 hover:text-gold-400 transition-colors">Entrar</button>
                <button onclick="navigateTo('register')" class="text-sm px-4 py-1.5 rounded-lg gold-bg-gradient text-navy-900 font-semibold hover:opacity-90 transition-opacity">Registrar</button>
            </div>
        `;

        mobileNavAuth.innerHTML = `
            <button onclick="navigateTo('login'); toggleMobileMenu();" class="block w-full text-left px-3 py-2 text-sm text-navy-200 hover:text-gold-400 hover:bg-navy-800/50 rounded-lg transition">Entrar</button>
            <button onclick="navigateTo('register'); toggleMobileMenu();" class="block w-full text-left px-3 py-2 text-sm text-gold-400 hover:bg-navy-800/50 rounded-lg transition">Registrar</button>
        `;
    }

    lucide.createIcons();
}

// ========================================
// 🔥 FIREBASE CONFIG PAGE
// ========================================
function renderFirebaseConfigPage() {
    return `
    <div class="page-transition">
        <section class="min-h-[80vh] flex items-center justify-center py-12">
            <div class="max-w-2xl mx-4">
                <div class="text-center mb-8">
                    <div class="text-6xl mb-4">🔥</div>
                    <h1 class="font-display text-3xl sm:text-4xl font-bold mb-3">
                        <span class="gold-gradient">Firebase</span> Configuração
                    </h1>
                    <p class="text-navy-400">Configure o Firebase para ativar o banco de dados em nuvem</p>
                </div>

                <div class="bg-navy-800/40 border border-gold-500/30 rounded-2xl p-6 sm:p-8">
                    <h2 class="font-display text-xl font-semibold text-gold-400 mb-4">📋 Passos para configurar:</h2>
                    
                    <div class="space-y-4 text-sm text-navy-200">
                        <div class="flex gap-3">
                            <span class="gold-bg-gradient text-navy-900 w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">1</span>
                            <div>
                                <p class="font-semibold text-navy-100">Criar projeto no Firebase</p>
                                <p class="text-navy-400">Acesse <a href="https://console.firebase.google.com" target="_blank" class="text-gold-400 underline">console.firebase.google.com</a> e crie um novo projeto</p>
                            </div>
                        </div>
                        <div class="flex gap-3">
                            <span class="gold-bg-gradient text-navy-900 w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">2</span>
                            <div>
                                <p class="font-semibold text-navy-100">Registrar app Web</p>
                                <p class="text-navy-400">No painel do projeto, clique em "Web" (</>), registre o app e copie o objeto <code class="text-gold-400 bg-navy-900/50 px-1 rounded">firebaseConfig</code></p>
                            </div>
                        </div>
                        <div class="flex gap-3">
                            <span class="gold-bg-gradient text-navy-900 w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">3</span>
                            <div>
                                <p class="font-semibold text-navy-100">Criar banco Firestore</p>
                                <p class="text-navy-400">Vá em "Firestore Database" → "Criar banco" → Escolha "Modo de teste" para desenvolvimento</p>
                            </div>
                        </div>
                        <div class="flex gap-3">
                            <span class="gold-bg-gradient text-navy-900 w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">4</span>
                            <div>
                                <p class="font-semibold text-navy-100">Colar a configuração no código</p>
                                <p class="text-navy-400">Substitua os valores no arquivo <code class="text-gold-400 bg-navy-900/50 px-1 rounded">script.js</code> na seção <code class="text-gold-400 bg-navy-900/50 px-1 rounded">firebaseConfig</code></p>
                            </div>
                        </div>
                        <div class="flex gap-3">
                            <span class="gold-bg-gradient text-navy-900 w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">5</span>
                            <div>
                                <p class="font-semibold text-navy-100">Recarregar a página</p>
                                <p class="text-navy-400">Após salvar, recarregue a página no navegador</p>
                            </div>
                        </div>
                    </div>

                    <div class="mt-6 p-4 bg-navy-900/50 rounded-xl border border-navy-600/30">
                        <p class="text-xs text-navy-400 mb-2">Exemplo de configuração:</p>
                        <pre class="text-xs text-gold-300 overflow-x-auto"><code>const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "meu-projeto.firebaseapp.com",
  projectId: "meu-projeto",
  storageBucket: "meu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123:web:abc123"
};</code></pre>
                    </div>

                    <div class="mt-6 p-4 bg-gold-500/10 rounded-xl border border-gold-500/20">
                        <p class="text-xs text-gold-300 flex items-start gap-2">
                            <i data-lucide="alert-triangle" class="w-4 h-4 flex-shrink-0 mt-0.5"></i>
                            <span><strong>Importante:</strong> Em produção, configure as regras de segurança do Firestore para restringir acesso. O "Modo de teste" permite qualquer acesso por 30 dias.</span>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    </div>
    `;
}

// ========================================
// ⏳ LOADING PAGE
// ========================================
function renderLoadingPage() {
    return `
    <div class="page-transition">
        <section class="min-h-[80vh] flex items-center justify-center">
            <div class="text-center">
                <div class="text-6xl mb-4 animate-pulse">🏆</div>
                <h2 class="font-display text-2xl font-bold gold-gradient mb-2">Carregando...</h2>
                <p class="text-navy-400 text-sm">Conectando ao Firebase</p>
                <div class="mt-4 w-48 h-1 bg-navy-700 rounded-full mx-auto overflow-hidden">
                    <div class="h-full gold-bg-gradient rounded-full animate-pulse" style="width: 60%"></div>
                </div>
            </div>
        </section>
    </div>
    `;
}

// ========================================
// 🏠 HOME PAGE
// ========================================
function renderHomePage() {
    const { categories, films, nominations, votes } = appData;
    const user = getCurrentUser();
    const featuredFilms = films.slice(0, 4);

    return `
    <div class="page-transition">
        <!-- Hero Section -->
        <section class="hero-bg min-h-[90vh] flex items-center relative overflow-hidden">
            <div class="absolute inset-0 overflow-hidden">
                <div class="absolute top-20 left-10 w-72 h-72 bg-gold-500/5 rounded-full blur-3xl"></div>
                <div class="absolute bottom-20 right-10 w-96 h-96 bg-navy-500/10 rounded-full blur-3xl"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-gold-500/5 rounded-full"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-gold-500/5 rounded-full"></div>
            </div>
            
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
                <div class="text-center">
                    <div class="text-6xl sm:text-8xl mb-6 statue-glow">🏆</div>
                    <h1 class="font-display text-4xl sm:text-5xl lg:text-7xl font-bold mb-4">
                        <span class="gold-gradient">Oscar</span>
                        <br>
                        <span class="text-navy-100">Esquadrão Nerdola</span>
                    </h1>
                    <p class="text-lg sm:text-xl text-navy-300 max-w-2xl mx-auto mb-8">
                        colocar texto
                    </p>
                    <div class="flex flex-col sm:flex-row gap-4 justify-center">
                        <button onclick="navigateTo('categories')" class="gold-bg-gradient text-navy-900 font-bold px-8 py-3.5 rounded-xl text-lg hover:opacity-90 transition-all shadow-lg shadow-gold-500/20">
                            <span class="flex items-center justify-center gap-2">
                                <i data-lucide="vote" class="w-5 h-5"></i>
                                Começar a Votar
                            </span>
                        </button>
                        <button onclick="navigateTo('results')" class="border border-gold-500/30 text-gold-400 font-semibold px-8 py-3.5 rounded-xl text-lg hover:bg-gold-500/10 transition-all">
                            <span class="flex items-center justify-center gap-2">
                                <i data-lucide="bar-chart-3" class="w-5 h-5"></i>
                                Ver Resultados
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </section>

        <!-- Stats -->
        <section class="py-12 border-y border-navy-700/30 bg-navy-900/30">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    <div>
                        <div class="text-3xl font-bold gold-gradient font-display">${categories.length}</div>
                        <div class="text-sm text-navy-400 mt-1">Categorias</div>
                    </div>
                    <div>
                        <div class="text-3xl font-bold gold-gradient font-display">${films.length}</div>
                        <div class="text-sm text-navy-400 mt-1">Filmes</div>
                    </div>
                    <div>
                        <div class="text-3xl font-bold gold-gradient font-display">${nominations.length}</div>
                        <div class="text-sm text-navy-400 mt-1">Indicações</div>
                    </div>
                    <div>
                        <div class="text-3xl font-bold gold-gradient font-display">${votes.length}</div>
                        <div class="text-sm text-navy-400 mt-1">Votos</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Categories Preview -->
        <section class="py-16 sm:py-20">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center mb-12">
                    <h2 class="font-display text-3xl sm:text-4xl font-bold mb-3">
                        <span class="gold-gradient">Categorias</span> em Destaque
                    </h2>
                    <p class="text-navy-400 max-w-xl mx-auto">Explore as categorias e vote nos filmes que mais te marcaram</p>
                </div>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${categories.slice(0, 6).map(cat => {
                        const catNoms = nominations.filter(n => n.categoryId === cat.id);
                        const catVotes = votes.filter(v => v.categoryId === cat.id);
                        const userVoted = user ? hasVotedInCategory(user.id, cat.id) : false;
                        return `
                        <div class="card-hover bg-navy-800/40 border border-navy-700/40 rounded-2xl p-6 cursor-pointer relative overflow-hidden group"
                             onclick="selectedCategory='${cat.id}'; navigateTo('category-detail')">
                            <div class="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-gold-500/10 transition-all"></div>
                            <div class="relative z-10">
                                <div class="flex items-center gap-3 mb-4">
                                    <div class="w-10 h-10 rounded-lg gold-bg-gradient flex items-center justify-center">
                                        <i data-lucide="${cat.icon || 'award'}" class="w-5 h-5 text-navy-900"></i>
                                    </div>
                                    <h3 class="font-display text-lg font-semibold text-navy-100">${cat.name}</h3>
                                </div>
                                <div class="flex items-center justify-between text-sm">
                                    <span class="text-navy-400">${catNoms.length} indicados</span>
                                    <span class="text-navy-400">${catVotes.length} votos</span>
                                </div>
                                ${userVoted ? '<div class="mt-3 text-xs text-gold-400 flex items-center gap-1"><i data-lucide="check-circle" class="w-3 h-3"></i> Você já votou</div>' : ''}
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>

                <div class="text-center mt-10">
                    <button onclick="navigateTo('categories')" class="text-gold-400 hover:text-gold-300 font-medium flex items-center gap-2 mx-auto transition-colors">
                        Ver todas as categorias <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        </section>

        <!-- Featured Films -->
        <section class="py-16 sm:py-20 bg-navy-900/30">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center mb-12">
                    <h2 class="font-display text-3xl sm:text-4xl font-bold mb-3">
                        Filmes <span class="gold-gradient">Indicados</span>
                    </h2>
                    <p class="text-navy-400 max-w-xl mx-auto">Conheça os filmes concorrendo ao prêmio do esquadrão deste ano</p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    ${featuredFilms.map(film => `
                        <div class="card-hover bg-navy-800/40 border border-navy-700/40 rounded-2xl overflow-hidden group">
                            <div class="aspect-[3/2] overflow-hidden relative">
                                <img src="${film.image}" alt="${film.title}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onerror="this.src='http://static.photos/minimal/640x360/1'">
                                <div class="absolute inset-0 bg-gradient-to-t from-navy-900/80 to-transparent"></div>
                            </div>
                            <div class="p-5">
                                <h3 class="font-display text-lg font-semibold text-navy-100 mb-1">${film.title}</h3>
                                <p class="text-sm text-navy-400">${film.director} • ${film.year}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </section>

        <!-- CTA -->
        <section class="py-20 relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-r from-gold-500/5 via-transparent to-gold-500/5"></div>
            <div class="max-w-3xl mx-auto px-4 text-center relative z-10">
                <div class="text-5xl mb-6">⭐</div>
                <h2 class="font-display text-3xl sm:text-4xl font-bold mb-4 text-navy-100">
                    Sua voz <span class="gold-gradient">importa</span>
                </h2>
                <p class="text-navy-300 mb-8 text-lg">Crie sua conta e comece a votar nos seus filmes favoritos agora mesmo!</p>
                ${!user ? `
                    <button onclick="navigateTo('register')" class="gold-bg-gradient text-navy-900 font-bold px-10 py-4 rounded-xl text-lg hover:opacity-90 transition-all shadow-lg shadow-gold-500/20">
                        Criar Conta Grátis
                    </button>
                ` : `
                    <button onclick="navigateTo('categories')" class="gold-bg-gradient text-navy-900 font-bold px-10 py-4 rounded-xl text-lg hover:opacity-90 transition-all shadow-lg shadow-gold-500/20">
                        Votar Agora
                    </button>
                `}
            </div>
        </section>

        <!-- Footer -->
        <footer class="border-t border-navy-700/30 py-8 bg-navy-950">
            <div class="max-w-7xl mx-auto px-4 text-center">
                <div class="flex items-center justify-center gap-2 mb-3">
                    <span class="text-xl">🏆</span>
                    <span class="font-display text-lg font-bold gold-gradient">Oscar Esquadrão Nerdola</span>
                </div>
                <p class="text-sm text-navy-500">© 2026 Oscar Esquadrão Nerdola. Todos os direitos reservados.</p>
            </div>
        </footer>
    </div>
    `;
}

// ========================================
// 📂 CATEGORIES PAGE
// ========================================
function renderCategoriesPage() {
    const { categories, nominations, votes } = appData;
    const user = getCurrentUser();

    return `
    <div class="page-transition">
        <section class="py-12 sm:py-16">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center mb-12">
                    <h1 class="font-display text-3xl sm:text-5xl font-bold mb-3">
                        <span class="gold-gradient">Categorias</span>
                    </h1>
                    <p class="text-navy-400 max-w-xl mx-auto">Escolha uma categoria e vote no seu filme favorito</p>
                </div>

                ${!user ? `
                    <div class="mb-8 p-4 rounded-xl bg-navy-800/50 border border-gold-500/20 text-center">
                        <p class="text-gold-300 text-sm flex items-center justify-center gap-2">
                            <i data-lucide="info" class="w-4 h-4"></i>
                            Faça login para votar nos filmes
                        </p>
                        <button onclick="navigateTo('login')" class="mt-2 text-sm text-gold-400 underline hover:text-gold-300">Entrar agora</button>
                    </div>
                ` : ''}

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${categories.map(cat => {
                        const catNoms = nominations.filter(n => n.categoryId === cat.id);
                        const catVotes = votes.filter(v => v.categoryId === cat.id);
                        const userVoted = user ? hasVotedInCategory(user.id, cat.id) : false;
                        return `
                        <div class="card-hover bg-navy-800/40 border border-navy-700/40 rounded-2xl p-6 cursor-pointer group relative overflow-hidden"
                             onclick="selectedCategory='${cat.id}'; navigateTo('category-detail')">
                            <div class="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-gold-500/10 transition-all"></div>
                            <div class="relative z-10">
                                <div class="flex items-center gap-3 mb-4">
                                    <div class="w-12 h-12 rounded-xl gold-bg-gradient flex items-center justify-center shadow-lg shadow-gold-500/20">
                                        <i data-lucide="${cat.icon || 'award'}" class="w-6 h-6 text-navy-900"></i>
                                    </div>
                                    <div>
                                        <h3 class="font-display text-lg font-semibold text-navy-100">${cat.name}</h3>
                                        <p class="text-xs text-navy-400">${catNoms.length} indicados • ${catVotes.length} votos</p>
                                    </div>
                                </div>
                                ${userVoted ? `
                                    <div class="mt-2 text-xs text-gold-400 flex items-center gap-1 bg-gold-500/10 w-fit px-2 py-1 rounded-full">
                                        <i data-lucide="check-circle" class="w-3 h-3"></i> Voto registrado
                                    </div>
                                ` : `
                                    <div class="mt-2 text-xs text-navy-400 flex items-center gap-1">
                                        <i data-lucide="circle" class="w-3 h-3"></i> Aguardando seu voto
                                    </div>
                                `}
                                <div class="mt-4 flex items-center text-gold-400 text-sm font-medium group-hover:gap-3 gap-1 transition-all">
                                    Ver indicados <i data-lucide="arrow-right" class="w-4 h-4"></i>
                                </div>
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </section>
    </div>
    `;
}

// ========================================
// 🎬 CATEGORY DETAIL PAGE
// ========================================
let selectedCategory = null;

function renderCategoryDetailPage() {
    const { categories, nominations, films, votes } = appData;
    const cat = categories.find(c => c.id === selectedCategory);
    if (!cat) return renderCategoriesPage();

    const user = getCurrentUser();
    const catNoms = nominations.filter(n => n.categoryId === cat.id);
    const totalVotes = getTotalVotesInCategory(cat.id);
    const userVote = user ? getUserVoteInCategory(user.id, cat.id) : null;

    return `
    <div class="page-transition">
        <section class="py-12 sm:py-16">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <!-- Back Button -->
                <button onclick="navigateTo('categories')" class="flex items-center gap-2 text-navy-400 hover:text-gold-400 transition-colors mb-8">
                    <i data-lucide="arrow-left" class="w-4 h-4"></i>
                    Voltar para Categorias
                </button>

                <!-- Category Header -->
                <div class="flex items-center gap-4 mb-10">
                    <div class="w-16 h-16 rounded-2xl gold-bg-gradient flex items-center justify-center shadow-lg shadow-gold-500/20">
                        <i data-lucide="${cat.icon || 'award'}" class="w-8 h-8 text-navy-900"></i>
                    </div>
                    <div>
                        <h1 class="font-display text-2xl sm:text-4xl font-bold text-navy-100">${cat.name}</h1>
                        <p class="text-navy-400 text-sm">${catNoms.length} indicados • ${totalVotes} votos totais</p>
                    </div>
                </div>

                ${!user ? `
                    <div class="mb-8 p-5 rounded-xl bg-navy-800/50 border border-gold-500/20 text-center">
                        <p class="text-gold-300 flex items-center justify-center gap-2">
                            <i data-lucide="lock" class="w-5 h-5"></i>
                            Faça login para votar nesta categoria
                        </p>
                        <button onclick="navigateTo('login')" class="mt-3 gold-bg-gradient text-navy-900 font-semibold px-6 py-2 rounded-lg text-sm hover:opacity-90 transition">Entrar</button>
                    </div>
                ` : `
                    <div class="mb-8 p-4 rounded-xl bg-navy-800/30 border border-navy-600/30 flex items-center gap-3">
                        <i data-lucide="info" class="w-5 h-5 text-gold-400 flex-shrink-0"></i>
                        <p class="text-sm text-navy-300">Clique em "Votar" no seu filme favorito. ${userVote ? 'Você pode alterar seu voto a qualquer momento.' : 'Você ainda não votou nesta categoria.'}</p>
                    </div>
                `}

                <!-- Nominees Grid -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${catNoms.map(nom => {
                        const film = films.find(f => f.id === nom.filmId);
                        if (!film) return '';
                        const voteCount = getVotesForNomination(nom.id);
                        const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
                        const isVoted = userVote && userVote.nominationId === nom.id;
                        
                        return `
                        <div class="card-hover bg-navy-800/40 border ${isVoted ? 'border-gold-500/50 ring-1 ring-gold-500/20' : 'border-navy-700/40'} rounded-2xl overflow-hidden group">
                            <div class="aspect-[16/9] overflow-hidden relative">
                                <img src="${film.image}" alt="${film.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.src='http://static.photos/minimal/640x360/1'">
                                <div class="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/20 to-transparent"></div>
                                ${isVoted ? `
                                    <div class="absolute top-3 right-3 gold-bg-gradient text-navy-900 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
                                        <i data-lucide="check" class="w-3 h-3"></i> SEU VOTO
                                    </div>
                                ` : ''}
                            </div>
                            <div class="p-5">
                                <h3 class="font-display text-xl font-semibold text-navy-100 mb-1">${film.title}</h3>
                                <p class="text-sm text-navy-400 mb-1">${film.director}</p>
                                <p class="text-xs text-navy-500 mb-4">${film.year}</p>
                                
                                <!-- Vote Bar -->
                                <div class="mb-3">
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="text-navy-400">${voteCount} voto${voteCount !== 1 ? 's' : ''}</span>
                                        <span class="text-gold-400 font-semibold">${percentage}%</span>
                                    </div>
                                    <div class="h-2 bg-navy-700/50 rounded-full overflow-hidden">
                                        <div class="progress-bar h-full rounded-full ${isVoted ? 'gold-bg-gradient' : 'bg-navy-500'}" style="width: ${percentage}%"></div>
                                    </div>
                                </div>

                                ${user ? `
                                    <button onclick="handleVote('${cat.id}', '${nom.id}')" 
                                            class="vote-btn w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${isVoted 
                                                ? 'voted gold-bg-gradient text-navy-900' 
                                                : 'bg-navy-700/50 border border-gold-500/30 text-gold-400 hover:bg-gold-500/10'}">
                                        ${isVoted ? '✓ Votado' : 'Votar'}
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </section>
    </div>
    `;
}

async function handleVote(categoryId, nominationId) {
    const user = getCurrentUser();
    if (!user) {
        showToast('Faça login para votar', 'warning');
        navigateTo('login');
        return;
    }

    try {
        const wasChanging = hasVotedInCategory(user.id, categoryId);
        await castVote(user.id, categoryId, nominationId);
        
        if (wasChanging) {
            showToast('Voto alterado com sucesso!', 'success');
        } else {
            showToast('Voto registrado com sucesso! 🏆', 'success');
        }
        // Listener will handle re-render
    } catch (error) {
        showToast('Erro ao registrar voto. Tente novamente.', 'error');
    }
}

// ========================================
// 📊 RESULTS PAGE
// ========================================
function renderResultsPage() {
    const { categories, nominations, films, votes } = appData;

    return `
    <div class="page-transition">
        <section class="py-12 sm:py-16">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center mb-12">
                    <h1 class="font-display text-3xl sm:text-5xl font-bold mb-3">
                        <span class="gold-gradient">Resultados</span>
                    </h1>
                    <p class="text-navy-400 max-w-xl mx-auto">Veja como está a disputa em cada categoria</p>
                    <div class="mt-2 flex items-center justify-center gap-2 text-xs text-navy-500">
                        <i data-lucide="wifi" class="w-3 h-3"></i>
                        <span>Atualização em tempo real</span>
                    </div>
                </div>

                ${categories.map(cat => {
                    const catNoms = nominations.filter(n => n.categoryId === cat.id);
                    const totalVotes = getTotalVotesInCategory(cat.id);
                    
                    const nomResults = catNoms.map(nom => {
                        const film = films.find(f => f.id === nom.filmId);
                        const voteCount = getVotesForNomination(nom.id);
                        const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
                        return { ...nom, film, voteCount, percentage };
                    }).sort((a, b) => b.voteCount - a.voteCount);

                    return `
                    <div class="mb-10 bg-navy-800/30 border border-navy-700/30 rounded-2xl p-6 sm:p-8">
                        <div class="flex items-center gap-3 mb-6">
                            <div class="w-10 h-10 rounded-lg gold-bg-gradient flex items-center justify-center">
                                <i data-lucide="${cat.icon || 'award'}" class="w-5 h-5 text-navy-900"></i>
                            </div>
                            <h2 class="font-display text-xl sm:text-2xl font-bold text-navy-100">${cat.name}</h2>
                            <span class="text-sm text-navy-500 ml-auto">${totalVotes} votos</span>
                        </div>

                        ${totalVotes === 0 ? `
                            <p class="text-navy-500 text-sm italic">Nenhum voto registrado ainda nesta categoria</p>
                        ` : `
                            <div class="space-y-4">
                                ${nomResults.map((nr, idx) => nr.film ? `
                                    <div class="flex items-center gap-4 ${idx === 0 ? 'bg-gold-500/5 border border-gold-500/20 rounded-xl p-4' : 'p-2'}">
                                        <div class="flex-shrink-0 w-8 text-center">
                                            ${idx === 0 ? '<span class="text-xl">🥇</span>' : idx === 1 ? '<span class="text-xl">🥈</span>' : idx === 2 ? '<span class="text-xl">🥉</span>' : `<span class="text-sm text-navy-500 font-bold">#${idx + 1}</span>`}
                                        </div>
                                        <img src="${nr.film.image}" alt="${nr.film.title}" class="w-12 h-12 sm:w-16 sm:h-16 rounded-lg object-cover flex-shrink-0" onerror="this.src='http://static.photos/minimal/200x200/1'">
                                        <div class="flex-1 min-w-0">
                                            <div class="flex items-center gap-2 mb-1">
                                                <h3 class="font-display font-semibold text-navy-100 truncate">${nr.film.title}</h3>
                                                ${idx === 0 ? '<span class="text-xs gold-bg-gradient text-navy-900 px-2 py-0.5 rounded-full font-bold flex-shrink-0">LÍDER</span>' : ''}
                                            </div>
                                            <div class="h-2.5 bg-navy-700/50 rounded-full overflow-hidden">
                                                <div class="progress-bar h-full rounded-full ${idx === 0 ? 'gold-bg-gradient' : 'bg-navy-500'}" style="width: ${nr.percentage}%"></div>
                                            </div>
                                        </div>
                                        <div class="text-right flex-shrink-0">
                                            <div class="text-lg font-bold ${idx === 0 ? 'gold-gradient' : 'text-navy-300'}">${nr.percentage}%</div>
                                            <div class="text-xs text-navy-500">${nr.voteCount} voto${nr.voteCount !== 1 ? 's' : ''}</div>
                                        </div>
                                    </div>
                                ` : '').join('')}
                            </div>
                        `}
                    </div>
                    `;
                }).join('')}

                ${votes.length === 0 ? `
                    <div class="text-center py-16">
                        <div class="text-5xl mb-4">🗳️</div>
                        <h3 class="font-display text-2xl font-bold text-navy-200 mb-2">Nenhum voto ainda</h3>
                        <p class="text-navy-400 mb-6">Seja o primeiro a votar e influenciar os resultados!</p>
                        <button onclick="navigateTo('categories')" class="gold-bg-gradient text-navy-900 font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 transition">
                            Começar a Votar
                        </button>
                    </div>
                ` : ''}
            </div>
        </section>
    </div>
    `;
}

// ========================================
// 🔑 LOGIN PAGE
// ========================================
function renderLoginPage() {
    return `
    <div class="page-transition">
        <section class="min-h-[80vh] flex items-center justify-center py-12">
            <div class="max-w-md w-full mx-4">
                <div class="text-center mb-8">
                    <div class="text-4xl mb-3">🏆</div>
                    <h1 class="font-display text-3xl font-bold mb-2">
                        <span class="gold-gradient">Bem-vindo</span> de volta
                    </h1>
                    <p class="text-navy-400 text-sm">Entre na sua conta para votar</p>
                </div>

                <div class="bg-navy-800/40 border border-navy-700/40 rounded-2xl p-6 sm:p-8">
                    <form onsubmit="handleLogin(event)">
                        <div class="mb-5">
                            <label class="block text-sm font-medium text-navy-200 mb-2">Nome de usuário</label>
                            <div class="relative">
                                <i data-lucide="user" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500"></i>
                                <input type="text" id="login-username" required placeholder="Seu usuário" 
                                    class="w-full pl-10 pr-4 py-3 bg-navy-900/50 border border-navy-600/50 rounded-xl text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50 transition-colors">
                            </div>
                        </div>
                        <div class="mb-6">
                            <label class="block text-sm font-medium text-navy-200 mb-2">Senha</label>
                            <div class="relative">
                                <i data-lucide="lock" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500"></i>
                                <input type="password" id="login-password" required placeholder="Sua senha"
                                    class="w-full pl-10 pr-4 py-3 bg-navy-900/50 border border-navy-600/50 rounded-xl text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50 transition-colors">
                            </div>
                        </div>
                        <button type="submit" id="login-btn" class="w-full gold-bg-gradient text-navy-900 font-bold py-3 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-gold-500/20 text-sm">
                            Entrar
                        </button>
                    </form>

                    <div class="mt-6 text-center">
                        <p class="text-sm text-navy-400">Não tem uma conta? 
                            <button onclick="navigateTo('register')" class="text-gold-400 hover:text-gold-300 font-medium">Registre-se</button>
                        </p>
                    </div>

                    <div class="mt-6 pt-6 border-t border-navy-700/40">
                        <p class="text-xs text-navy-500 text-center mb-2">Conta de demonstração:</p>
                        <p class="text-xs text-navy-400 text-center">Admin: <span class="text-gold-400">admin</span> / <span class="text-gold-400">admin123</span></p>
                    </div>
                </div>
            </div>
        </section>
    </div>
    `;
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('login-btn');

    btn.disabled = true;
    btn.textContent = 'Entrando...';

    const result = await login(username, password);
    if (result.success) {
        showToast(`Bem-vindo, ${result.user.name || result.user.username}! 🏆`, 'success');
        navigateTo('home');
    } else {
        showToast(result.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Entrar';
    }
}

// ========================================
// 📝 REGISTER PAGE
// ========================================
function renderRegisterPage() {
    return `
    <div class="page-transition">
        <section class="min-h-[80vh] flex items-center justify-center py-12">
            <div class="max-w-md w-full mx-4">
                <div class="text-center mb-8">
                    <div class="text-4xl mb-3">⭐</div>
                    <h1 class="font-display text-3xl font-bold mb-2">
                        Criar <span class="gold-gradient">Conta</span>
                    </h1>
                    <p class="text-navy-400 text-sm">Registre-se para começar a votar</p>
                </div>

                <div class="bg-navy-800/40 border border-navy-700/40 rounded-2xl p-6 sm:p-8">
                    <form onsubmit="handleRegister(event)">
                        <div class="mb-5">
                            <label class="block text-sm font-medium text-navy-200 mb-2">Nome completo</label>
                            <div class="relative">
                                <i data-lucide="user" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500"></i>
                                <input type="text" id="reg-name" required placeholder="Seu nome"
                                    class="w-full pl-10 pr-4 py-3 bg-navy-900/50 border border-navy-600/50 rounded-xl text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50 transition-colors">
                            </div>
                        </div>
                        <div class="mb-5">
                            <label class="block text-sm font-medium text-navy-200 mb-2">Nome de usuário</label>
                            <div class="relative">
                                <i data-lucide="at-sign" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500"></i>
                                <input type="text" id="reg-username" required placeholder="Escolha um usuário"
                                    class="w-full pl-10 pr-4 py-3 bg-navy-900/50 border border-navy-600/50 rounded-xl text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50 transition-colors">
                            </div>
                        </div>
                        <div class="mb-6">
                            <label class="block text-sm font-medium text-navy-200 mb-2">Senha</label>
                            <div class="relative">
                                <i data-lucide="lock" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500"></i>
                                <input type="password" id="reg-password" required placeholder="Mínimo 6 caracteres" minlength="6"
                                    class="w-full pl-10 pr-4 py-3 bg-navy-900/50 border border-navy-600/50 rounded-xl text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50 transition-colors">
                            </div>
                        </div>
                        <button type="submit" id="reg-btn" class="w-full gold-bg-gradient text-navy-900 font-bold py-3 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-gold-500/20 text-sm">
                            Criar Conta
                        </button>
                    </form>

                    <div class="mt-6 text-center">
                        <p class="text-sm text-navy-400">Já tem uma conta? 
                            <button onclick="navigateTo('login')" class="text-gold-400 hover:text-gold-300 font-medium">Entrar</button>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    </div>
    `;
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const btn = document.getElementById('reg-btn');

    if (username.length < 3) {
        showToast('Nome de usuário deve ter pelo menos 3 caracteres', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('Senha deve ter pelo menos 6 caracteres', 'error');
        return;
    }

    btn.disabled = true;
    btn.textContent = 'Criando conta...';

    const result = await register(username, password, name);
    if (result.success) {
        showToast(`Conta criada com sucesso! Bem-vindo, ${name}! 🎉`, 'success');
        navigateTo('home');
    } else {
        showToast(result.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Criar Conta';
    }
}

// ========================================
// ⚙️ ADMIN PAGE
// ========================================
let adminTab = 'categories';

function renderAdminPage() {
    return `
    <div class="page-transition">
        <section class="py-12 sm:py-16">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex items-center gap-3 mb-8">
                    <div class="w-12 h-12 rounded-xl gold-bg-gradient flex items-center justify-center shadow-lg shadow-gold-500/20">
                        <i data-lucide="settings" class="w-6 h-6 text-navy-900"></i>
                    </div>
                    <div>
                        <h1 class="font-display text-2xl sm:text-3xl font-bold text-navy-100">Painel Administrativo</h1>
                        <p class="text-sm text-navy-400">Gerencie categorias, filmes e indicações</p>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="flex gap-1 mb-8 border-b border-navy-700/40 overflow-x-auto scrollbar-hide">
                    <button onclick="adminTab='categories'; renderPage();" 
                            class="px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${adminTab === 'categories' ? 'tab-active' : 'text-navy-400 hover:text-navy-200'}">
                        <span class="flex items-center gap-2"><i data-lucide="layout-grid" class="w-4 h-4"></i> Categorias</span>
                    </button>
                    <button onclick="adminTab='films'; renderPage();" 
                            class="px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${adminTab === 'films' ? 'tab-active' : 'text-navy-400 hover:text-navy-200'}">
                        <span class="flex items-center gap-2"><i data-lucide="film" class="w-4 h-4"></i> Filmes</span>
                    </button>
                    <button onclick="adminTab='nominations'; renderPage();" 
                            class="px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${adminTab === 'nominations' ? 'tab-active' : 'text-navy-400 hover:text-navy-200'}">
                        <span class="flex items-center gap-2"><i data-lucide="list-plus" class="w-4 h-4"></i> Indicações</span>
                    </button>
                    <button onclick="adminTab='users'; renderPage();" 
                            class="px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${adminTab === 'users' ? 'tab-active' : 'text-navy-400 hover:text-navy-200'}">
                        <span class="flex items-center gap-2"><i data-lucide="users" class="w-4 h-4"></i> Usuários</span>
                    </button>
                </div>

                <!-- Tab Content -->
                ${adminTab === 'categories' ? renderAdminCategories() : ''}
                ${adminTab === 'films' ? renderAdminFilms() : ''}
                ${adminTab === 'nominations' ? renderAdminNominations() : ''}
                ${adminTab === 'users' ? renderAdminUsers() : ''}
            </div>
        </section>
    </div>
    `;
}

function renderAdminCategories() {
    const { categories } = appData;
    const iconOptions = ['film', 'clapperboard', 'star', 'sparkles', 'scroll-text', 'music', 'award', 'trophy', 'heart', 'eye', 'palette', 'globe', 'mic', 'tv', 'camera'];

    return `
    <div>
        <!-- Add Category Form -->
        <div class="bg-navy-800/30 border border-navy-700/30 rounded-xl p-5 mb-6">
            <h3 class="font-display text-lg font-semibold text-navy-100 mb-4 flex items-center gap-2">
                <i data-lucide="plus-circle" class="w-5 h-5 text-gold-400"></i> Adicionar Categoria
            </h3>
            <form onsubmit="handleAddCategory(event)" class="flex flex-col sm:flex-row gap-3">
                <input type="text" id="cat-name" required placeholder="Nome da categoria" 
                    class="flex-1 px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50">
                <select id="cat-icon" class="px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 text-sm focus:border-gold-500/50">
                    ${iconOptions.map(i => `<option value="${i}">${i}</option>`).join('')}
                </select>
                <button type="submit" class="gold-bg-gradient text-navy-900 font-semibold px-6 py-2.5 rounded-lg text-sm hover:opacity-90 transition whitespace-nowrap">
                    Adicionar
                </button>
            </form>
        </div>

        <!-- Categories List -->
        <div class="space-y-3">
            ${categories.map(cat => `
                <div class="flex items-center gap-3 bg-navy-800/30 border border-navy-700/30 rounded-xl p-4 group">
                    <div class="w-10 h-10 rounded-lg gold-bg-gradient flex items-center justify-center flex-shrink-0">
                        <i data-lucide="${cat.icon || 'award'}" class="w-5 h-5 text-navy-900"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <span class="font-medium text-navy-100">${cat.name}</span>
                    </div>
                    <button onclick="handleDeleteCategory('${cat.id}')" class="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-2 transition-all" title="Remover">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            `).join('')}
            ${categories.length === 0 ? '<p class="text-center text-navy-500 py-8">Nenhuma categoria cadastrada</p>' : ''}
        </div>
    </div>
    `;
}

async function handleAddCategory(e) {
    e.preventDefault();
    const name = document.getElementById('cat-name').value.trim();
    const icon = document.getElementById('cat-icon').value;
    if (!name) return;

    try {
        await db.collection('categories').add({
            name, icon,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        showToast('Categoria adicionada com sucesso!', 'success');
    } catch (error) {
        console.error('Add category error:', error);
        showToast('Erro ao adicionar categoria', 'error');
    }
}

async function handleDeleteCategory(catId) {
    if (!confirm('Tem certeza que deseja remover esta categoria? Isso também removerá todas as indicações e votos associados.')) return;
    
    try {
        const batch = db.batch();

        // Delete category
        batch.delete(db.collection('categories').doc(catId));

        // Find and delete related nominations
        const nomSnapshot = await db.collection('nominations').where('categoryId', '==', catId).get();
        nomSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });

        // Find and delete related votes
        const voteSnapshot = await db.collection('votes').where('categoryId', '==', catId).get();
        voteSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });

        await batch.commit();
        showToast('Categoria removida', 'info');
    } catch (error) {
        console.error('Delete category error:', error);
        showToast('Erro ao remover categoria', 'error');
    }
}

function renderAdminFilms() {
    const { films } = appData;

    return `
    <div>
        <!-- Add Film Form -->
        <div class="bg-navy-800/30 border border-navy-700/30 rounded-xl p-5 mb-6">
            <h3 class="font-display text-lg font-semibold text-navy-100 mb-4 flex items-center gap-2">
                <i data-lucide="plus-circle" class="w-5 h-5 text-gold-400"></i> Adicionar Filme
            </h3>
            <form onsubmit="handleAddFilm(event)" class="space-y-3">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" id="film-title" required placeholder="Título do filme" 
                        class="px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50">
                    <input type="number" id="film-year" required placeholder="Ano" min="1900" max="2030"
                        class="px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50">
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" id="film-director" required placeholder="Diretor(a)"
                        class="px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50">
                    <input type="url" id="film-image" placeholder="URL da imagem (opcional)"
                        class="px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 placeholder-navy-500 text-sm focus:border-gold-500/50">
                </div>
                <button type="submit" class="gold-bg-gradient text-navy-900 font-semibold px-6 py-2.5 rounded-lg text-sm hover:opacity-90 transition">
                    Adicionar Filme
                </button>
            </form>
        </div>

        <!-- Films List -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${films.map(film => `
                <div class="bg-navy-800/30 border border-navy-700/30 rounded-xl overflow-hidden group">
                    <div class="aspect-[16/9] overflow-hidden relative">
                        <img src="${film.image}" alt="${film.title}" class="w-full h-full object-cover" onerror="this.src='http://static.photos/minimal/640x360/1'">
                        <button onclick="handleDeleteFilm('${film.id}')" class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-lg transition-all" title="Remover">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                    <div class="p-4">
                        <h3 class="font-display font-semibold text-navy-100">${film.title}</h3>
                        <p class="text-xs text-navy-400">${film.director} • ${film.year}</p>
                    </div>
                </div>
            `).join('')}
            ${films.length === 0 ? '<p class="col-span-full text-center text-navy-500 py-8">Nenhum filme cadastrado</p>' : ''}
        </div>
    </div>
    `;
}

async function handleAddFilm(e) {
    e.preventDefault();
    const title = document.getElementById('film-title').value.trim();
    const year = parseInt(document.getElementById('film-year').value);
    const director = document.getElementById('film-director').value.trim();
    const image = document.getElementById('film-image').value.trim() || `http://static.photos/cinema/640x360/${Math.floor(Math.random() * 999)}`;

    if (!title || !director) return;

    try {
        await db.collection('films').add({
            title, year, director, image,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        showToast('Filme adicionado com sucesso!', 'success');
    } catch (error) {
        console.error('Add film error:', error);
        showToast('Erro ao adicionar filme', 'error');
    }
}

async function handleDeleteFilm(filmId) {
    if (!confirm('Tem certeza que deseja remover este filme? Isso também removerá todas as indicações e votos associados.')) return;
    
    try {
        const batch = db.batch();

        // Delete film
        batch.delete(db.collection('films').doc(filmId));

        // Find and delete related nominations
        const nomSnapshot = await db.collection('nominations').where('filmId', '==', filmId).get();
        const removedNomIds = nomSnapshot.docs.map(doc => doc.id);
        nomSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });

        // Find and delete related votes (votes reference nominationId)
        for (const nomId of removedNomIds) {
            const voteSnapshot = await db.collection('votes').where('nominationId', '==', nomId).get();
            voteSnapshot.docs.forEach(doc => {
                batch.delete(doc.ref);
            });
        }

        await batch.commit();
        showToast('Filme removido', 'info');
    } catch (error) {
        console.error('Delete film error:', error);
        showToast('Erro ao remover filme', 'error');
    }
}

function renderAdminNominations() {
    const { categories, films, nominations } = appData;

    return `
    <div>
        <!-- Add Nomination Form -->
        <div class="bg-navy-800/30 border border-navy-700/30 rounded-xl p-5 mb-6">
            <h3 class="font-display text-lg font-semibold text-navy-100 mb-4 flex items-center gap-2">
                <i data-lucide="plus-circle" class="w-5 h-5 text-gold-400"></i> Indicar Filme a Categoria
            </h3>
            <form onsubmit="handleAddNomination(event)" class="flex flex-col sm:flex-row gap-3">
                <select id="nom-category" required class="flex-1 px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 text-sm focus:border-gold-500/50">
                    <option value="">Selecione a categoria</option>
                    ${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                </select>
                <select id="nom-film" required class="flex-1 px-4 py-2.5 bg-navy-900/50 border border-navy-600/50 rounded-lg text-navy-100 text-sm focus:border-gold-500/50">
                    <option value="">Selecione o filme</option>
                    ${films.map(f => `<option value="${f.id}">${f.title} (${f.year})</option>`).join('')}
                </select>
                <button type="submit" class="gold-bg-gradient text-navy-900 font-semibold px-6 py-2.5 rounded-lg text-sm hover:opacity-90 transition whitespace-nowrap">
                    Indicar
                </button>
            </form>
        </div>

        <!-- Nominations by Category -->
        <div class="space-y-6">
            ${categories.map(cat => {
                const catNoms = nominations.filter(n => n.categoryId === cat.id);
                if (catNoms.length === 0) return '';
                
                return `
                <div class="bg-navy-800/30 border border-navy-700/30 rounded-xl p-5">
                    <h3 class="font-display text-base font-semibold text-navy-100 mb-3 flex items-center gap-2">
                        <i data-lucide="${cat.icon || 'award'}" class="w-4 h-4 text-gold-400"></i>
                        ${cat.name}
                    </h3>
                    <div class="space-y-2">
                        ${catNoms.map(nom => {
                            const film = films.find(f => f.id === nom.filmId);
                            if (!film) return '';
                            return `
                            <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-navy-700/20 group">
                                <img src="${film.image}" alt="${film.title}" class="w-10 h-10 rounded-lg object-cover flex-shrink-0" onerror="this.src='http://static.photos/minimal/200x200/1'">
                                <span class="flex-1 text-sm text-navy-200">${film.title} <span class="text-navy-500">(${film.year})</span></span>
                                <button onclick="handleDeleteNomination('${nom.id}')" class="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-1 transition-all" title="Remover indicação">
                                    <i data-lucide="x" class="w-4 h-4"></i>
                                </button>
                            </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                `;
            }).join('')}
            ${nominations.length === 0 ? '<p class="text-center text-navy-500 py-8">Nenhuma indicação cadastrada</p>' : ''}
        </div>
    </div>
    `;
}

async function handleAddNomination(e) {
    e.preventDefault();
    const categoryId = document.getElementById('nom-category').value;
    const filmId = document.getElementById('nom-film').value;

    if (!categoryId || !filmId) {
        showToast('Selecione categoria e filme', 'warning');
        return;
    }

    // Check for duplicate in memory
    if (appData.nominations.find(n => n.categoryId === categoryId && n.filmId === filmId)) {
        showToast('Este filme já está indicado nesta categoria', 'warning');
        return;
    }

    try {
        await db.collection('nominations').add({
            categoryId, filmId,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        showToast('Filme indicado com sucesso!', 'success');
    } catch (error) {
        console.error('Add nomination error:', error);
        showToast('Erro ao indicar filme', 'error');
    }
}

async function handleDeleteNomination(nomId) {
    try {
        const batch = db.batch();

        // Delete nomination
        batch.delete(db.collection('nominations').doc(nomId));

        // Delete related votes
        const voteSnapshot = await db.collection('votes').where('nominationId', '==', nomId).get();
        voteSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });

        await batch.commit();
        showToast('Indicação removida', 'info');
    } catch (error) {
        console.error('Delete nomination error:', error);
        showToast('Erro ao remover indicação', 'error');
    }
}

function renderAdminUsers() {
    const { users, votes } = appData;

    return `
    <div>
        <div class="bg-navy-800/30 border border-navy-700/30 rounded-xl overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-sm">
                    <thead>
                        <tr class="border-b border-navy-700/30">
                            <th class="text-left px-4 py-3 text-navy-400 font-medium">Usuário</th>
                            <th class="text-left px-4 py-3 text-navy-400 font-medium">Nome</th>
                            <th class="text-left px-4 py-3 text-navy-400 font-medium">Tipo</th>
                            <th class="text-left px-4 py-3 text-navy-400 font-medium">Votos</th>
                            <th class="text-right px-4 py-3 text-navy-400 font-medium">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(u => {
                            const userVotes = votes.filter(v => v.userId === u.id).length;
                            return `
                            <tr class="border-b border-navy-700/20 hover:bg-navy-800/20">
                                <td class="px-4 py-3 text-navy-200 font-medium">${u.username}</td>
                                <td class="px-4 py-3 text-navy-300">${u.name || '-'}</td>
                                <td class="px-4 py-3">
                                    <span class="px-2 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-gold-500/20 text-gold-400' : 'bg-navy-600/30 text-navy-300'}">
                                        ${u.role === 'admin' ? '👑 Admin' : '👤 Usuário'}
                                    </span>
                                </td>
                                <td class="px-4 py-3 text-navy-300">${userVotes}</td>
                                <td class="px-4 py-3 text-right">
                                    ${u.role !== 'admin' ? `
                                        <button onclick="handleDeleteUser('${u.id}')" class="text-red-400 hover:text-red-300 transition-colors p-1" title="Remover usuário">
                                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                                        </button>
                                    ` : ''}
                                </td>
                            </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        ${users.length === 0 ? '<p class="text-center text-navy-500 py-8">Nenhum usuário cadastrado</p>' : ''}
    </div>
    `;
}

async function handleDeleteUser(userId) {
    if (!confirm('Tem certeza que deseja remover este usuário? Isso também removerá todos os votos dele.')) return;
    
    try {
        const batch = db.batch();

        // Delete user
        batch.delete(db.collection('users').doc(userId));

        // Delete user votes
        const voteSnapshot = await db.collection('votes').where('userId', '==', userId).get();
        voteSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });

        await batch.commit();

        // If deleted user is current user, logout
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            logout();
            return;
        }

        showToast('Usuário removido', 'info');
    } catch (error) {
        console.error('Delete user error:', error);
        showToast('Erro ao remover usuário', 'error');
    }
}

// ========================================
// 🔄 RESET DATA (Admin)
// ========================================
async function resetAllData() {
    if (!confirm('⚠️ ATENÇÃO: Isso apagará TODOS os dados e restaurará os dados padrão. Continuar?')) return;
    
    try {
        // Delete all collections
        const collections = ['users', 'categories', 'films', 'nominations', 'votes'];
        for (const col of collections) {
            const snapshot = await db.collection(col).get();
            const batch = db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            if (!snapshot.empty) await batch.commit();
        }

        // Seed default data
        await seedDefaultData();
        showToast('Dados restaurados para o padrão', 'info');
        logout();
    } catch (error) {
        console.error('Reset error:', error);
        showToast('Erro ao restaurar dados', 'error');
    }
}

// ========================================
// 🚀 APP INITIALIZATION
// ========================================
async function initApp() {
    if (!firebaseReady) {
        renderPage();
        return;
    }

    // Show loading
    document.getElementById('main-content').innerHTML = renderLoadingPage();
    lucide.createIcons();

    try {
        // Load all data
        await loadAllData();

        // Seed if empty
        if (appData.categories.length === 0 && appData.users.length === 0) {
            await seedDefaultData();
            // Reload after seeding
            await loadAllData();
        }

        // Setup real-time listeners
        setupListeners();

        // Initial render
        renderPage();
    } catch (error) {
        console.error('App initialization error:', error);
        document.getElementById('main-content').innerHTML = `
            <div class="page-transition">
                <section class="min-h-[80vh] flex items-center justify-center py-12">
                    <div class="max-w-md mx-4 text-center">
                        <div class="text-5xl mb-4">⚠️</div>
                        <h2 class="font-display text-2xl font-bold text-navy-100 mb-2">Erro de Conexão</h2>
                        <p class="text-navy-400 mb-4">Não foi possível conectar ao Firebase. Verifique sua configuração e conexão com a internet.</p>
                        <p class="text-xs text-navy-500 mb-6 bg-navy-800/50 p-3 rounded-lg font-mono">${error.message}</p>
                        <button onclick="initApp()" class="gold-bg-gradient text-navy-900 font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 transition">
                            Tentar Novamente
                        </button>
                    </div>
                </section>
            </div>
        `;
        lucide.createIcons();
    }
}

// Start the app
initApp();

// Handle hash navigation
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (hash) navigateTo(hash);
});