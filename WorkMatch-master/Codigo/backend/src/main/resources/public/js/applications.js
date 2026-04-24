// Módulo de Gerenciamento de Candidaturas
class ApplicationsService {
    constructor() {
        this.applications = [];
    }
    
    // Candidata-se a uma vaga
    async applyToJob(jobId, applicationData) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser || !authService.isStudent()) {
                throw new Error('Apenas estudantes podem se candidatar a vagas');
            }
            
            const application = {
                id_estudante: currentUser.perfil?.id_perfil_estudante || currentUser.id_usuario,
                id_vaga: parseInt(jobId),
                data_candidatura: new Date().toISOString(),
                status: CONFIG.APPLICATION_STATUS.ENVIADA,
                // Dados adicionais do formulário
                carta_apresentacao: applicationData.coverLetter || null,
                curriculo_anexado: applicationData.resumeFile ? true : false
            };
            
            
            const response = await apiRequest(CONFIG.ENDPOINTS.APPLY_JOB, {
                method: 'POST',
                body: JSON.stringify(application)
            });
            
            // Simulação temporária
            application.id_candidatura = Date.now();
            
            // Se há currículo anexado, fazer upload
            if (applicationData.resumeFile) {
                await this.uploadResume(applicationData.resumeFile);
            }
            
            return { success: true, application };
            
        } catch (error) {
            console.error('Erro ao se candidatar:', error);
            return { success: false, error: error.message };
        }
    }
    
    // Busca candidaturas de um estudante
    async getStudentApplications(studentId) {
        try {
            const endpoint = CONFIG.ENDPOINTS.STUDENT_APPLICATIONS.replace('{studentId}', studentId);
            
            
            const applications = await apiRequest(endpoint);
            
            // Simulação temporária
            const mockApplications = this.getMockApplications().filter(
                app => app.id_estudante == studentId
            );
            
            return mockApplications;
            
        } catch (error) {
            console.error('Erro ao buscar candidaturas do estudante:', error);
            throw error;
        }
    }
    
    // Busca candidaturas de uma vaga
    async getJobApplications(jobId) {
        try {
            const endpoint = CONFIG.ENDPOINTS.JOB_APPLICATIONS.replace('{jobId}', jobId);
            
           
            const applications = await apiRequest(endpoint);
            
            // Simulação temporária
            const mockApplications = this.getMockApplications().filter(
                app => app.id_vaga == jobId
            );
            
            return mockApplications;
            
        } catch (error) {
            console.error('Erro ao buscar candidaturas da vaga:', error);
            throw error;
        }
    }
    
    // Atualiza status de uma candidatura
    async updateApplicationStatus(applicationId, newStatus) {
        try {
            const endpoint = CONFIG.ENDPOINTS.APPLICATION_STATUS.replace('{id}', applicationId);
            
            
            const response = await apiRequest(endpoint, {
                method: 'PUT',
                body: JSON.stringify({ status: newStatus })
            });
            
            return { success: true, status: newStatus };
            
        } catch (error) {
            console.error('Erro ao atualizar status da candidatura:', error);
            return { success: false, error: error.message };
        }
    }
    
    // Upload de currículo
    async uploadResume(file) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser || !authService.isStudent()) {
                throw new Error('Apenas estudantes podem fazer upload de currículo');
            }
            
            const formData = new FormData();
            formData.append('resume', file);
            formData.append('studentId', currentUser.perfil?.id_perfil_estudante || currentUser.id_usuario);
            
           
            const response = await fetch(CONFIG.API_BASE_URL + CONFIG.ENDPOINTS.UPLOAD_RESUME, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: formData
            });
            
            if (!response.ok) {
                throw new Error('Erro no upload do currículo');
            }
            
            const result = await response.json();
            
            // Atualiza currículo no perfil do usuário
            if (currentUser.perfil) {
                currentUser.perfil.curriculo_url = result.url;
                currentUser.perfil.data_ultima_atualizacao = new Date().toISOString();
                authService.saveUserToStorage(currentUser, localStorage.getItem('authToken'));
            }
            
            return { success: true, url: result.url };
            
        } catch (error) {
            console.error('Erro no upload do currículo:', error);
            return { success: false, error: error.message };
        }
    }
    
    // Busca currículo de um estudante
    async getStudentResume(studentId) {
        try {
            const endpoint = CONFIG.ENDPOINTS.GET_RESUME.replace('{studentId}', studentId);
            
           
            const resume = await apiRequest(endpoint);
            
            return resume;
            
        } catch (error) {
            console.error('Erro ao buscar currículo:', error);
            throw error;
        }
    }
    
    // Verifica se estudante já se candidatou a uma vaga
    async hasAppliedToJob(jobId) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser || !authService.isStudent()) {
                return false;
            }
            
            const studentApplications = await this.getStudentApplications(
                currentUser.perfil?.id_perfil_estudante || currentUser.id_usuario
            );
            
            return studentApplications.some(app => app.id_vaga == jobId);
            
        } catch (error) {
            console.error('Erro ao verificar candidatura:', error);
            return false;
        }
    }
    
    // Dados simulados baseados no diagrama
    getMockApplications() {
        return [
            {
                id_candidatura: 1,
                id_estudante: 1,
                id_vaga: 1,
                data_candidatura: '2024-01-16T10:30:00Z',
                status: CONFIG.APPLICATION_STATUS.EM_ANALISE,
                // Dados extras para exibição
                vaga_titulo: 'Estágio em Desenvolvimento Web',
                empresa_nome: 'Tech Solutions',
                estudante_nome: 'João Silva'
            },
            {
                id_candidatura: 2,
                id_estudante: 1,
                id_vaga: 2,
                data_candidatura: '2024-01-14T15:20:00Z',
                status: CONFIG.APPLICATION_STATUS.ENVIADA,
                vaga_titulo: 'Estágio em Marketing Digital',
                empresa_nome: 'Marketing Pro',
                estudante_nome: 'João Silva'
            },
            {
                id_candidatura: 3,
                id_estudante: 2,
                id_vaga: 1,
                data_candidatura: '2024-01-17T09:45:00Z',
                status: CONFIG.APPLICATION_STATUS.CONTRATADO,
                vaga_titulo: 'Estágio em Desenvolvimento Web',
                empresa_nome: 'Tech Solutions',
                estudante_nome: 'Maria Santos'
            }
        ];
    }
}

// Instância global do serviço de candidaturas
const applicationsService = new ApplicationsService();
