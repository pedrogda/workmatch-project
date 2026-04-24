package model;

public class Empresa {
    private int id_empresa;
    private String nome_empresa;
    private String cnpj;
    private String descricao;
    private String logo_url;

    public int getId_empresa() { return id_empresa; }
    public void setId_empresa(int id_empresa) { this.id_empresa = id_empresa; }
    public String getNome_empresa() { return nome_empresa; }
    public void setNome_empresa(String nome_empresa) { this.nome_empresa = nome_empresa; }
    public String getCnpj() { return cnpj; }
    public void setCnpj(String cnpj) { this.cnpj = cnpj; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getLogo_url() { return logo_url; }
    public void setLogo_url(String logo_url) { this.logo_url = logo_url; }
}
