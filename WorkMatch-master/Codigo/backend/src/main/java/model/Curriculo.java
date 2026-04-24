package model;

import java.sql.Timestamp;
import com.google.gson.annotations.SerializedName;

public class Curriculo {
    private int id_curriculo;
    @SerializedName(value = "resume_profissional", alternate = {"resumo_profissional"})
    private String resume_profissional;

    private String link_portfolio;
    private Timestamp data_publicacao; // NOT NULL no SQL
    private String instituicao;
    private String curso;
    private Integer id_estudante; // FK (pode ser null)

    public int getId_curriculo() { return id_curriculo; }
    public void setId_curriculo(int id_curriculo) { this.id_curriculo = id_curriculo; }

    public String getResume_profissional() { return resume_profissional; }
    public void setResume_profissional(String resume_profissional) { this.resume_profissional = resume_profissional; }

    public String getLink_portfolio() { return link_portfolio; }
    public void setLink_portfolio(String link_portfolio) { this.link_portfolio = link_portfolio; }

    public Timestamp getData_publicacao() { return data_publicacao; }
    public void setData_publicacao(Timestamp data_publicacao) { this.data_publicacao = data_publicacao; }

    public String getInstituicao() { return instituicao; }
    public void setInstituicao(String instituicao) { this.instituicao = instituicao; }

    public String getCurso() { return curso; }
    public void setCurso(String curso) { this.curso = curso; }

    public Integer getId_estudante() { return id_estudante; }
    public void setId_estudante(Integer id_estudante) { this.id_estudante = id_estudante; }
}
