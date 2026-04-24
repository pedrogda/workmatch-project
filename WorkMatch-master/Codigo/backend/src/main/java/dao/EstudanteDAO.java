package dao;

import model.Estudante;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class EstudanteDAO {

    private Estudante map(ResultSet rs) throws Exception {
        Estudante e = new Estudante();
        e.setId_estudante(rs.getInt("id_estudante"));
        e.setNome_estudante(rs.getString("nome_estudante"));
        e.setFoto_url(rs.getString("foto_url"));
        return e;
    }

    public int criar(Estudante e) throws Exception {
        final String sql =
            "INSERT INTO \"Estudante\" (nome_estudante, foto_url) " +
            "VALUES (?, ?) " +
            "RETURNING id_estudante";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setString(1, e.getNome_estudante());

            String foto = e.getFoto_url();
            if (foto == null || foto.trim().isEmpty()) {
                ps.setNull(2, Types.VARCHAR);
            } else {
                ps.setString(2, foto);
            }

            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        }
    }

    public Estudante obter(int id) throws Exception {
        final String sql =
            "SELECT id_estudante, nome_estudante, foto_url " +
            "FROM \"Estudante\" " +
            "WHERE id_estudante = ?";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    public List<Estudante> listar() throws Exception {
        final String sql =
            "SELECT id_estudante, nome_estudante, foto_url " +
            "FROM \"Estudante\" " +
            "ORDER BY id_estudante DESC";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            List<Estudante> out = new ArrayList<>();
            while (rs.next()) {
                out.add(map(rs));
            }
            return out;
        }
    }

    public boolean atualizar(int id, Estudante e) throws Exception {
        final String sql =
            "UPDATE \"Estudante\" " +
            "SET nome_estudante = ?, foto_url = ? " +
            "WHERE id_estudante = ?";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setString(1, e.getNome_estudante());

            String foto = e.getFoto_url();
            if (foto == null || foto.trim().isEmpty()) {
                ps.setNull(2, Types.VARCHAR);
            } else {
                ps.setString(2, foto);
            }

            ps.setInt(3, id);

            return ps.executeUpdate() > 0;
        }
    }

    public boolean apagar(int id) throws Exception {
        final String sql = "DELETE FROM \"Estudante\" WHERE id_estudante = ?";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }
}
