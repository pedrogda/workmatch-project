package service;

import dao.CurriculoDAO;
import model.Curriculo;
import java.util.List;

public class CurriculoService {
    private final CurriculoDAO dao = new CurriculoDAO();

    public int criar(Curriculo c) throws Exception { return dao.criar(c); }
    public Curriculo obter(int id) throws Exception { return dao.obter(id); }
    public Curriculo obterPorEstudante(int idEstudante) throws Exception { return dao.obterPorEstudante(idEstudante); }
    public List<Curriculo> listar() throws Exception { return dao.listar(); }
    public boolean atualizar(int id, Curriculo c) throws Exception { return dao.atualizar(id, c); }
    public boolean apagar(int id) throws Exception { return dao.apagar(id); }
}
