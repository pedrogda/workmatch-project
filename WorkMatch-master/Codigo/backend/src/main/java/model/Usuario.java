package model;

public class Usuario {
    private int id_usuario;
    private String email;
    private String senha;
    private String tipo;       // "empresa" | "estudante"
    private Integer id_empresa;
    private Integer id_estudante;

    public int getId_usuario() { return id_usuario; }
    public void setId_usuario(int id_usuario) { this.id_usuario = id_usuario; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getSenha() { return senha; }
    public void setSenha(String senha) { this.senha = senha; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public Integer getId_empresa() { return id_empresa; }
    public void setId_empresa(Integer id_empresa) { this.id_empresa = id_empresa; }

    public Integer getId_estudante() { return id_estudante; }
    public void setId_estudante(Integer id_estudante) { this.id_estudante = id_estudante; }
}
