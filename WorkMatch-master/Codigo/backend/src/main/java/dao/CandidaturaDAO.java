package dao;

import model.Candidatura;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CandidaturaDAO {

    private Candidatura map(ResultSet rs) throws Exception {
        Candidatura c = new Candidatura();
        c.setId_candidatura(rs.getInt("id_candidatura"));
        c.setData_candidatura(rs.getTimestamp("data_candidatura"));
        c.setStatus(rs.getString("status"));
        c.setId_estudante(rs.getInt("id_estudante"));
        c.setId_vaga(rs.getInt("id_vaga"));
        return c;
    }

    public int criar(Candidatura cvo) throws Exception {
        final String sql =
            "INSERT INTO \"Candidatura\" (data_candidatura, status, id_estudante, id_vaga) " +
            "VALUES (COALESCE(?, NOW()), ?::status_candidatura, ?, ?) " +
            "RETURNING id_candidatura";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setTimestamp(1, cvo.getData_candidatura()); // null => NOW()
            ps.setString(2, cvo.getStatus());
            ps.setInt(3, cvo.getId_estudante());
            ps.setInt(4, cvo.getId_vaga());
            try (ResultSet rs = ps.executeQuery()) { rs.next(); return rs.getInt(1); }
        } catch (SQLException ex) {
            // 23505 = unique_violation (id_estudante,id_vaga)
            if ("23505".equals(ex.getSQLState()))
                throw new IllegalStateException("Candidatura já existe para este estudante nesta vaga");
            throw ex;
        }
    }

    public Candidatura obter(int id) throws Exception {
        final String sql =
            "SELECT id_candidatura, data_candidatura, status, id_estudante, id_vaga " +
            "FROM \"Candidatura\" WHERE id_candidatura = ?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) { return rs.next() ? map(rs) : null; }
        }
    }

    public List<Candidatura> listar() throws Exception {
        final String sql =
            "SELECT id_candidatura, data_candidatura, status, id_estudante, id_vaga " +
            "FROM \"Candidatura\" ORDER BY id_candidatura DESC";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            List<Candidatura> out = new ArrayList<>();
            while (rs.next()) out.add(map(rs));
            return out;
        }
    }

    public List<Candidatura> listarPorEstudante(int idEstudante) throws Exception {
        final String sql =
            "SELECT id_candidatura, data_candidatura, status, id_estudante, id_vaga " +
            "FROM \"Candidatura\" WHERE id_estudante = ? ORDER BY id_candidatura DESC";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, idEstudante);
            try (ResultSet rs = ps.executeQuery()) {
                List<Candidatura> out = new ArrayList<>();
                while (rs.next()) out.add(map(rs));
                return out;
            }
        }
    }

    public List<Candidatura> listarPorVaga(int idVaga) throws Exception {
        final String sql =
            "SELECT id_candidatura, data_candidatura, status, id_estudante, id_vaga " +
            "FROM \"Candidatura\" WHERE id_vaga = ? ORDER BY id_candidatura DESC";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, idVaga);
            try (ResultSet rs = ps.executeQuery()) {
                List<Candidatura> out = new ArrayList<>();
                while (rs.next()) out.add(map(rs));
                return out;
            }
        }
    }

    public boolean atualizar(int id, Candidatura cvo) throws Exception {
        final String sql =
            "UPDATE \"Candidatura\" SET " +
            "data_candidatura = COALESCE(?, data_candidatura), " +
            "status = ?::status_candidatura, id_estudante = ?, id_vaga = ? " +
            "WHERE id_candidatura = ?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setTimestamp(1, cvo.getData_candidatura());
            ps.setString(2, cvo.getStatus());
            ps.setInt(3, cvo.getId_estudante());
            ps.setInt(4, cvo.getId_vaga());
            ps.setInt(5, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException ex) {
            if ("23505".equals(ex.getSQLState()))
                throw new IllegalStateException("Já existe candidatura deste estudante para esta vaga");
            throw ex;
        }
    }
    public boolean atualizarStatus(int id, String novoStatus) throws Exception {
    final String sql =
        "UPDATE \"Candidatura\" " +
        "SET status = ?::status_candidatura " +
        "WHERE id_candidatura = ?";

    try (Connection c = ConnectionFactory.getConnection();
         PreparedStatement ps = c.prepareStatement(sql)) {

        ps.setString(1, novoStatus);
        ps.setInt(2, id);

        return ps.executeUpdate() > 0;
    }
}


    public boolean apagar(int id) throws Exception {
        final String sql = "DELETE FROM \"Candidatura\" WHERE id_candidatura = ?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }
}
