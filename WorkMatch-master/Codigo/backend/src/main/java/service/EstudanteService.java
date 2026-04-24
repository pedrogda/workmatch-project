package service;

import dao.EstudanteDAO;
import model.Estudante;

import java.util.List;

public class EstudanteService {

    private final EstudanteDAO dao = new EstudanteDAO();

    // helper Java 8
    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    public int criar(Estudante e) throws Exception {
        if (e == null) throw new IllegalArgumentException("estudante inválido");
        if (isBlank(e.getNome_estudante()))
            throw new IllegalArgumentException("nome_estudante é obrigatório");
        return dao.criar(e);
    }

    public Estudante obter(int id) throws Exception {
        return dao.obter(id);
    }

    public List<Estudante> listar() throws Exception {
        return dao.listar();
    }

    public boolean atualizar(int id, Estudante e) throws Exception {
        if (e == null) throw new IllegalArgumentException("estudante inválido");
        if (isBlank(e.getNome_estudante()))
            throw new IllegalArgumentException("nome_estudante é obrigatório");
        return dao.atualizar(id, e);
    }

    public boolean apagar(int id) throws Exception {
        return dao.apagar(id);
    }
}
