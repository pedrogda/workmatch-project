package model;

public class Estudante {
    private int id_estudante;
    private String nome_estudante;
    private String foto_url; // pode ser null

    public int getId_estudante() {
        return id_estudante;
    }
    public void setId_estudante(int id_estudante) {
        this.id_estudante = id_estudante;
    }

    public String getNome_estudante() {
        return nome_estudante;
    }
    public void setNome_estudante(String nome_estudante) {
        this.nome_estudante = nome_estudante;
    }

    public String getFoto_url() {
        return foto_url;
    }
    public void setFoto_url(String foto_url) {
        this.foto_url = foto_url;
    }
}
