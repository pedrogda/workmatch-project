// Configurações da aplicação
const CONFIG = {
    MOCK_API_ENABLED: true, 
    API_BASE_URL: '/api', 
    ENDPOINTS: {
        // Usuários
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        LOGOUT: '/auth/logout',
        USER_PROFILE: '/users/profile',
        UPDATE_USER: '/users/update',
        
        // Perfis
        STUDENT_PROFILE: '/profiles/student',
        COMPANY_PROFILE: '/profiles/company',
        UPDATE_STUDENT_PROFILE: '/profiles/student/update',
        UPDATE_COMPANY_PROFILE: '/profiles/company/update',
        
        // Vagas
        JOBS: '/jobs',
        JOB_DETAILS: '/jobs/{id}',
        CREATE_JOB: '/jobs/create',
        UPDATE_JOB: '/jobs/{id}/update',
        DELETE_JOB: '/jobs/{id}/delete',
        COMPANY_JOBS: '/jobs/company/{companyId}',
        
        // Candidaturas
        APPLICATIONS: '/applications',
        APPLY_JOB: '/applications/apply',
        APPLICATION_STATUS: '/applications/{id}/status',
        JOB_APPLICATIONS: '/applications/job/{jobId}',
        STUDENT_APPLICATIONS: '/applications/student/{studentId}',
        
        // Currículos
        UPLOAD_RESUME: '/resumes/upload',
        GET_RESUME: '/resumes/{studentId}',
        DELETE_RESUME: '/resumes/{studentId}/delete'
    },
    
    // Status das candidaturas conforme diagrama
    APPLICATION_STATUS: {
        ENVIADA: 'enviada',
        EM_ANALISE: 'em_analise',
        CONTRATADO: 'contratado',
        REJEITADA: 'rejeitada'
    },
    
    // Status das vagas conforme diagrama
    JOB_STATUS: {
        ABERTA: 'aberta',
        FECHADA: 'fechada'
    },
    
    // Modalidades conforme diagrama
    JOB_MODALITY: {
        PRESENCIAL: 'presencial',
        REMOTO: 'remoto',
        HIBRIDO: 'hibrido'
    },
    
    // Tipos de usuário conforme diagrama
    USER_TYPES: {
        ESTUDANTE: 'estudante',
        EMPRESA: 'empresa'
    }
};

// Headers padrão para requisições
const getAuthHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

// Função para fazer requisições HTTP
const apiRequest = async (endpoint, options = {}) => {
    
    if (CONFIG.MOCK_API_ENABLED) {
        throw new Error('Mock API mode enabled - using fallback data');
    }
    
    const url = CONFIG.API_BASE_URL + endpoint;
    const defaultOptions = {
        headers: getAuthHeaders(),
        ...options
    };
    
    try {
        const response = await fetch(url, defaultOptions);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        }
        
        return await response.text();
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
};
