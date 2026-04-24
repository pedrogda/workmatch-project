package service;

import dao.VagaDAO;
import model.Vaga;
import java.util.List;

public class VagaService {

    private final VagaDAO dao;

    public VagaService() {
        dao = new VagaDAO();
    }

    // ===== LISTAR TODAS =====
    public List<Vaga> listar() {
        try {
            return dao.listar();
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Erro ao listar vagas: " + e.getMessage());
        }
    }

    // ===== LISTAR POR EMPRESA =====
    public List<Vaga> listarPorEmpresa(int idEmpresa) {
        try {
            return dao.listarPorEmpresa(idEmpresa);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Erro ao listar vagas da empresa: " + e.getMessage());
        }
    }

    // ===== OBTER POR ID =====
    public Vaga obter(int id) {
        try {
            return dao.obter(id);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Erro ao obter vaga: " + e.getMessage());
        }
    }

    // ===== CRIAR =====
    public int criar(Vaga v) {
        try {
            return dao.criar(v);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Erro ao criar vaga: " + e.getMessage());
        }
    }

    // ===== ATUALIZAR =====
    public boolean atualizar(int id, Vaga v) {
        try {
            return dao.atualizar(id, v);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Erro ao atualizar vaga: " + e.getMessage());
        }
    }

    // ===== APAGAR =====
    public boolean apagar(int id) {
        try {
            return dao.apagar(id);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Erro ao apagar vaga: " + e.getMessage());
        }
    }
}
