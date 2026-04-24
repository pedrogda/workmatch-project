package dao;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class ConnectionFactory {

    private static final String URL =
            "jdbc:postgresql://aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require";

    private static final String USER =
        System.getenv().getOrDefault("DB_USER", "postgres.slwdfujopuushevqwgrj");

    private static final String PASS = System.getenv("DB_PASS");

    public static Connection getConnection() throws Exception {
        Connection c = DriverManager.getConnection(URL, USER, PASS);
        try (Statement st = c.createStatement()) {
            st.execute("SET search_path TO \"SistemaVagas\"");
        }
        return c;
    }
}
