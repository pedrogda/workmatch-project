# Etapa 1: Build do projeto usando Maven + JDK 17
FROM maven:3.9.6-eclipse-temurin-17 as build

WORKDIR /app

# Copia arquivos do projeto
COPY . .

# Gera o .jar (sem rodar testes)
RUN mvn clean package dependency:copy-dependencies -DskipTests

# Etapa 2: imagem final só com JRE
FROM eclipse-temurin:17-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

# Copia também as dependências (vamos ajustar o build já já)
COPY --from=build /app/target/dependency ./dependency

ENV PORT=10000
EXPOSE 10000

# Executa a classe app.Main usando o jar + dependências
CMD ["java", "-cp", "app.jar:dependency/*", "app.Main"]
