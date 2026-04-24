
class UIService {
    constructor() {
        this.currentPage = this.getCurrentPageName();
        this.initializeUI();
    }
    
   
    initializeUI() {
        this.updateNavbar();
        this.bindGlobalEvents();
        this.initializePageSpecificUI();
    }
    
   
    updateNavbar() {
        const authButtons = document.querySelector('.auth-buttons');
        if (!authButtons) return;
        
        if (authService.isAuthenticated()) {
            const user = authService.getCurrentUser();
            this.renderAuthenticatedNavbar(authButtons, user);
        } else {
            this.renderUnauthenticatedNavbar(authButtons);
        }
    }
    
    
    renderAuthenticatedNavbar(container, user) {
        const isCompany = authService.isCompany();
        
        container.innerHTML = `
            ${isCompany ? '<a href="gerenciar-vagas.html" class="btn btn-outline">Painel</a>' : ''}
            <div class="user-menu">
                <button class="btn btn-secondary user-menu-btn" id="userMenuBtn">
                    <span>${user.nome}</span>
                    <span>▼</span>
                </button>
                <div class="user-dropdown" id="userDropdown">
                    <a href="editar-perfil.html" class="dropdown-item">Meu Perfil</a>
                    ${!isCompany ? '<a href="minhas-candidaturas.html" class="dropdown-item">Minhas Candidaturas</a>' : ''}
                    <button class="dropdown-item" id="logoutBtn">Sair</button>
                </div>
            </div>
        `;
        
        this.bindUserMenuEvents();
    }
    
    
    renderUnauthenticatedNavbar(container) {
        container.innerHTML = `
            <a href="auth.html" class="btn btn-outline">Entrar</a>
            <a href="auth.html?mode=signup" class="btn btn-primary">Cadastrar</a>
        `;
    }
    
    // Vincula eventos do menu do usuário
    bindUserMenuEvents() {
        const userMenuBtn = document.getElementById('userMenuBtn');
        const userDropdown = document.getElementById('userDropdown');
        const logoutBtn = document.getElementById('logoutBtn');
        
        if (userMenuBtn && userDropdown) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('active');
            });
            
            // Fecha dropdown ao clicar fora
            document.addEventListener('click', () => {
                userDropdown.classList.remove('active');
            });
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                await authService.logout();
                window.location.href = 'index.html';
            });
        }
    }
    
    // Vincula eventos globais
    bindGlobalEvents() {
        
        const searchForms = document.querySelectorAll('#searchForm, .search-form');
        searchForms.forEach(form => {
            form.addEventListener('submit', this.handleSearchSubmit.bind(this));
        });
        
        // Links de navegação
        document.addEventListener('click', (e) => {
            if (e.target.matches('a[href*="detalhes-vaga.html"]')) {
                e.preventDefault();
                const jobId = this.extractJobIdFromElement(e.target);
                if (jobId) {
                    window.location.href = `detalhes-vaga.html?id=${jobId}`;
                }
            }
        });
    }
    
    // Inicializa UI específica da página
    initializePageSpecificUI() {
        switch (this.currentPage) {
            case 'index':
                this.initializeHomePage();
                break;
            case 'auth':
                this.initializeAuthPage();
                break;
            case 'vagas':
                this.initializeJobsPage();
                break;
            case 'detalhes-vaga':
                this.initializeJobDetailsPage();
                break;
            case 'gerenciar-vagas':
                this.initializeManageJobsPage();
                break;
            case 'editar-vaga':
                this.initializeEditJobPage();
                break;
            case 'editar-perfil':
                this.initializeEditProfilePage();
                break;
        }
    }
    
    // Inicializa página inicial
    initializeHomePage() {
        this.loadFeaturedJobs();
    }
    
    // Inicializa página de autenticação
    initializeAuthPage() {
        this.initializeAuthTabs();
        this.bindAuthForms();
    }

    // Inicializa tabs de autenticação
    initializeAuthTabs() {
        const tabs = document.querySelectorAll('.auth-tab');
        const forms = document.querySelectorAll('.auth-form');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTab = tab.dataset.tab;

                // Atualiza tabs ativas
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Atualiza forms ativos
                forms.forEach(form => {
                    if (form.dataset.form === targetTab) {
                        form.classList.add('active');
                    } else {
                        form.classList.remove('active');
                    }
                });
            });
        });

        // Verifica URL para modo específico
        const mode = this.getUrlParameter('mode');
        if (mode === 'signup') {
            const signupTab = document.querySelector('.auth-tab[data-tab="signup"]');
            if (signupTab) signupTab.click();
        }
    }

    // Vincula formulários de autenticação
    bindAuthForms() {
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');

        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = document.getElementById('loginEmail').value;
                const senha = document.getElementById('loginPassword').value;

                const result = await authService.login(email, senha);

                if (result.success) {
                    this.showMessage('Login realizado com sucesso!', 'success');
                    window.location.href = 'index.html';
                } else {
                    this.showMessage(result.error || 'Erro ao fazer login', 'error');
                }
            });
        }

        if (signupForm) {
            signupForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const nome = document.getElementById('signupName').value;
                const email = document.getElementById('signupEmail').value;
                const senha = document.getElementById('signupPassword').value;
                const confirmSenha = document.getElementById('confirmPassword').value;
                const userType = document.getElementById('userType').value;

                if (senha !== confirmSenha) {
                    this.showMessage('As senhas não coincidem', 'error');
                    return;
                }

                // Mapeia userType do HTML para os tipos do CONFIG
                const tipo = userType === 'company' ? CONFIG.USER_TYPES.EMPRESA : CONFIG.USER_TYPES.ESTUDANTE;

                const result = await authService.register({ nome, email, senha, tipo });

                if (result.success) {
                    this.showMessage('Conta criada com sucesso!', 'success');
                    window.location.href = 'index.html';
                } else {
                    this.showMessage(result.error || 'Erro ao criar conta', 'error');
                }
            });
        }
    }
    
    // Inicializa página de vagas
    initializeJobsPage() {
        this.loadAllJobs();
        this.bindJobFilters();
    }

    // Vincula filtros de vagas
    bindJobFilters() {
        const filterForm = document.querySelector('.filters-form, #filtersForm');
        if (filterForm) {
            filterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(filterForm);
                const filters = Object.fromEntries(formData.entries());
                this.loadAllJobs(filters);
            });
        }

        // Filtros de ordenação
        const sortSelect = document.getElementById('sortBy');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.loadAllJobs({ sort: e.target.value });
            });
        }
    }
    
    // Inicializa página de detalhes da vaga
    initializeJobDetailsPage() {
        const jobId = this.getUrlParameter('id');
        if (jobId) {
            this.loadJobDetails(jobId);
        }
    }

    // Inicializa página de gerenciamento de vagas
    initializeManageJobsPage() {
        if (!authService.isCompany()) {
            window.location.href = 'index.html';
            return;
        }
        this.loadCompanyJobs();
    }

    // Carrega vagas da empresa
    async loadCompanyJobs() {
        try {
            const user = authService.getCurrentUser();
            const companyId = user?.perfil?.id_perfil_empresa || 1;
            const jobs = await jobsService.getCompanyJobs(companyId);
            this.renderCompanyJobs(jobs);
        } catch (error) {
            console.error('Erro ao carregar vagas da empresa:', error);
        }
    }

    // Renderiza vagas da empresa
    renderCompanyJobs(jobs) {
        const container = document.querySelector('.company-jobs-list, #companyJobsList');
        if (!container) return;

        if (jobs.length === 0) {
            container.innerHTML = '<p class="no-jobs">Nenhuma vaga cadastrada ainda.</p>';
            return;
        }

        container.innerHTML = jobs.map(job => `
            <div class="company-job-item" data-job-id="${job.id_vaga}">
                <div class="job-info">
                    <h3>${job.titulo}</h3>
                    <p>${job.descricao}</p>
                    <div class="job-meta">
                        <span>Status: ${job.status === CONFIG.JOB_STATUS.ABERTA ? 'Aberta' : 'Fechada'}</span>
                        <span>${this.formatDate(job.data_publicacao)}</span>
                    </div>
                </div>
                <div class="job-actions">
                    <a href="editar-vaga.html?id=${job.id_vaga}" class="btn btn-secondary btn-small">Editar</a>
                    <button class="btn btn-danger btn-small delete-job-btn" data-job-id="${job.id_vaga}">Excluir</button>
                </div>
            </div>
        `).join('');

        // Vincula eventos de exclusão
        container.querySelectorAll('.delete-job-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const jobId = e.target.dataset.jobId;
                if (confirm('Tem certeza que deseja excluir esta vaga?')) {
                    await this.deleteJob(jobId);
                }
            });
        });
    }

    // Exclui vaga
    async deleteJob(jobId) {
        try {
            const result = await jobsService.deleteJob(jobId);
            if (result.success) {
                this.showMessage('Vaga excluída com sucesso!', 'success');
                this.loadCompanyJobs();
            } else {
                this.showMessage(result.error || 'Erro ao excluir vaga', 'error');
            }
        } catch (error) {
            console.error('Erro ao excluir vaga:', error);
            this.showMessage('Erro ao excluir vaga', 'error');
        }
    }

    // Inicializa página de edição de vaga
    initializeEditJobPage() {
        if (!authService.isCompany()) {
            window.location.href = 'index.html';
            return;
        }

        const jobId = this.getUrlParameter('id');
        if (jobId) {
            this.loadJobForEdit(jobId);
        }

        this.bindEditJobForm();
    }

    // Carrega vaga para edição
    async loadJobForEdit(jobId) {
        try {
            const job = await jobsService.getJobById(jobId);
            if (job) {
                this.fillJobForm(job);
            }
        } catch (error) {
            console.error('Erro ao carregar vaga para edição:', error);
        }
    }

    // Preenche formulário com dados da vaga
    fillJobForm(job) {
        const fields = ['titulo', 'descricao', 'salario', 'modalidade', 'localizacao', 'area', 'requisitos', 'beneficios', 'carga_horaria', 'duracao'];

        fields.forEach(field => {
            const input = document.getElementById(field);
            if (input && job[field] !== undefined) {
                input.value = job[field] || '';
            }
        });
    }

    // Vincula formulário de edição de vaga
    bindEditJobForm() {
        const editJobForm = document.getElementById('editJobForm');
        if (!editJobForm) return;

        editJobForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const jobId = this.getUrlParameter('id');

            const formData = new FormData(editJobForm);
            const jobData = Object.fromEntries(formData.entries());

            let result;
            if (jobId) {
                result = await jobsService.updateJob(jobId, jobData);
            } else {
                result = await jobsService.createJob(jobData);
            }

            if (result.success) {
                this.showMessage(jobId ? 'Vaga atualizada com sucesso!' : 'Vaga criada com sucesso!', 'success');
                window.location.href = 'gerenciar-vagas.html';
            } else {
                this.showMessage(result.error || 'Erro ao salvar vaga', 'error');
            }
        });
    }

    // Inicializa página de edição de perfil
    initializeEditProfilePage() {
        if (!authService.isAuthenticated()) {
            window.location.href = 'auth.html';
            return;
        }

        this.loadProfileForEdit();
        this.bindEditProfileForm();
    }

    // Carrega perfil para edição
    async loadProfileForEdit() {
        try {
            const user = authService.getCurrentUser();
            if (!user || !user.perfil) return;

            this.fillProfileForm(user);
        } catch (error) {
            console.error('Erro ao carregar perfil:', error);
        }
    }

    // Preenche formulário de perfil
    fillProfileForm(user) {
        const nameInput = document.getElementById('nome');
        if (nameInput) nameInput.value = user.nome || '';

        if (authService.isStudent()) {
            const fields = ['instituicao', 'curso', 'resumo_profissional', 'link_portfolio'];
            fields.forEach(field => {
                const input = document.getElementById(field);
                if (input && user.perfil[field] !== undefined) {
                    input.value = user.perfil[field] || '';
                }
            });
        } else if (authService.isCompany()) {
            const fields = ['nome_empresa', 'cnpj', 'descricao'];
            fields.forEach(field => {
                const input = document.getElementById(field);
                if (input && user.perfil[field] !== undefined) {
                    input.value = user.perfil[field] || '';
                }
            });
        }
    }

    // Vincula formulário de edição de perfil
    bindEditProfileForm() {
        const editProfileForm = document.getElementById('editProfileForm');
        if (!editProfileForm) return;

        editProfileForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = new FormData(editProfileForm);
            const profileData = Object.fromEntries(formData.entries());

            try {
                const profilesService = window.profilesService;
                if (!profilesService) {
                    this.showMessage('Serviço de perfis não disponível', 'error');
                    return;
                }

                const result = await profilesService.updateProfile(profileData);

                if (result.success) {
                    this.showMessage('Perfil atualizado com sucesso!', 'success');
                } else {
                    this.showMessage(result.error || 'Erro ao atualizar perfil', 'error');
                }
            } catch (error) {
                console.error('Erro ao atualizar perfil:', error);
                this.showMessage('Erro ao atualizar perfil', 'error');
            }
        });
    }
    
    // Carrega vagas em destaque
    async loadFeaturedJobs() {
        try {
            const result = await jobsService.searchJobs({ limit: 6 });
            this.renderJobCards(result.jobs, 'jobsGrid');
        } catch (error) {
            console.error('Erro ao carregar vagas em destaque:', error);
        }
    }
    
    // Carrega todas as vagas
    async loadAllJobs(filters = {}) {
        try {
            const result = await jobsService.searchJobs(filters);
            this.renderJobsList(result.jobs, 'jobsList');
            this.updateResultsCount(result.total);
            this.updatePagination(result.page, result.totalPages);
        } catch (error) {
            console.error('Erro ao carregar vagas:', error);
        }
    }

    // Atualiza contador de resultados
    updateResultsCount(count) {
        const resultsCount = document.querySelector('.results-count, #resultsCount');
        if (resultsCount) {
            resultsCount.textContent = `${count} vaga${count !== 1 ? 's' : ''} encontrada${count !== 1 ? 's' : ''}`;
        }
    }

    // Atualiza paginação
    updatePagination(currentPage, totalPages) {
        const pagination = document.querySelector('.pagination, #pagination');
        if (!pagination || totalPages <= 1) {
            if (pagination) pagination.innerHTML = '';
            return;
        }

        let html = '';
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        pagination.innerHTML = html;

        // Vincula eventos de clique
        pagination.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                this.loadAllJobs({ page });
            });
        });
    }
    
    // Carrega detalhes de uma vaga
    async loadJobDetails(jobId) {
        try {
            const job = await jobsService.getJobById(jobId);
            if (job) {
                this.renderJobDetails(job);
                this.checkApplicationStatus(jobId);
            }
        } catch (error) {
            console.error('Erro ao carregar detalhes da vaga:', error);
        }
    }

    // Renderiza detalhes da vaga
    renderJobDetails(job) {
        const jobTitle = document.querySelector('.job-detail-title, #jobTitle');
        const jobCompany = document.querySelector('.job-detail-company, #jobCompany');
        const jobSalary = document.querySelector('.job-detail-salary, #jobSalary');
        const jobLocation = document.querySelector('.job-detail-location, #jobLocation');
        const jobModality = document.querySelector('.job-detail-modality, #jobModality');
        const jobDescription = document.querySelector('.job-detail-description, #jobDescription');
        const jobRequirements = document.querySelector('.job-detail-requirements, #jobRequirements');
        const jobBenefits = document.querySelector('.job-detail-benefits, #jobBenefits');

        if (jobTitle) jobTitle.textContent = job.titulo;
        if (jobCompany) jobCompany.textContent = job.empresa_nome;
        if (jobSalary) jobSalary.textContent = job.salario ? `R$ ${job.salario.toFixed(2)}` : 'A combinar';
        if (jobLocation) jobLocation.textContent = job.localizacao || 'Não informado';
        if (jobModality) jobModality.textContent = this.formatModality(job.modalidade);
        if (jobDescription) jobDescription.textContent = job.descricao;
        if (jobRequirements) jobRequirements.textContent = job.requisitos || 'Não informado';
        if (jobBenefits) jobBenefits.textContent = job.beneficios || 'Não informado';

        // Vincula botão de candidatura
        const applyBtn = document.querySelector('.apply-btn, #applyBtn');
        if (applyBtn && authService.isStudent()) {
            applyBtn.addEventListener('click', async () => {
                await this.applyToJob(job.id_vaga);
            });
        } else if (applyBtn) {
            applyBtn.style.display = 'none';
        }
    }

    // Verifica status da candidatura
    async checkApplicationStatus(jobId) {
        if (!authService.isStudent()) return;

        try {
            const applicationsService = window.applicationsService;
            if (!applicationsService) return;

            const applications = await applicationsService.getStudentApplications();
            const hasApplied = applications.some(app => app.id_vaga == jobId);

            const applyBtn = document.querySelector('.apply-btn, #applyBtn');
            if (applyBtn && hasApplied) {
                applyBtn.textContent = 'Já Candidatado';
                applyBtn.disabled = true;
            }
        } catch (error) {
            console.error('Erro ao verificar status da candidatura:', error);
        }
    }

    // Candidatar-se a uma vaga
    async applyToJob(jobId) {
        try {
            const applicationsService = window.applicationsService;
            if (!applicationsService) {
                this.showMessage('Serviço de candidaturas não disponível', 'error');
                return;
            }

            const result = await applicationsService.applyToJob(jobId);

            if (result.success) {
                this.showMessage('Candidatura enviada com sucesso!', 'success');
                this.checkApplicationStatus(jobId);
            } else {
                this.showMessage(result.error || 'Erro ao enviar candidatura', 'error');
            }
        } catch (error) {
            console.error('Erro ao candidatar-se:', error);
            this.showMessage('Erro ao enviar candidatura', 'error');
        }
    }
    
    // Renderiza cards de vagas
    renderJobCards(jobs, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = jobs.map(job => `
            <div class="job-card" data-job-id="${job.id_vaga}">
                <div class="job-card-header">
                    <div>
                        <h3 class="job-title">${job.titulo}</h3>
                        <p class="job-company">${job.empresa_nome}</p>
                    </div>
                    <div class="job-salary">
                        ${job.salario ? `R$ ${job.salario.toFixed(2)}` : 'A combinar'}
                    </div>
                </div>
                <div class="job-meta">
                    <span>📍 ${job.localizacao || 'Não informado'}</span>
                    <span>💼 ${this.formatModality(job.modalidade)}</span>
                    <span>🕒 ${this.formatDate(job.data_publicacao)}</span>
                </div>
                <div class="job-description">
                    ${job.descricao}
                </div>
                <div class="job-tags">
                    <span class="job-tag">${job.area}</span>
                    ${job.carga_horaria ? `<span class="job-tag">${job.carga_horaria}</span>` : ''}
                </div>
                <div class="job-footer">
                    <span class="job-date">${this.getRelativeTime(job.data_publicacao)}</span>
                    <a href="detalhes-vaga.html?id=${job.id_vaga}" class="btn btn-primary job-apply-btn">
                        Ver detalhes
                    </a>
                </div>
            </div>
        `).join('');
    }
    
    // Renderiza lista de vagas
    renderJobsList(jobs, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = jobs.map(job => `
            <div class="job-list-item" data-job-id="${job.id_vaga}">
                <div class="job-info">
                    <h3>${job.titulo}</h3>
                    <p class="job-company-info">${job.empresa_nome}</p>
                    <div class="job-location-info">
                        <span>📍 ${job.localizacao || 'Não informado'}</span>
                        <span>💼 ${this.formatModality(job.modalidade)}</span>
                        <span>💰 ${job.salario ? `R$ ${job.salario.toFixed(2)}` : 'A combinar'}</span>
                    </div>
                </div>
                <div class="job-actions">
                    <span class="job-date">${this.getRelativeTime(job.data_publicacao)}</span>
                    <a href="detalhes-vaga.html?id=${job.id_vaga}" class="btn btn-primary btn-small">
                        Ver detalhes
                    </a>
                </div>
            </div>
        `).join('');
    }
    
    // Utilitários de formatação
    formatModality(modality) {
        const modalityMap = {
            [CONFIG.JOB_MODALITY.PRESENCIAL]: 'Presencial',
            [CONFIG.JOB_MODALITY.REMOTO]: 'Remoto',
            [CONFIG.JOB_MODALITY.HIBRIDO]: 'Híbrido'
        };
        return modalityMap[modality] || modality;
    }
    
    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('pt-BR');
    }
    
    getRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return 'Há 1 dia';
        if (diffDays < 7) return `Há ${diffDays} dias`;
        if (diffDays < 30) return `Há ${Math.ceil(diffDays / 7)} semanas`;
        return `Há ${Math.ceil(diffDays / 30)} meses`;
    }
    
    // Utilitários gerais
    getCurrentPageName() {
        const path = window.location.pathname;
        const page = path.split('/').pop().split('.')[0];
        return page === '' ? 'index' : page;
    }
    
    getUrlParameter(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }
    
    extractJobIdFromElement(element) {
        const jobCard = element.closest('[data-job-id]');
        return jobCard ? jobCard.dataset.jobId : null;
    }
    
    // Manipulação de formulários
    handleSearchSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const filters = Object.fromEntries(formData.entries());
        
        // Remove campos vazios
        Object.keys(filters).forEach(key => {
            if (!filters[key]) delete filters[key];
        });
        
        if (this.currentPage === 'index') {
            // Redireciona para página de vagas com filtros
            const params = new URLSearchParams(filters);
            window.location.href = `vagas.html?${params.toString()}`;
        } else {
            // Aplica filtros na página atual
            this.loadAllJobs(filters);
        }
    }
    
    // Exibe mensagens para o usuário
    showMessage(message, type = 'info') {
        // TODO: Implementar sistema de notificações toast
        if (type === 'error') {
            alert('Erro: ' + message);
        } else if (type === 'success') {
            alert('Sucesso: ' + message);
        } else {
            alert(message);
        }
    }
    
    // Exibe loading
    showLoading(element) {
        if (element) {
            element.innerHTML = '<div class="loading">Carregando...</div>';
        }
    }
    
    // Remove loading
    hideLoading(element) {
        if (element) {
            const loading = element.querySelector('.loading');
            if (loading) loading.remove();
        }
    }
}

// Instância global do serviço de UI
const uiService = new UIService();