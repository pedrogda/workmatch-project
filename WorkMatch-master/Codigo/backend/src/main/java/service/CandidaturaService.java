package service;

import dao.CandidaturaDAO;
import model.Candidatura;
import java.util.List;

public class CandidaturaService {
    private final CandidaturaDAO dao = new CandidaturaDAO();

    public int criar(Candidatura c) throws Exception {
        if (c == null) throw new IllegalArgumentException("candidatura inválida");
        if (c.getStatus() == null || c.getStatus().trim().isEmpty()) c.setStatus("pendente");
        if (c.getId_estudante() <= 0 || c.getId_vaga() <= 0)
            throw new IllegalArgumentException("id_estudante e id_vaga são obrigatórios");
        return dao.criar(c);
    }

    public Candidatura obter(int id) throws Exception { return dao.obter(id); }
    public List<Candidatura> listar() throws Exception { return dao.listar(); }
    public List<Candidatura> listarPorEstudante(int idEstudante) throws Exception { return dao.listarPorEstudante(idEstudante); }
    public List<Candidatura> listarPorVaga(int idVaga) throws Exception { return dao.listarPorVaga(idVaga); }
    public boolean atualizar(int id, Candidatura c) throws Exception { return dao.atualizar(id, c); }
    public boolean apagar(int id) throws Exception { return dao.apagar(id); }
}
