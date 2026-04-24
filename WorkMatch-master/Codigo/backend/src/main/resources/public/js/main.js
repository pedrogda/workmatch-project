
document.addEventListener('DOMContentLoaded', function() {
    // Inicializa todos os serviços
    initializeApplication();
});

// Inicializa a aplicação
function initializeApplication() {
    
    if (authService.isAuthenticated()) {
        // Carrega perfil do usuário se necessário
        authService.loadUserProfile();
    }
    
    
    const currentPage = getCurrentPageName();
    
    switch (currentPage) {
        case 'index':
            initializeHomePage();
            break;
        case 'auth':
            initializeAuthPage();
            break;
        case 'vagas':
            initializeJobsPage();
            break;
        case 'detalhes-vaga':
            initializeJobDetailsPage();
            break;
        case 'gerenciar-vagas':
            initializeManageJobsPage();
            break;
        case 'editar-vaga':
            initializeEditJobPage();
            break;
        case 'editar-perfil':
            initializeEditProfilePage();
            break;
        case 'minhas-candidaturas':
            initializeMyApplicationsPage();
            break;
    }
    
    
    protectAuthenticatedPages();
}


function initializeHomePage() {
    loadFeaturedJobs();
    bindSearchForm();
}


function initializeAuthPage() {
    
    if (authService.isAuthenticated()) {
        redirectBasedOnUserType();
        return;
    }
    
    initializeAuthTabs();
    bindAuthForms();
    
    
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    if (mode === 'signup') {
        switchToSignupTab();
    }
}

// Inicialização da página de vagas
function initializeJobsPage() {
    loadJobsWithFilters();
    bindJobFilters();
    bindPagination();
}

// Inicialização da página de detalhes da vaga
function initializeJobDetailsPage() {
    const jobId = getUrlParameter('id');
    if (jobId) {
        loadJobDetails(jobId);
        bindApplicationForm();
    } else {
        window.location.href = 'vagas.html';
    }
}

// Inicialização da página de gerenciamento de vagas
function initializeManageJobsPage() {
    
    if (!authService.isCompany()) {
        window.location.href = 'index.html';
        return;
    }
    
    loadCompanyJobs();
    bindJobManagementActions();
    loadDashboardStats();
}

// Inicialização da página de edição de vaga
function initializeEditJobPage() {
    
    if (!authService.isCompany()) {
        window.location.href = 'index.html';
        return;
    }
    
    const jobId = getUrlParameter('id');
    if (jobId) {
        loadJobForEdit(jobId);
    }
    
    bindJobForm();
}

// Inicialização da página de edição de perfil
function initializeEditProfilePage() {
   
    if (!authService.isAuthenticated()) {
        window.location.href = 'auth.html';
        return;
    }
    
    loadUserProfile();
    bindProfileTabs();
    bindProfileForms();
}

// Inicialização da página de candidaturas
function initializeMyApplicationsPage() {
    
    if (!authService.isStudent()) {
        window.location.href = 'index.html';
        return;
    }
    
    loadStudentApplications();
}

// Carrega vagas em destaque
async function loadFeaturedJobs() {
    try {
        const jobsGrid = document.getElementById('jobsGrid');
        if (!jobsGrid) return;
        
        uiService.showLoading(jobsGrid);
        
        const result = await jobsService.searchJobs({ limit: 6 });
        uiService.renderJobCards(result.jobs, 'jobsGrid');
        
    } catch (error) {
        console.error('Erro ao carregar vagas em destaque:', error);
        uiService.showMessage('Erro ao carregar vagas em destaque', 'error');
    }
}


async function loadJobsWithFilters() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const filters = Object.fromEntries(urlParams.entries());
        
        const result = await jobsService.searchJobs(filters);
        uiService.renderJobsList(result.jobs, 'jobsList');
        updateResultsCount(result.total);
        updatePagination(result.page, result.totalPages);
        
        
        fillFilterFields(filters);
        
    } catch (error) {
        console.error('Erro ao carregar vagas:', error);
        uiService.showMessage('Erro ao carregar vagas', 'error');
    }
}

// Carrega detalhes de uma vaga
async function loadJobDetails(jobId) {
    try {
        const job = await jobsService.getJobById(jobId);
        if (!job) {
            window.location.href = 'vagas.html';
            return;
        }
        
        renderJobDetails(job);
        loadRelatedJobs(job.area, jobId);
        
       
        if (authService.isStudent()) {
            const hasApplied = await applicationsService.hasAppliedToJob(jobId);
            updateApplyButton(hasApplied);
        }
        
    } catch (error) {
        console.error('Erro ao carregar detalhes da vaga:', error);
        uiService.showMessage('Erro ao carregar detalhes da vaga', 'error');
    }
}

// Carrega vagas da empresa
async function loadCompanyJobs() {
    try {
        const currentUser = authService.getCurrentUser();
        const companyId = currentUser.perfil?.id_perfil_empresa || currentUser.id_usuario;
        
        const jobs = await jobsService.getCompanyJobs(companyId);
        renderCompanyJobsTable(jobs);
        
    } catch (error) {
        console.error('Erro ao carregar vagas da empresa:', error);
        uiService.showMessage('Erro ao carregar vagas da empresa', 'error');
    }
}

// Carrega estatísticas do dashboard
async function loadDashboardStats() {
    try {
        const currentUser = authService.getCurrentUser();
        const companyId = currentUser.perfil?.id_perfil_empresa || currentUser.id_usuario;
        
        
        const stats = {
            totalJobs: 5,
            totalApplications: 23,
            totalViews: 156,
            totalHired: 3
        };
        
        updateDashboardStats(stats);
        
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
    }
}


function bindSearchForm() {
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(searchForm);
            const filters = Object.fromEntries(formData.entries());
            
            
            Object.keys(filters).forEach(key => {
                if (!filters[key]) delete filters[key];
            });
            
            
            const params = new URLSearchParams(filters);
            window.location.href = `vagas.html?${params.toString()}`;
        });
    }
}

// Vincula abas de autenticação
function initializeAuthTabs() {
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    
    authTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            
            authTabs.forEach(t => t.classList.remove('active'));
            authForms.forEach(f => f.classList.remove('active'));
            
            
            this.classList.add('active');
            document.querySelector(`[data-form="${targetTab}"]`).classList.add('active');
        });
    });
}

// Vincula formulários de autenticação
function bindAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
}

// Manipula login
async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const senha = formData.get('password');
    
    try {
        const result = await authService.login(email, senha);
        
        if (result.success) {
            uiService.showMessage('Login realizado com sucesso!', 'success');
            redirectBasedOnUserType();
        } else {
            uiService.showMessage(result.error, 'error');
        }
    } catch (error) {
        uiService.showMessage('Erro no login: ' + error.message, 'error');
    }
}

// Manipula cadastro
async function handleSignup(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        nome: formData.get('name'),
        email: formData.get('email'),
        senha: formData.get('password'),
        tipo: formData.get('userType')
    };
    
    // Validações básicas
    if (formData.get('password') !== formData.get('confirmPassword')) {
        uiService.showMessage('As senhas não coincidem', 'error');
        return;
    }
    
    try {
        const result = await authService.register(userData);
        
        if (result.success) {
            uiService.showMessage('Cadastro realizado com sucesso!', 'success');
            
            window.location.href = 'editar-perfil.html';
        } else {
            uiService.showMessage(result.error, 'error');
        }
    } catch (error) {
        uiService.showMessage('Erro no cadastro: ' + error.message, 'error');
    }
}

// Redireciona baseado no tipo de usuário
function redirectBasedOnUserType() {
    if (authService.isCompany()) {
        window.location.href = 'gerenciar-vagas.html';
    } else {
        window.location.href = 'index.html';
    }
}

// Protege páginas que requerem autenticação
function protectAuthenticatedPages() {
    const protectedPages = ['gerenciar-vagas', 'editar-vaga', 'editar-perfil', 'minhas-candidaturas'];
    const currentPage = getCurrentPageName();
    
    if (protectedPages.includes(currentPage) && !authService.isAuthenticated()) {
        window.location.href = 'auth.html';
    }
    
    
    const companyPages = ['gerenciar-vagas', 'editar-vaga'];
    if (companyPages.includes(currentPage) && !authService.isCompany()) {
        window.location.href = 'index.html';
    }
    
    
    const studentPages = ['minhas-candidaturas'];
    if (studentPages.includes(currentPage) && !authService.isStudent()) {
        window.location.href = 'index.html';
    }
}


function getCurrentPageName() {
    const path = window.location.pathname;
    const page = path.split('/').pop().split('.')[0];
    return page === '' ? 'index' : page;
}

function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

function switchToSignupTab() {
    const signupTab = document.querySelector('[data-tab="signup"]');
    if (signupTab) {
        signupTab.click();
    }
}

// Funções auxiliares para renderização (serão implementadas conforme necessário)
function renderJobDetails(job) {
    // TODO: Implementar renderização dos detalhes da vaga
}

function updateResultsCount(total) {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        resultsCount.textContent = `${total} vagas encontradas`;
    }
}

function updatePagination(currentPage, totalPages) {
    // TODO: Implementar atualização da paginação
}

function fillFilterFields(filters) {
    // TODO: Implementar preenchimento dos campos de filtro
}

function loadRelatedJobs(area, excludeJobId) {
    // TODO: Implementar carregamento de vagas relacionadas
}

function updateApplyButton(hasApplied) {
    const applyBtn = document.getElementById('applyBtn');
    if (applyBtn) {
        if (hasApplied) {
            applyBtn.textContent = 'Já candidatado';
            applyBtn.disabled = true;
            applyBtn.classList.add('btn-secondary');
            applyBtn.classList.remove('btn-primary');
        }
    }
}

function renderCompanyJobsTable(jobs) {
    // TODO: Implementar renderização da tabela de vagas da empresa
}

function updateDashboardStats(stats) {
    // TODO: Implementar atualização das estatísticas do dashboard
}