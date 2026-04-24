package dao;

import model.Curriculo;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CurriculoDAO {

    private Curriculo map(ResultSet rs) throws Exception {
        Curriculo c = new Curriculo();
        c.setId_curriculo(rs.getInt("id_curriculo"));
        c.setResume_profissional(rs.getString("resume_profissional"));
        c.setLink_portfolio(rs.getString("link_portfolio"));
        c.setData_publicacao(rs.getTimestamp("data_publicacao"));
        c.setInstituicao(rs.getString("instituicao"));
        c.setCurso(rs.getString("curso"));
        Object est = rs.getObject("id_estudante");
        c.setId_estudante(est == null ? null : ((Number) est).intValue());
        return c;
    }

    public int criar(Curriculo cvo) throws Exception {
        final String sql =
            "INSERT INTO \"Curriculo\" " +
            "(resume_profissional, link_portfolio, data_publicacao, instituicao, curso, id_estudante) " +
            "VALUES (?, ?, COALESCE(?, NOW()), ?, ?, ?) " +
            "RETURNING id_curriculo";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, cvo.getResume_profissional());
            ps.setString(2, cvo.getLink_portfolio());
            ps.setTimestamp(3, cvo.getData_publicacao()); // se null -> NOW()
            ps.setString(4, cvo.getInstituicao());
            ps.setString(5, cvo.getCurso());
            if (cvo.getId_estudante() == null) ps.setNull(6, Types.INTEGER); else ps.setInt(6, cvo.getId_estudante());
            try (ResultSet rs = ps.executeQuery()) { rs.next(); return rs.getInt(1); }
        }
    }

    public Curriculo obter(int id) throws Exception {
        final String sql =
            "SELECT id_curriculo, resume_profissional, link_portfolio, data_publicacao, instituicao, curso, id_estudante " +
            "FROM \"Curriculo\" WHERE id_curriculo = ?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) { return rs.next() ? map(rs) : null; }
        }
    }

    public Curriculo obterPorEstudante(int idEstudante) throws Exception {
        final String sql =
            "SELECT id_curriculo, resume_profissional, link_portfolio, data_publicacao, instituicao, curso, id_estudante " +
            "FROM \"Curriculo\" WHERE id_estudante = ? ORDER BY id_curriculo DESC LIMIT 1";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, idEstudante);
            try (ResultSet rs = ps.executeQuery()) { return rs.next() ? map(rs) : null; }
        }
    }

    public List<Curriculo> listar() throws Exception {
        final String sql =
            "SELECT id_curriculo, resume_profissional, link_portfolio, data_publicacao, instituicao, curso, id_estudante " +
            "FROM \"Curriculo\" ORDER BY id_curriculo DESC";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            List<Curriculo> out = new ArrayList<>();
            while (rs.next()) out.add(map(rs));
            return out;
        }
    }

    public boolean atualizar(int id, Curriculo cvo) throws Exception {
        final String sql =
            "UPDATE \"Curriculo\" SET " +
            "resume_profissional = ?, link_portfolio = ?, data_publicacao = COALESCE(?, data_publicacao), " +
            "instituicao = ?, curso = ?, id_estudante = ? " +
            "WHERE id_curriculo = ?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, cvo.getResume_profissional());
            ps.setString(2, cvo.getLink_portfolio());
            ps.setTimestamp(3, cvo.getData_publicacao());
            ps.setString(4, cvo.getInstituicao());
            ps.setString(5, cvo.getCurso());
            if (cvo.getId_estudante() == null) ps.setNull(6, Types.INTEGER); else ps.setInt(6, cvo.getId_estudante());
            ps.setInt(7, id);
            return ps.executeUpdate() > 0;
        }
    }

    public boolean apagar(int id) throws Exception {
        final String sql = "DELETE FROM \"Curriculo\" WHERE id_curriculo = ?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }
}
