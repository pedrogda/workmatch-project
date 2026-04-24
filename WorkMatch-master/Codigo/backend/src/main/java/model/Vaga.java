package model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public class Vaga {

    private int id_vaga;
    private int id_empresa;

    private String titulo;
    private String descricao;
    private BigDecimal salario; 
         // DECIMAL(10,2) -> BigDecimal
    private String status;           // ENUM: 'aberta' | 'fechada'
    private String modalidade;       // ENUM: 'presencial' | 'hibrida' | 'remota'

    private OffsetDateTime data_publicacao; // TIMESTAMP
    private LocalDate data_validade;        // DATE (pode ser null)

    // ---- campos extras vindos do JOIN com Empresa (só leitura no JSON) ----
    private String nome_empresa;
    private String logo_url;

    // ===== Getters/Setters =====
    
    public int getId_vaga() { return id_vaga; }
    public void setId_vaga(int id_vaga) { this.id_vaga = id_vaga; }

    public int getId_empresa() { return id_empresa; }
    public void setId_empresa(int id_empresa) { this.id_empresa = id_empresa; }

    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public BigDecimal getSalario() { return salario; }
    public void setSalario(BigDecimal salario) { this.salario = salario; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getModalidade() { return modalidade; }
    public void setModalidade(String modalidade) { this.modalidade = modalidade; }

    public OffsetDateTime getData_publicacao() { return data_publicacao; }
    public void setData_publicacao(OffsetDateTime data_publicacao) { this.data_publicacao = data_publicacao; }

    public LocalDate getData_validade() { return data_validade; }
    public void setData_validade(LocalDate data_validade) { this.data_validade = data_validade; }

    public String getNome_empresa() { return nome_empresa; }
    public void setNome_empresa(String nome_empresa) { this.nome_empresa = nome_empresa; }

    public String getLogo_url() { return logo_url; }
    public void setLogo_url(String logo_url) { this.logo_url = logo_url; }
}
