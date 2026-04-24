# 📁 Documentação do Projeto - WorkMatch

O **WorkMatch** é uma plataforma digital voltada para o gerenciamento de vagas de emprego e estágio, visando facilitar a conexão entre empresas e estudantes. A aplicação possibilita que as empresas publiquem vagas e acompanhem as candidaturas dos estudantes, e que os estudantes possam se candidatar a essas vagas, editar seus perfis e currículos, além de acompanhar o status de suas candidaturas.

---

## 🎯 Objetivo do Projeto

O principal objetivo do WorkMatch é automatizar o processo de recrutamento e seleção de vagas de estágio e emprego, oferecendo funcionalidades tanto para as empresas quanto para os estudantes. As funcionalidades incluem:

* Empresas podem criar, editar e excluir vagas.
* Estudantes podem se candidatar às vagas, editar seus perfis e currículos, e acompanhar o status das suas candidaturas.
* Ambas as partes podem visualizar informações detalhadas das vagas e candidatos.

---

## 💻 Tecnologias Utilizadas

O WorkMatch foi desenvolvido utilizando as seguintes tecnologias:

* Backend: Java 17 (Spark Framework), Maven para gerenciamento de dependências e PostgreSQL (hospedado no Supabase)
* Frontend: HTML5, CSS3, JavaScript para a construção da interface de usuário e AJAX (fetch) para comunicação assíncrona com o backend
* Hospedagem: Render para hospedagem da aplicação (backend e frontend) e Supabase para banco de dados PostgreSQL

---

## ✨ Funcionalidades

### 🎓 Funcionalidades para Estudantes
* Cadastro e Login: Estudantes podem criar uma conta e fazer login no sistema.
* Visualização de Vagas: O estudante pode navegar pelas vagas disponíveis, buscar por palavras-chave e filtrar as vagas.
* Candidatura: O estudante pode se candidatar a vagas, e acompanhar o status de suas candidaturas.
* Edição de Perfil: O estudante pode editar seu perfil, incluindo nome, e-mail e foto.
* Edição de Currículo: O estudante pode criar e editar seu currículo, incluindo dados como experiência profissional, formação acadêmica, e links para portfólio.
* Cancelamento de Candidatura: O estudante pode cancelar uma candidatura e ver o status das candidaturas enviadas.

### 🏢 Funcionalidades para Empresas
* Cadastro e Login: Empresas podem criar uma conta e fazer login.
* Edição de Perfil: Empresas podem editar seu perfil, incluindo nome, CNPJ, foto e descrição.
* Criação de Vagas: Empresas podem criar novas vagas, detalhando requisitos, benefícios e modalidade.
* Edição de Vagas: Empresas podem editar suas vagas existentes.
* Exclusão de Vagas: Empresas podem excluir vagas que não estão mais disponíveis.
* Visualização de Candidatos: Empresas podem visualizar a lista de candidatos para cada vaga e acessar as informações de cada candidato, como nome, currículo e status da candidatura.
* Aceitação ou Rejeição de Candidatos: Empresas podem aceitar ou rejeitar candidatos diretamente na plataforma.

---

## 🏗️ Arquitetura do Sistema 
O sistema WorkMatch segue a arquitetura MVC (Model-View-Controller), com a separação clara entre a lógica de negócios, a interface de usuário e a comunicação com o banco de dados.

* Modelo (Model): Define as entidades de dados (usuários, vagas, candidatos, currículos) e a lógica de acesso ao banco de dados.
* Visão (View): A interface de usuário (HTML, CSS, JS), que permite que os usuários interajam com o sistema.
* Controlador (Controller): Responsável pela lógica de controle das ações do usuário, recebendo entradas e comunicando-se com o modelo para processar dados e exibir as informações.

---

## 🗄️ Banco de Dados

O banco de dados utilizado é o PostgreSQL hospedado no Supabase, com o seguinte esquema principal:

* Usuários: Tabela que armazena as informações dos usuários (empresas e estudantes).
* Vagas: Tabela que armazena informações sobre as vagas disponíveis.
* Candidaturas: Tabela que gerencia as candidaturas feitas pelos estudantes para as vagas.
* Currículos: Tabela que armazena informações sobre os currículos dos estudantes.


---

## ✅ Conclusão

Este projeto foi desenvolvido como uma solução prática para o gerenciamento de vagas de emprego e estágio, com funcionalidades completas tanto para empresas quanto para estudantes. Ele permite a automação do processo de recrutamento e facilita a gestão de candidaturas, tudo em uma plataforma online acessível a qualquer momento.

---

## 📜 Licença

Este projeto está licenciado sob a Licença MIT. Veja o arquivo LICENSE para mais detalhes.

