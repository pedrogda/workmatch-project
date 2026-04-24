package service;

import dao.EmpresaDAO;
import model.Empresa;
import java.util.List;

public class EmpresaService {
    private final EmpresaDAO dao = new EmpresaDAO();
    public List<Empresa> listar() throws Exception { return dao.listar(); }
    public Empresa obter(int id) throws Exception { return dao.obter(id); }
    public int criar(Empresa e) throws Exception { return dao.criar(e); }
    public boolean atualizar(int id, Empresa e) throws Exception { return dao.atualizar(id, e); }
    public boolean apagar(int id) throws Exception { return dao.apagar(id); }
}
