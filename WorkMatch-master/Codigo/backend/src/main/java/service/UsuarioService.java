package service;

import dao.UsuarioDAO;
import model.Usuario;
import org.mindrot.jbcrypt.BCrypt; // ⭐ IMPORTANTE

public class UsuarioService {

    private final UsuarioDAO usuarioDAO = new UsuarioDAO();

    public boolean emailExiste(String email) throws Exception {
        return usuarioDAO.emailExiste(email);
    }

    public Usuario login(String email, String senha) throws Exception {
        if (email == null || senha == null)
            throw new IllegalArgumentException("email e senha são obrigatórios");

        // Agora vamos buscar só pelo email
        Usuario u = usuarioDAO.buscarPorEmail(email);
        if (u == null)
            throw new IllegalArgumentException("credenciais inválidas");

        // Aqui comparamos a senha digitada com o hash do banco
        boolean ok = BCrypt.checkpw(senha, u.getSenha());
        if (!ok)
            throw new IllegalArgumentException("credenciais inválidas");

        return u;
    }

    public Usuario cadastrar(String email, String senha, String tipo,
            Integer idEmpresa, Integer idEstudante) throws Exception {

        if (email == null || senha == null || tipo == null)
            throw new IllegalArgumentException("email, senha e tipo são obrigatórios");

        if (!"empresa".equals(tipo) && !"estudante".equals(tipo))
            throw new IllegalArgumentException("tipo inválido");

        if (usuarioDAO.emailExiste(email))
            throw new IllegalArgumentException("email já cadastrado");

        Usuario u = new Usuario();
        u.setEmail(email);

        // gerar o hash da senha
        String hash = BCrypt.hashpw(senha, BCrypt.gensalt());
        u.setSenha(hash); // agora o banco vai guardar SÓ o hash, nunca a senha pura

        u.setTipo(tipo);

        if ("empresa".equals(tipo)) {
            if (idEmpresa == null) {
                int novoId = usuarioDAO.criarEmpresaPlaceholder(email.split("@")[0]);
                u.setId_empresa(novoId);
            } else {
                u.setId_empresa(idEmpresa);
            }
        } else {
            if (idEstudante == null) {
                int novoId = usuarioDAO.criarEstudantePlaceholder(email.split("@")[0]);
                u.setId_estudante(novoId);
            } else {
                u.setId_estudante(idEstudante);
            }
        }

        int novoUsuario = usuarioDAO.inserir(u);
        u.setId_usuario(novoUsuario);
        return u;
    }

    public Usuario obterPorEstudante(int idEstudante) throws Exception {
        return usuarioDAO.buscarPorIdEstudante(idEstudante);
    }

}
