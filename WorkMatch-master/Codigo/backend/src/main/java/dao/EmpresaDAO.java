package dao;

import model.Empresa;
import java.sql.*;
import java.util.*;

public class EmpresaDAO {

    private Empresa map(ResultSet rs) throws Exception {
        Empresa e = new Empresa();
        e.setId_empresa(rs.getInt("id_empresa"));
        e.setNome_empresa(rs.getString("nome_empresa"));
        e.setCnpj(rs.getString("cnpj"));
        e.setDescricao(rs.getString("descricao"));
        e.setLogo_url(rs.getString("logo_url"));
        return e;
    }

    public List<Empresa> listar() throws Exception {
        String sql = "SELECT id_empresa, nome_empresa, cnpj, descricao, logo_url FROM \"Empresa\" ORDER BY id_empresa";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            List<Empresa> list = new ArrayList<>();
            while (rs.next()) list.add(map(rs));
            return list;
        }
    }

    public Empresa obter(int id) throws Exception {
        String sql = "SELECT id_empresa, nome_empresa, cnpj, descricao, logo_url FROM \"Empresa\" WHERE id_empresa=?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    public int criar(Empresa e) throws Exception {
        String sql = "INSERT INTO \"Empresa\" (nome_empresa, cnpj, descricao, logo_url) " +
                     "VALUES (?,?,?,?) RETURNING id_empresa";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, e.getNome_empresa());
            ps.setString(2, e.getCnpj());
            ps.setString(3, e.getDescricao());
            ps.setString(4, e.getLogo_url());
            try (ResultSet rs = ps.executeQuery()) {
                rs.next(); return rs.getInt(1);
            }
        }
    }

    public boolean atualizar(int id, Empresa e) throws Exception {
        String sql = "UPDATE \"Empresa\" SET nome_empresa=?, cnpj=?, descricao=?, logo_url=? WHERE id_empresa=?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, e.getNome_empresa());
            ps.setString(2, e.getCnpj());
            ps.setString(3, e.getDescricao());
            ps.setString(4, e.getLogo_url());
            ps.setInt(5, id);
            return ps.executeUpdate() > 0;
        }
    }

    public boolean apagar(int id) throws Exception {
        String sql = "DELETE FROM \"Empresa\" WHERE id_empresa=?";
        try (Connection c = ConnectionFactory.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }
}
