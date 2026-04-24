// Módulo de Gerenciamento de Vagas
class JobsService {
    constructor() {
        this.jobs = [];
        this.currentJob = null;
    }
    
    // Busca todas as vagas com filtros
    async searchJobs(filters = {}) {
        try {
            const queryParams = new URLSearchParams();
            
            if (filters.keyword) queryParams.append('keyword', filters.keyword);
            if (filters.location) queryParams.append('location', filters.location);
            if (filters.area) queryParams.append('area', filters.area);
            if (filters.modality) queryParams.append('modality', filters.modality);
            if (filters.sort) queryParams.append('sort', filters.sort);
            if (filters.page) queryParams.append('page', filters.page);
            if (filters.limit) queryParams.append('limit', filters.limit);
            
            const endpoint = `${CONFIG.ENDPOINTS.JOBS}?${queryParams.toString()}`;
            
            let jobs;
            
            try {
                
                const response = await apiRequest(endpoint);
                jobs = response.jobs || response;
            } catch (error) {
                console.warn('API não disponível, usando dados simulados:', error.message);
                
                jobs = this.getMockJobs();
            }
            
            this.jobs = jobs.filter(job => {
                if (filters.keyword && !job.titulo.toLowerCase().includes(filters.keyword.toLowerCase())) {
                    return false;
                }
                if (filters.location && !job.localizacao?.toLowerCase().includes(filters.location.toLowerCase())) {
                    return false;
                }
                if (filters.area && job.area !== filters.area) {
                    return false;
                }
                if (filters.modality && job.modalidade !== filters.modality) {
                    return false;
                }
                return job.status === CONFIG.JOB_STATUS.ABERTA;
            });
            
            return {
                jobs: this.jobs,
                total: this.jobs.length,
                page: parseInt(filters.page) || 1,
                totalPages: Math.ceil(this.jobs.length / (parseInt(filters.limit) || 10))
            };
            
        } catch (error) {
            console.error('Erro ao buscar vagas:', error);
            throw error;
        }
    }
    
    // Busca vaga por ID
    async getJobById(jobId) {
        try {
            const endpoint = CONFIG.ENDPOINTS.JOB_DETAILS.replace('{id}', jobId);
            
            let job;
            
            try {
                
                job = await apiRequest(endpoint);
            } catch (error) {
                console.warn('API não disponível, usando dados simulados:', error.message);
                
                job = this.getMockJobs().find(j => j.id_vaga == jobId);
            }
            
            this.currentJob = job;
            return this.currentJob;
            
        } catch (error) {
            console.error('Erro ao buscar vaga:', error);
            throw error;
        }
    }
    
    // Busca vagas de uma empresa
    async getCompanyJobs(companyId) {
        try {
            const endpoint = CONFIG.ENDPOINTS.COMPANY_JOBS.replace('{companyId}', companyId);
            
            let companyJobs;
            
            try {
                
                companyJobs = await apiRequest(endpoint);
            } catch (error) {
                console.warn('API não disponível, usando dados simulados:', error.message);
                
                companyJobs = this.getMockJobs().filter(job => job.id_empresa == companyId);
            }
            
            return companyJobs;
            
        } catch (error) {
            console.error('Erro ao buscar vagas da empresa:', error);
            throw error;
        }
    }
    
    // Cria nova vaga
    async createJob(jobData) {
        try {
            const newJob = {
                id_empresa: authService.getCurrentUser()?.perfil?.id_perfil_empresa || 1,
                titulo: jobData.titulo,
                descricao: jobData.descricao,
                salario: jobData.salario ? parseFloat(jobData.salario) : null,
                modalidade: jobData.modalidade,
                status: CONFIG.JOB_STATUS.ABERTA,
                data_publicacao: new Date().toISOString(),
                
                localizacao: jobData.localizacao,
                area: jobData.area,
                requisitos: jobData.requisitos,
                beneficios: jobData.beneficios,
                carga_horaria: jobData.carga_horaria,
                duracao: jobData.duracao
            };
            
            try {
                
                const response = await apiRequest(CONFIG.ENDPOINTS.CREATE_JOB, {
                    method: 'POST',
                    body: JSON.stringify(newJob)
                });
                return { success: true, job: response };
            } catch (error) {
                console.warn('API não disponível, simulando criação:', error.message);
            }
            
            
            newJob.id_vaga = Date.now();
            
            return { success: true, job: newJob };
            
        } catch (error) {
            console.error('Erro ao criar vaga:', error);
            return { success: false, error: error.message };
        }
    }
    
    // Atualiza vaga existente
    async updateJob(jobId, jobData) {
        try {
            const endpoint = CONFIG.ENDPOINTS.UPDATE_JOB.replace('{id}', jobId);
            
            try {
                
                const response = await apiRequest(endpoint, {
                    method: 'PUT',
                    body: JSON.stringify(jobData)
                });
                return { success: true, job: response };
            } catch (error) {
                console.warn('API não disponível, simulando atualização:', error.message);
            }
            
            return { success: true, job: jobData };
            
        } catch (error) {
            console.error('Erro ao atualizar vaga:', error);
            return { success: false, error: error.message };
        }
    }
    
    // Exclui vaga
    async deleteJob(jobId) {
        try {
            const endpoint = CONFIG.ENDPOINTS.DELETE_JOB.replace('{id}', jobId);
            
            try {
                
                await apiRequest(endpoint, {
                    method: 'DELETE'
                });
            } catch (error) {
                console.warn('API não disponível, simulando exclusão:', error.message);
            }
            
            return { success: true };
            
        } catch (error) {
            console.error('Erro ao excluir vaga:', error);
            return { success: false, error: error.message };
        }
    }
    
    
    getMockJobs() {
        return [
            {
                id_vaga: 1,
                id_empresa: 1,
                titulo: 'Estágio em Desenvolvimento Web',
                descricao: 'Oportunidade para estudantes de tecnologia desenvolverem habilidades em desenvolvimento web moderno.',
                salario: 1200.00,
                modalidade: CONFIG.JOB_MODALITY.HIBRIDO,
                status: CONFIG.JOB_STATUS.ABERTA,
                data_publicacao: '2024-01-15T10:00:00Z',
                
                empresa_nome: 'Tech Solutions',
                localizacao: 'São Paulo, SP',
                area: 'tecnologia',
                requisitos: 'Cursando Ciência da Computação, Engenharia de Software ou áreas afins. Conhecimentos básicos em HTML, CSS e JavaScript.',
                beneficios: 'Vale transporte, vale refeição, ambiente jovem e dinâmico.',
                carga_horaria: '30h',
                duracao: '12 meses'
            },
            {
                id_vaga: 2,
                id_empresa: 2,
                titulo: 'Estágio em Marketing Digital',
                descricao: 'Vaga para estudante interessado em marketing digital e redes sociais.',
                salario: 800.00,
                modalidade: CONFIG.JOB_MODALITY.PRESENCIAL,
                status: CONFIG.JOB_STATUS.ABERTA,
                data_publicacao: '2024-01-10T14:30:00Z',
                empresa_nome: 'Marketing Pro',
                localizacao: 'Rio de Janeiro, RJ',
                area: 'marketing',
                requisitos: 'Cursando Marketing, Publicidade ou áreas relacionadas. Conhecimento em redes sociais.',
                beneficios: 'Vale transporte, vale refeição, curso de capacitação.',
                carga_horaria: '20h',
                duracao: '6 meses'
            },
            {
                id_vaga: 3,
                id_empresa: 1,
                titulo: 'Estágio em Análise de Dados',
                descricao: 'Oportunidade para trabalhar com análise de dados e business intelligence.',
                salario: 1500.00,
                modalidade: CONFIG.JOB_MODALITY.REMOTO,
                status: CONFIG.JOB_STATUS.ABERTA,
                data_publicacao: '2024-01-12T09:15:00Z',
                empresa_nome: 'Tech Solutions',
                localizacao: 'Remoto',
                area: 'tecnologia',
                requisitos: 'Cursando Estatística, Matemática, Ciência da Computação ou áreas afins. Conhecimento em Python ou R.',
                beneficios: 'Trabalho remoto, horário flexível, mentoria especializada.',
                carga_horaria: '40h',
                duracao: '18 meses'
            }
        ];
    }
}


const jobsService = new JobsService();