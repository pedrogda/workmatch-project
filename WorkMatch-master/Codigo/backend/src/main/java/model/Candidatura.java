package model;

import java.sql.Timestamp;

public class Candidatura {
    private int id_candidatura;
    private Timestamp data_candidatura;  // NOT NULL
    private String status;               // 'pendente' | 'aprovada' | 'rejeitada'
    private int id_estudante;
    private int id_vaga;

    public int getId_candidatura() { return id_candidatura; }
    public void setId_candidatura(int id_candidatura) { this.id_candidatura = id_candidatura; }

    public Timestamp getData_candidatura() { return data_candidatura; }
    public void setData_candidatura(Timestamp data_candidatura) { this.data_candidatura = data_candidatura; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getId_estudante() { return id_estudante; }
    public void setId_estudante(int id_estudante) { this.id_estudante = id_estudante; }

    public int getId_vaga() { return id_vaga; }
    public void setId_vaga(int id_vaga) { this.id_vaga = id_vaga; }
}
