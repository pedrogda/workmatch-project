package dao;

import java.sql.*;
import model.Usuario;

public class UsuarioDAO {
    public Usuario buscarPorEmail(String email) throws Exception {
        String sql = "SELECT id_usuario, email, senha, tipo, id_empresa, id_estudante " +
                "FROM \"SistemaVagas\".\"Usuario\" " +
                "WHERE email = ?";
        try (Connection c = ConnectionFactory.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next())
                    return null;
                Usuario u = new Usuario();
                u.setId_usuario(rs.getInt("id_usuario"));
                u.setEmail(rs.getString("email"));
                u.setSenha(rs.getString("senha")); // aqui vem o HASH do banco
                u.setTipo(rs.getString("tipo"));
                int idEmp = rs.getInt("id_empresa");
                if (!rs.wasNull())
                    u.setId_empresa(idEmp);
                int idEst = rs.getInt("id_estudante");
                if (!rs.wasNull())
                    u.setId_estudante(idEst);
                return u;
            }
        }
    }

    public boolean emailExiste(String email) throws Exception {
        String sql = "SELECT 1 FROM \"SistemaVagas\".\"Usuario\" WHERE email = ?";
        try (Connection c = ConnectionFactory.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public int inserir(Usuario u) throws Exception {
        String sql = "INSERT INTO \"SistemaVagas\".\"Usuario\" " +
                "(email, senha, tipo, id_empresa, id_estudante, data_cadastro) " +
                "VALUES (?, ?, ?::tipo_usuario, ?, ?, NOW()) " +
                "RETURNING id_usuario";
        try (Connection c = ConnectionFactory.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, u.getEmail());
            ps.setString(2, u.getSenha());
            ps.setString(3, u.getTipo());
            if (u.getId_empresa() == null)
                ps.setNull(4, Types.INTEGER);
            else
                ps.setInt(4, u.getId_empresa());
            if (u.getId_estudante() == null)
                ps.setNull(5, Types.INTEGER);
            else
                ps.setInt(5, u.getId_estudante());
            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        }
    }

    public Usuario login(String email, String senha) throws Exception {
        String sql = "SELECT id_usuario, email, senha, tipo, id_empresa, id_estudante " +
                "FROM \"SistemaVagas\".\"Usuario\" " +
                "WHERE email = ? AND senha = ?";
        try (Connection c = ConnectionFactory.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, senha);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next())
                    return null;
                Usuario u = new Usuario();
                u.setId_usuario(rs.getInt("id_usuario"));
                u.setEmail(rs.getString("email"));
                u.setSenha(rs.getString("senha"));
                u.setTipo(rs.getString("tipo"));
                int idEmp = rs.getInt("id_empresa");
                if (!rs.wasNull())
                    u.setId_empresa(idEmp);
                int idEst = rs.getInt("id_estudante");
                if (!rs.wasNull())
                    u.setId_estudante(idEst);
                return u;
            }
        }
    }

    // cria uma empresa “placeholder” se o usuário-tipo=empresa não informar
    // id_empresa
    public int criarEmpresaPlaceholder(String nome) throws Exception {
        String sql = "INSERT INTO \"SistemaVagas\".\"Empresa\" (nome_empresa, cnpj, descricao, logo_url) " +
                "VALUES (?, LPAD(FLOOR(RANDOM() * 100000000000000)::text, 14, '0'), NULL, NULL) " +
                "RETURNING id_empresa";

        try (Connection c = ConnectionFactory.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setString(1, nome);

            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        }
    }

    // cria um estudante “placeholder” se o usuário-tipo=estudante não informar
    // id_estudante
    public int criarEstudantePlaceholder(String nome) throws Exception {
        String sql = "INSERT INTO \"SistemaVagas\".\"Estudante\" (nome_estudante, foto_url) " +
                "VALUES (?, NULL) " +
                "RETURNING id_estudante";
        try (Connection c = ConnectionFactory.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, nome);
            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        }
    }

    public Usuario buscarPorIdEstudante(int idEstudante) throws Exception {
        String sql = "SELECT id_usuario, email, senha, tipo, id_empresa, id_estudante " +
                "FROM \"SistemaVagas\".\"Usuario\" " +
                "WHERE id_estudante = ?";

        try (Connection c = ConnectionFactory.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setInt(1, idEstudante);

            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) {
                    return null;
                }

                Usuario u = new Usuario();
                u.setId_usuario(rs.getInt("id_usuario"));
                u.setEmail(rs.getString("email"));
                u.setSenha(rs.getString("senha"));
                u.setTipo(rs.getString("tipo"));

                int idEmp = rs.getInt("id_empresa");
                if (!rs.wasNull()) {
                    u.setId_empresa(idEmp);
                }

                int idEst = rs.getInt("id_estudante");
                if (!rs.wasNull()) {
                    u.setId_estudante(idEst);
                }

                return u;
            }
        }
    }

}
