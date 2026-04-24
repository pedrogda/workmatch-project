package dao;

import model.Vaga;

import java.math.BigDecimal;
import java.sql.*;
import java.time.*;
import java.util.ArrayList;
import java.util.List;

public class VagaDAO {

    // ============== MAP ==============
    private Vaga map(ResultSet rs) throws Exception {
        Vaga v = new Vaga();

        v.setId_vaga(rs.getInt("id_vaga"));
        v.setTitulo(rs.getString("titulo"));
        v.setDescricao(rs.getString("descricao"));

        BigDecimal sal = rs.getBigDecimal("salario");
        v.setSalario(sal);

        v.setStatus(rs.getString("status"));
        v.setModalidade(rs.getString("modalidade"));

        // data_publicacao (TIMESTAMP) -> OffsetDateTime
        Timestamp ts = rs.getTimestamp("data_publicacao");
        if (ts != null) {
            LocalDateTime ldt = ts.toLocalDateTime();
            ZoneOffset offset = ZoneId.systemDefault().getRules().getOffset(ldt);
            v.setData_publicacao(ldt.atOffset(offset));
        }

        // data_validade (DATE)
        Date d = rs.getDate("data_validade");
        v.setData_validade(d != null ? d.toLocalDate() : null);

        v.setId_empresa(rs.getInt("id_empresa"));

        // extras do JOIN
        try { v.setNome_empresa(rs.getString("nome_empresa")); } catch (SQLException ignore) {}
        try { v.setLogo_url(rs.getString("logo_url")); }       catch (SQLException ignore) {}

        return v;
    }

    // ============== LISTAR (com JOIN Empresa) ==============
    public List<Vaga> listar() throws Exception {
        String sql =
            "SELECT v.id_vaga, v.titulo, v.descricao, v.salario, v.status, v.modalidade, " +
            "       v.data_publicacao, v.data_validade, v.id_empresa, " +
            "       e.nome_empresa, e.logo_url " +
            "  FROM \"Vaga\" v " +
            "  JOIN \"Empresa\" e ON e.id_empresa = v.id_empresa " +
            " ORDER BY v.id_vaga DESC";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            List<Vaga> list = new ArrayList<>();
            while (rs.next()) list.add(map(rs));
            return list;
        }
    }

    // ============== LISTAR POR EMPRESA ==============
    public List<Vaga> listarPorEmpresa(int idEmpresa) throws Exception {
        String sql =
            "SELECT v.id_vaga, v.titulo, v.descricao, v.salario, v.status, v.modalidade, " +
            "       v.data_publicacao, v.data_validade, v.id_empresa, " +
            "       e.nome_empresa, e.logo_url " +
            "  FROM \"Vaga\" v " +
            "  JOIN \"Empresa\" e ON e.id_empresa = v.id_empresa " +
            " WHERE v.id_empresa = ? " +
            " ORDER BY v.id_vaga DESC";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, idEmpresa);

            try (ResultSet rs = ps.executeQuery()) {
                List<Vaga> list = new ArrayList<>();
                while (rs.next()) list.add(map(rs));
                return list;
            }
        }
    }

    // ============== OBTER (com JOIN Empresa) ==============
    public Vaga obter(int id) throws Exception {
        String sql =
            "SELECT v.id_vaga, v.titulo, v.descricao, v.salario, v.status, v.modalidade, " +
            "       v.data_publicacao, v.data_validade, v.id_empresa, " +
            "       e.nome_empresa, e.logo_url " +
            "  FROM \"Vaga\" v " +
            "  JOIN \"Empresa\" e ON e.id_empresa = v.id_empresa " +
            " WHERE v.id_vaga = ?";

        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);

            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    // ============== CRIAR ==============
  public int criar(Vaga v) throws Exception {
    String sql =
        "INSERT INTO \"Vaga\" " +
        " (titulo, descricao, salario, status, modalidade, data_publicacao, data_validade, id_empresa) " +
        "VALUES (?,?,?, ?::status_vaga, ?::modalidade_vaga, COALESCE(?, CURRENT_TIMESTAMP), ?, ?) " +
        "RETURNING id_vaga";

    try (Connection c = ConnectionFactory.getConnection();
         PreparedStatement ps = c.prepareStatement(sql)) {

        ps.setString(1, v.getTitulo());
        ps.setString(2, v.getDescricao());

        if (v.getSalario() != null) ps.setBigDecimal(3, v.getSalario());
        else ps.setNull(3, Types.NUMERIC);

        // ENUMS → cast no SQL + valor em UPPERCASE
        ps.setString(4, v.getStatus()     != null ? v.getStatus().toLowerCase()     : null);
        ps.setString(5, v.getModalidade() != null ? v.getModalidade().toLowerCase() : null);

        if (v.getData_publicacao() != null) {
            LocalDateTime ldt = v.getData_publicacao().toLocalDateTime();
            ps.setTimestamp(6, Timestamp.valueOf(ldt));
        } else {
            ps.setNull(6, Types.TIMESTAMP);
        }

        if (v.getData_validade() != null) {
            ps.setDate(7, Date.valueOf(v.getData_validade()));
        } else {
            ps.setNull(7, Types.DATE);
        }

        ps.setInt(8, v.getId_empresa());

        try (ResultSet rs = ps.executeQuery()) {
            rs.next();
            return rs.getInt(1);
        }
    }
}


    // ============== ATUALIZAR ==============
  public boolean atualizar(int id, Vaga v) throws Exception {
	    String sql =
	        "UPDATE \"Vaga\" SET " +
	        " titulo=?, descricao=?, salario=?, status=?::status_vaga, modalidade=?::modalidade_vaga, " +
	        " data_validade=?, id_empresa=? " +   
	        "WHERE id_vaga=?";

	    try (Connection c = ConnectionFactory.getConnection();
	         PreparedStatement ps = c.prepareStatement(sql)) {

	        ps.setString(1, v.getTitulo());
	        ps.setString(2, v.getDescricao());

	        if (v.getSalario() != null) {
	            ps.setBigDecimal(3, v.getSalario());
	        } else {
	            ps.setNull(3, Types.NUMERIC);
	        }

	       
	        ps.setString(4, v.getStatus()     != null ? v.getStatus().toLowerCase()     : null);
	        ps.setString(5, v.getModalidade() != null ? v.getModalidade().toLowerCase() : null);

	        
	        if (v.getData_validade() != null) {
	            ps.setDate(6, Date.valueOf(v.getData_validade()));
	        } else {
	            ps.setNull(6, Types.DATE);
	        }

	      
	        ps.setInt(7, v.getId_empresa());

	     
	        ps.setInt(8, id);

	        return ps.executeUpdate() > 0;
	    }
	}


    // ============== APAGAR ==============
    public boolean apagar(int id) throws Exception {
        String sql = "DELETE FROM \"Vaga\" WHERE id_vaga = ?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }
}
