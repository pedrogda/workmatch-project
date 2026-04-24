-- -----------------------------------------------------
-- Schema SistemaVagas
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS "SistemaVagas";
SET search_path TO "SistemaVagas";

-- -----------------------------------------------------
-- Definição dos tipos ENUM para PostgreSQL
-- -----------------------------------------------------
CREATE TYPE tipo_usuario AS ENUM ('empresa', 'estudante');
CREATE TYPE status_vaga AS ENUM ('aberta', 'fechada');
CREATE TYPE modalidade_vaga AS ENUM ('presencial', 'hibrida', 'remota');
CREATE TYPE status_candidatura AS ENUM ('pendente', 'aprovada', 'rejeitada');

-- -----------------------------------------------------
-- Table "SistemaVagas"."Empresa"
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS "SistemaVagas"."Empresa" (
  "id_empresa" SERIAL PRIMARY KEY,
  "nome_empresa" VARCHAR(100) NOT NULL,  
  "cnpj" VARCHAR(18) NOT NULL,
  "descricao" TEXT,
  "logo_url" VARCHAR(255),
  UNIQUE ("cnpj")
);

-- -----------------------------------------------------
-- Table "SistemaVagas"."Estudante"
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS "SistemaVagas"."Estudante" (
  "id_estudante" SERIAL PRIMARY KEY,
  "nome_estudante" VARCHAR(100) NOT NULL,  
  "foto_url" VARCHAR(255)
);
-- -----------------------------------------------------
-- Table "SistemaVagas"."Curriculo"
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS "SistemaVagas"."Curriculo" (
  "id_curriculo" SERIAL PRIMARY KEY,
  "resume_profissional" TEXT,
  "link_portfolio" VARCHAR(255),
  "data_publicacao" TIMESTAMP NOT NULL,
  "instituicao" VARCHAR(255),
  "curso" VARCHAR(255),
  "id_estudante" INT NULL,
  CONSTRAINT "fk_Curriculo_Estudante"
    FOREIGN KEY ("id_estudante")
    REFERENCES "SistemaVagas"."Estudante" ("id_estudante")
);

-- -----------------------------------------------------
-- Table "SistemaVagas"."Vaga"
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS "SistemaVagas"."Vaga" (
  "id_vaga" SERIAL PRIMARY KEY,
  "titulo" VARCHAR(255) NOT NULL,
  "descricao" TEXT NOT NULL,
  "salario" DECIMAL(10,2),
  "status" status_vaga NOT NULL,
  "modalidade" modalidade_vaga NOT NULL,
  "data_publicacao" TIMESTAMP NOT NULL,
  "data_validade" DATE,
  "id_empresa" INT NOT NULL,
  CONSTRAINT "fk_Vaga_Empresa"
    FOREIGN KEY ("id_empresa")
    REFERENCES "SistemaVagas"."Empresa" ("id_empresa")
);

-- -----------------------------------------------------
-- Table "SistemaVagas"."Candidatura"
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS "SistemaVagas"."Candidatura" (
  "id_candidatura" SERIAL PRIMARY KEY,
  "data_candidatura" TIMESTAMP NOT NULL,
  "status" status_candidatura NOT NULL,
  "id_estudante" INT NOT NULL,
  "id_vaga" INT NOT NULL,
  UNIQUE ("id_estudante","id_vaga"),
  CONSTRAINT "fk_Candidatura_Estudante1"
    FOREIGN KEY ("id_estudante")
    REFERENCES "SistemaVagas"."Estudante" ("id_estudante"),
  CONSTRAINT "fk_Candidatura_Vaga1"
    FOREIGN KEY ("id_vaga")
    REFERENCES "SistemaVagas"."Vaga" ("id_vaga")    
);

-- -----------------------------------------------------
-- Table "SistemaVagas"."Usuario"
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS "SistemaVagas"."Usuario" (
  "id_usuario" SERIAL PRIMARY KEY,
  "email" VARCHAR(100) NOT NULL,
  "senha" VARCHAR(50) NOT NULL,
  "tipo" tipo_usuario NOT NULL,
  "id_empresa" INT NULL,
  "id_estudante" INT NULL,
  "data_cadastro" TIMESTAMP NOT NULL,
  UNIQUE ("email"),
  CONSTRAINT "fk_Usuario_Estudante1"
    FOREIGN KEY ("id_estudante")
    REFERENCES "SistemaVagas"."Estudante" ("id_estudante"),
  CONSTRAINT "fk_Usuario_Empresa1"
    FOREIGN KEY ("id_empresa")
    REFERENCES "SistemaVagas"."Empresa" ("id_empresa")    
);
