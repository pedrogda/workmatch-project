package app;

import static spark.Spark.*;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;

import com.google.gson.JsonDeserializer;
import com.google.gson.JsonPrimitive;
import com.google.gson.JsonSerializer;

import dao.CandidaturaDAO;
import model.Vaga;
import service.VagaService;
import service.UsuarioService;
import service.EmpresaService;
import model.Usuario;
import model.Empresa;
import model.Estudante;
import service.EstudanteService;
import model.Curriculo;
import service.CurriculoService;
import model.Candidatura;
import service.CandidaturaService;

import com.google.gson.JsonObject;   // (ok ficar duplicado, mas pode remover se quiser)
import com.google.gson.JsonParser;  // idem
import java.util.Base64;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import java.net.URI;                 // não está usando, pode remover se quiser

public class Main {

    private static final Gson GSON = new GsonBuilder()
            .serializeNulls()
            .setPrettyPrinting()

            // ====== Serializers: java.time -> String ISO ======
            .registerTypeAdapter(LocalDate.class,
                    (JsonSerializer<LocalDate>) (src, t, ctx) -> new JsonPrimitive(src.toString()))
            .registerTypeAdapter(LocalDateTime.class,
                    (JsonSerializer<LocalDateTime>) (src, t,
                            ctx) -> new JsonPrimitive(src.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)))
            .registerTypeAdapter(OffsetDateTime.class,
                    (JsonSerializer<OffsetDateTime>) (src, t,
                            ctx) -> new JsonPrimitive(src.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME)))

            // ====== Deserializers: String ISO -> java.time ======
            .registerTypeAdapter(LocalDate.class,
                    (JsonDeserializer<LocalDate>) (json, t, ctx) -> LocalDate.parse(json.getAsString()))
            .registerTypeAdapter(LocalDateTime.class,
                    (JsonDeserializer<LocalDateTime>) (json, t, ctx) -> LocalDateTime.parse(json.getAsString(),
                            DateTimeFormatter.ISO_LOCAL_DATE_TIME))
            .registerTypeAdapter(OffsetDateTime.class,
                    (JsonDeserializer<OffsetDateTime>) (json, t, ctx) -> OffsetDateTime.parse(json.getAsString(),
                            DateTimeFormatter.ISO_OFFSET_DATE_TIME))

            .create();

    public static void main(String[] args) {
        int serverPort = Integer.parseInt(
                System.getenv().getOrDefault("PORT", "4567")
        );
        port(serverPort);

        staticFiles.location("/public");

        enableCORS();

        // opcional, mas deixa bonito: acessar "/" vai pra index.html
        get("/", (req, res) -> {
            res.redirect("/index.html");
            return null;
        });

        before((req, res) -> {
            String p = req.pathInfo();
            boolean isApi = p.startsWith("/auth")
                    || p.startsWith("/vagas")
                    || p.startsWith("/empresas")
                    || p.startsWith("/estudantes")
                    || p.startsWith("/curriculos")
                    || p.startsWith("/candidaturas")
                    || p.startsWith("/usuarios")
                    || p.equals("/dbcheck")
                    || p.equals("/ping");
            if (isApi) {
                res.type("application/json");
            }
        });

        exception(Exception.class, (e, req, res) -> {
            res.type("application/json");
            res.status(500);
            res.body("{\"error\":\"" + e.getMessage().replace("\"", "'") + "\"}");
            e.printStackTrace();
        });

        // Serviços
        VagaService vagaService = new VagaService();
        UsuarioService authService = new UsuarioService();
        EmpresaService empresaService = new EmpresaService();
        EstudanteService estudanteService = new EstudanteService();
        CurriculoService curriculoService = new CurriculoService();
        CandidaturaService candidaturaService = new CandidaturaService();

        // Health
        get("/ping", (req, res) -> "pong");

        // DB check
        get("/dbcheck", (req, res) -> {
            res.type("application/json");
            try (java.sql.Connection c = dao.ConnectionFactory.getConnection();
                 java.sql.Statement st = c.createStatement();
                 java.sql.ResultSet rs = st
                         .executeQuery("SELECT current_user, current_database(), current_schema")) {
                rs.next();
                return "{ \"user\": \"" + rs.getString(1)
                        + "\", \"db\": \"" + rs.getString(2)
                        + "\", \"schema\": \"" + rs.getString(3) + "\" }";
            } catch (Exception e) {
                res.status(500);
                return "{ \"error\": \"" + e.getMessage().replace("\"", "'") + "\" }";

            }
        });

     // ================== AZURE FACE (via Computer Vision) ==================
post("/auth/verificar-rosto", (req, res) -> {
    res.type("application/json");

    JsonObject body;
    try {
        body = JsonParser.parseString(req.body()).getAsJsonObject();
    } catch (Exception e) {
        res.status(400);
        return "{\"error\":\"corpo JSON inválido\"}";
    }

    String imagemBase64 = body.has("imagemBase64") && !body.get("imagemBase64").isJsonNull()
            ? body.get("imagemBase64").getAsString()
            : null;

    String fotoUrl = body.has("fotoUrl") && !body.get("fotoUrl").isJsonNull()
            ? body.get("fotoUrl").getAsString()
            : null;

    // pega KEY/ENDPOINT do ambiente
    String azureKey = System.getenv("AZURE_KEY");
    String azureEndpoint = System.getenv("AZURE_ENDPOINT");

    if (azureKey == null || azureEndpoint == null) {
        res.status(500);
        return "{\"error\":\"Azure KEY/ENDPOINT não configurados\"}";
    }

    // endpoint da Computer Vision, NÃO da Face API
    String url = azureEndpoint + "/vision/v3.2/analyze?visualFeatures=Faces";

    try {
        java.net.URL endpointUrl = new java.net.URL(url);
        HttpURLConnection conn = (HttpURLConnection) endpointUrl.openConnection();
        conn.setRequestMethod("POST");
        conn.setConnectTimeout(5000);
        conn.setReadTimeout(10000);
        conn.setDoOutput(true);

        // Se vier imagem em Base64, mandamos como octet-stream
        if (imagemBase64 != null && !imagemBase64.trim().isEmpty()) {
            if (imagemBase64.contains(",")) {
                imagemBase64 = imagemBase64.split(",")[1];
            }
            byte[] imgBytes;
            try {
                imgBytes = Base64.getDecoder().decode(imagemBase64);
            } catch (IllegalArgumentException ex) {
                res.status(400);
                return "{\"error\":\"Base64 inválido\"}";
            }

            if (imgBytes == null || imgBytes.length == 0) {
                res.status(400);
                return "{\"error\":\"não foi possível obter a imagem\"}";
            }

            conn.setRequestProperty("Ocp-Apim-Subscription-Key", azureKey);
            conn.setRequestProperty("Content-Type", "application/octet-stream");

            try (java.io.OutputStream out = conn.getOutputStream()) {
                out.write(imgBytes);
                out.flush();
            }

        // senão, usamos a URL da imagem e mandamos JSON { "url": "..." }
        } else if (fotoUrl != null && !fotoUrl.trim().isEmpty()) {
            JsonObject azureReq = new JsonObject();
            azureReq.addProperty("url", fotoUrl);

            byte[] jsonBytes = azureReq.toString().getBytes("UTF-8");

            conn.setRequestProperty("Ocp-Apim-Subscription-Key", azureKey);
            conn.setRequestProperty("Content-Type", "application/json");

            try (java.io.OutputStream out = conn.getOutputStream()) {
                out.write(jsonBytes);
                out.flush();
            }

        } else {
            res.status(400);
            return "{\"error\":\"envie imagemBase64 ou fotoUrl\"}";
        }

        int status = conn.getResponseCode();
        java.io.InputStream is = (status >= 200 && status < 300)
                ? conn.getInputStream()
                : conn.getErrorStream();

        StringBuilder sb = new StringBuilder();
        try (java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(is))) {
            String line;
            while ((line = br.readLine()) != null) {
                sb.append(line);
            }
        }

        String bodyStr = sb.toString();

        if (status >= 400) {
            System.out.println("Azure error (" + status + "): " + bodyStr);
            res.status(500);
            return "{\"error\":\"Azure retornou erro\"}";
        }

        // Resposta da Computer Vision: { "faces": [ ... ] }
        JsonObject azureJson = JsonParser.parseString(bodyStr).getAsJsonObject();
        JsonArray facesArray = azureJson.has("faces") && azureJson.get("faces").isJsonArray()
                ? azureJson.get("faces").getAsJsonArray()
                : new JsonArray();

        boolean rostoDetectado = facesArray.size() > 0;

        JsonObject resp = new JsonObject();
        resp.addProperty("ok", true);
        resp.addProperty("rostoDetectado", rostoDetectado);

        return resp.toString();

    } catch (Exception e) {
        e.printStackTrace();
        res.status(500);
        return "{\"error\":\"Falha ao chamar Azure\"}";
    }
});



        // ====== AUTH ======
        post("/auth/login", (req, res) -> {
            res.type("application/json");
            JsonObject body;
            try {
                body = JsonParser.parseString(req.body()).getAsJsonObject();
            } catch (Exception e) {
                res.status(400);
                return "{\"error\":\"corpo JSON inválido\"}";
            }

            String email = body.has("email") ? body.get("email").getAsString() : null;
            String senha = body.has("senha") ? body.get("senha").getAsString() : null;
            if (email == null || senha == null) {
                res.status(400);
                return "{\"error\":\"email e senha são obrigatórios\"}";
            }

            Usuario u = authService.login(email, senha);
            if (u == null) {
                res.status(401);
                return "{\"error\":\"credenciais inválidas\"}";
            }

            if ("empresa".equals(u.getTipo())) {
                return "{\"ok\":true,\"tipo\":\"empresa\",\"id_empresa\":"
                        + (u.getId_empresa() == null ? "null" : u.getId_empresa()) + "}";
            } else {
                return "{\"ok\":true,\"tipo\":\"estudante\",\"id_estudante\":"
                        + (u.getId_estudante() == null ? "null" : u.getId_estudante()) + "}";
            }
        });

        post("/auth/cadastro", (req, res) -> {
            res.type("application/json");
            JsonObject body;
            try {
                body = JsonParser.parseString(req.body()).getAsJsonObject();
            } catch (Exception e) {
                res.status(400);
                return "{\"error\":\"corpo JSON inválido\"}";
            }

            String email = body.has("email") ? body.get("email").getAsString() : null;
            String senha = body.has("senha") ? body.get("senha").getAsString() : null;
            String tipo = body.has("tipo") ? body.get("tipo").getAsString() : null;
            Integer idEmpresa = body.has("id_empresa") && !body.get("id_empresa").isJsonNull()
                    ? body.get("id_empresa").getAsInt()
                    : null;
            Integer idEstudante = body.has("id_estudante") && !body.get("id_estudante").isJsonNull()
                    ? body.get("id_estudante").getAsInt()
                    : null;

            try {
                Usuario u = authService.cadastrar(email, senha, tipo, idEmpresa, idEstudante);
                if ("empresa".equals(u.getTipo())) {
                    return "{\"ok\":true,\"id_usuario\":" + u.getId_usuario()
                            + ",\"tipo\":\"empresa\",\"id_empresa\":" + u.getId_empresa() + "}";
                } else {
                    return "{\"ok\":true,\"id_usuario\":" + u.getId_usuario()
                            + ",\"tipo\":\"estudante\",\"id_estudante\":" + u.getId_estudante() + "}";
                }
            } catch (IllegalArgumentException ex) {
                res.status(400);
                return "{\"error\":\"" + ex.getMessage().replace("\"", "'") + "\"}";
            } catch (Exception ex) {
                ex.printStackTrace();
                res.status(500);
                return "{\"error\":\"falha ao cadastrar\"}";
            }
        });
        post("/auth/register", (req, res) -> {
            res.type("application/json");
            com.google.gson.JsonObject body;
            try {
                body = com.google.gson.JsonParser.parseString(req.body()).getAsJsonObject();
            } catch (Exception e) {
                res.status(400);
                return "{\"error\":\"corpo JSON inválido\"}";
            }

            String email = body.has("email") ? body.get("email").getAsString() : null;
            String senha = body.has("senha") ? body.get("senha").getAsString() : null;
            String tipo = body.has("tipo") ? body.get("tipo").getAsString() : null;
            Integer idEmpresa = body.has("id_empresa") && !body.get("id_empresa").isJsonNull()
                    ? body.get("id_empresa").getAsInt()
                    : null;
            Integer idEstudante = body.has("id_estudante") && !body.get("id_estudante").isJsonNull()
                    ? body.get("id_estudante").getAsInt()
                    : null;

            try {
                service.UsuarioService usuarioService2 = new service.UsuarioService();
                model.Usuario u = usuarioService2.cadastrar(email, senha, tipo, idEmpresa, idEstudante);

                if ("empresa".equals(u.getTipo())) {
                    return "{\"ok\":true,\"id_usuario\":" + u.getId_usuario()
                            + ",\"tipo\":\"empresa\",\"id_empresa\":" + u.getId_empresa() + "}";
                } else {
                    return "{\"ok\":true,\"id_usuario\":" + u.getId_usuario()
                            + ",\"tipo\":\"estudante\",\"id_estudante\":" + u.getId_estudante() + "}";
                }
            } catch (IllegalArgumentException ex) {
                res.status(400);
                return "{\"error\":\"" + ex.getMessage().replace("\"", "'") + "\"}";
            } catch (Exception ex) {
                ex.printStackTrace();
                res.status(500);
                return "{\"error\":\"falha ao cadastrar\"}";
            }
        });

        // ====== VAGAS ======
        get("/vagas", (req, res) -> {
            res.type("application/json");
            return GSON.toJson(vagaService.listar());
        });

        get("/vagas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            Vaga v = vagaService.obter(id);
            if (v == null) {
                res.status(404);
                return "{\"error\":\"vaga não encontrada\"}";
            }
            return GSON.toJson(v);
        });

        post("/vagas", (req, res) -> {
            res.type("application/json");
            Vaga v = GSON.fromJson(req.body(), Vaga.class);
            int id = vagaService.criar(v);
            res.status(201);
            return "{\"id_vaga\":" + id + "}";
        });

        put("/vagas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            Vaga v = GSON.fromJson(req.body(), Vaga.class);
            boolean ok = vagaService.atualizar(id, v);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"vaga não encontrada\"}";
            }
            return "{\"ok\":true}";
        });

        delete("/vagas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            boolean ok = vagaService.apagar(id);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"vaga não encontrada\"}";
            }
            return "{\"ok\":true}";
        });

        get("/empresas", (req, res) -> {
            res.type("application/json");
            return GSON.toJson(empresaService.listar());
        });

        get("/empresas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            Empresa e = empresaService.obter(id);
            if (e == null) {
                res.status(404);
                return "{\"error\":\"empresa não encontrada\"}";
            }
            return GSON.toJson(e);
        });

        // ====== EMPRESAS ======
        post("/empresas", (req, res) -> {
            res.type("application/json");
            Empresa e = GSON.fromJson(req.body(), Empresa.class);
            int id = empresaService.criar(e);
            res.status(201);
            return "{\"id_empresa\":" + id + "}";
        });

        put("/empresas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            Empresa e = GSON.fromJson(req.body(), Empresa.class);
            boolean ok = empresaService.atualizar(id, e);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"empresa não encontrada\"}";
            }
            return "{\"ok\":true}";
        });

        delete("/empresas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            boolean ok = empresaService.apagar(id);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"empresa não encontrada\"}";
            }
            return "{\"ok\":true}";
        });

        // ====== ESTUDANTES ======
        get("/estudantes", (req, res) -> {
            res.type("application/json");
            return GSON.toJson(estudanteService.listar());
        });

        get("/estudantes/:id", (req, res) -> {
            res.type("application/json");
            int id;
            try {
                id = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }
            Estudante e = estudanteService.obter(id);
            if (e == null) {
                res.status(404);
                return "{\"error\":\"estudante não encontrado\"}";
            }
            return GSON.toJson(e);
        });

        post("/estudantes", (req, res) -> {
            res.type("application/json");
            Estudante e = GSON.fromJson(req.body(), Estudante.class);
            int id = estudanteService.criar(e);
            res.status(201);
            return "{\"id_estudante\":" + id + "}";
        });

        put("/estudantes/:id", (req, res) -> {
            res.type("application/json");
            int id;
            try {
                id = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }
            Estudante e = GSON.fromJson(req.body(), Estudante.class);
            boolean ok = estudanteService.atualizar(id, e);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"estudante não encontrado\"}";
            }
            return "{\"ok\":true}";
        });

        delete("/estudantes/:id", (req, res) -> {
            res.type("application/json");
            int id;
            try {
                id = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }
            boolean ok = estudanteService.apagar(id);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"estudante não encontrado\"}";
            }
            return "{\"ok\":true}";
        });

        // ====== CURRICULOS ======
        get("/curriculos", (req, res) -> GSON.toJson(curriculoService.listar()));

        get("/curriculos/:id", (req, res) -> {
            int id;
            try {
                id = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }
            Curriculo c = curriculoService.obter(id);
            if (c == null) {
                res.status(404);
                return "{\"error\":\"curriculo não encontrado\"}";
            }
            return GSON.toJson(c);
        });

        get("/estudantes/:id/curriculo", (req, res) -> {
            int id;
            try {
                id = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }
            Curriculo c = curriculoService.obterPorEstudante(id);
            if (c == null) {
                res.status(404);
                return "{\"error\":\"curriculo não encontrado\"}";
            }
            return GSON.toJson(c);
        });

        post("/curriculos", (req, res) -> {
            Curriculo c = GSON.fromJson(req.body(), Curriculo.class);
            int id = curriculoService.criar(c);
            res.status(201);
            return "{\"id_curriculo\":" + id + "}";
        });

        put("/curriculos/:id", (req, res) -> {
            int id;
            try {
                id = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }
            Curriculo c = GSON.fromJson(req.body(), Curriculo.class);
            boolean ok = curriculoService.atualizar(id, c);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"curriculo não encontrado\"}";
            }
            return "{\"ok\":true}";
        });

        delete("/curriculos/:id", (req, res) -> {
            int id;
            try {
                id = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }
            boolean ok = curriculoService.apagar(id);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"curriculo não encontrado\"}";
            }
            return "{\"ok\":true}";
        });

        get("/curriculos/por-estudante/:id", (req, res) -> {
            res.type("application/json");
            int idEst = Integer.parseInt(req.params(":id"));
            Curriculo c = curriculoService.obterPorEstudante(idEst);
            if (c == null) {
                res.status(404);
                return "{\"error\":\"curriculo não encontrado\"}";
            }
            return GSON.toJson(c);
        });

        // ====== USUÁRIOS (buscar pelo id_estudante) ======
        get("/usuarios/por-estudante/:id", (req, res) -> {
            res.type("application/json");

            int idEst;
            try {
                idEst = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException nfe) {
                res.status(400);
                return "{\"error\":\"id inválido\"}";
            }

            try {
                Usuario u = authService.obterPorEstudante(idEst);
                if (u == null) {
                    res.status(404);
                    return "{\"error\":\"usuario não encontrado\"}";
                }

                // Se quiser retornar só alguns campos:
                com.google.gson.JsonObject json = new com.google.gson.JsonObject();
                json.addProperty("id_usuario", u.getId_usuario());
                json.addProperty("email", u.getEmail());
                json.addProperty("tipo", u.getTipo());
                if (u.getId_estudante() != null) {
                    json.addProperty("id_estudante", u.getId_estudante());
                }
                if (u.getId_empresa() != null) {
                    json.addProperty("id_empresa", u.getId_empresa());
                }

                return json.toString();
                // Se preferir tudo, pode usar:
                // return GSON.toJson(u);
            } catch (Exception ex) {
                ex.printStackTrace();
                res.status(500);
                return "{\"error\":\"falha ao buscar usuario\"}";
            }
        });

        // ====== CANDIDATURAS ======

        get("/candidaturas", (req, res) -> {
            res.type("application/json");
            return GSON.toJson(candidaturaService.listar());
        });

        get("/candidaturas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            Candidatura c = candidaturaService.obter(id);
            if (c == null) {
                res.status(404);
                return "{\"error\":\"candidatura não encontrada\"}";
            }
            return GSON.toJson(c);
        });

        get("/candidaturas/por-estudante/:id", (req, res) -> {
            res.type("application/json");
            int idEst = Integer.parseInt(req.params(":id"));
            return GSON.toJson(candidaturaService.listarPorEstudante(idEst));
        });

        post("/candidaturas", (req, res) -> {
            res.type("application/json");
            Candidatura c = GSON.fromJson(req.body(), Candidatura.class);
            int id = candidaturaService.criar(c);
            res.status(201);
            return "{\"id_candidatura\":" + id + "}";
        });
        

        delete("/candidaturas/:id", (req, res) -> {
            res.type("application/json");
            int id = Integer.parseInt(req.params(":id"));
            boolean ok = candidaturaService.apagar(id);
            if (!ok) {
                res.status(404);
                return "{\"error\":\"candidatura não encontrada\"}";
            }
            return "{\"ok\":true}";
        });
put("/candidaturas/:id/status", (req, res) -> {
    res.type("application/json");

    int id;
    try {
        id = Integer.parseInt(req.params(":id"));
    } catch (NumberFormatException e) {
        res.status(400);
        return "{\"error\":\"id inválido\"}";
    }

    JsonObject body;
    try {
        body = JsonParser.parseString(req.body()).getAsJsonObject();
    } catch (Exception e) {
        res.status(400);
        return "{\"error\":\"corpo JSON inválido\"}";
    }

    if (!body.has("status") || body.get("status").isJsonNull()) {
        res.status(400);
        return "{\"error\":\"status é obrigatório\"}";
    }

    // normaliza: tira espaços e coloca em minúsculo
    String novoStatus = body.get("status").getAsString().trim().toLowerCase();


   // ajuste a lista conforme os valores do seu ENUM (pendente/aprovada/rejeitada)
if (!novoStatus.equals("pendente")
        && !novoStatus.equals("aprovada")
        && !novoStatus.equals("rejeitada")) {
    res.status(400);
    return "{\"error\":\"status inválido\"}";
}

    CandidaturaDAO dao = new CandidaturaDAO();

    try {
        boolean ok = dao.atualizarStatus(id, novoStatus);

        if (!ok) {
            res.status(404);
            return "{\"error\":\"Candidatura não encontrada\"}";
        }

        res.status(200);
        return "{\"message\":\"Status atualizado com sucesso\"}";
    } catch (Exception e) {
        e.printStackTrace();
        res.status(500);
        return "{\"error\":\"falha ao atualizar status\"}";
    }
});




        // === CANDIDATURAS COMPLETAS POR VAGA (COM E-MAIL DO USUÁRIO) ===
        get("/candidaturas/vagas/:id", (req, res) -> {
            res.type("application/json");

            int idVaga;
            try {
                idVaga = Integer.parseInt(req.params(":id"));
            } catch (Exception e) {
                res.status(400);
                return "{\"error\":\"id de vaga inválido\"}";
            }

            // Lista todas as candidaturas e filtra pela vaga
            java.util.List<Candidatura> lista = candidaturaService.listar();
            java.util.List<java.util.Map<String, Object>> resultado = new java.util.ArrayList<>();

            for (Candidatura c : lista) {
                if (c.getId_vaga() != idVaga)
                    continue;

                Estudante e = estudanteService.obter(c.getId_estudante());
                Curriculo cv = curriculoService.obterPorEstudante(c.getId_estudante());

                // AQUI BUSCA O USUÁRIO PELO id_estudante PARA PEGAR O E-MAIL
                Usuario u = null;
                try {
                    u = authService.obterPorEstudante(c.getId_estudante());
                } catch (Exception ex) {
                    ex.printStackTrace();
                }

                java.util.Map<String, Object> item = new java.util.HashMap<>();
                item.put("id_candidatura", c.getId_candidatura());
                item.put("id_vaga", c.getId_vaga());

                java.util.Map<String, Object> estudante = new java.util.HashMap<>();
                if (e != null) {
                    estudante.put("id_estudante", e.getId_estudante());
                    estudante.put("nome", e.getNome_estudante());
                    estudante.put("foto_url", e.getFoto_url());
                }

                if (u != null) {
                    estudante.put("email", u.getEmail()); // <- E-MAIL DO USUÁRIO
                }

                if (cv != null) {
                    estudante.put("curso", cv.getCurso());
                    estudante.put("instituicao", cv.getInstituicao());
                    estudante.put("resumo_profissional", cv.getResume_profissional());
                    estudante.put("link_portfolio", cv.getLink_portfolio());
                }

                item.put("estudante", estudante);
                resultado.add(item);
            }

            return GSON.toJson(resultado);
        });

    }

    private static void enableCORS() {
        // Permitir todos os métodos e cabeçalhos para todas as rotas
        options("/*", (req, res) -> {
            String reqHeaders = req.headers("Access-Control-Request-Headers");
            if (reqHeaders != null) {
                res.header("Access-Control-Allow-Headers", reqHeaders);
            }

            String reqMethod = req.headers("Access-Control-Request-Method");
            if (reqMethod != null) {
                res.header("Access-Control-Allow-Methods", reqMethod);
            }

            return "OK";
        });

        // Definir o cabeçalho para permitir todas as origens
        before((req, res) -> {
            res.header("Access-Control-Allow-Origin", "*"); // Permitir todas as origens
            res.header("Access-Control-Allow-Credentials", "true"); // Permite credenciais, se necessário
            res.header("Access-Control-Allow-Headers", "Content-Type, Authorization"); // Adiciona outros cabeçalhos necessários
        });
    }
    
   private static byte[] downloadImage(String imageUrl) {
    try {
        java.net.URL url = new java.net.URL(imageUrl);
        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        connection.setRequestMethod("GET");
        connection.setConnectTimeout(5000);
        connection.setReadTimeout(5000);

        int status = connection.getResponseCode();
        if (status < 200 || status >= 300) {
            System.out.println("Download image HTTP status: " + status);
            return null;
        }

        try (InputStream in = connection.getInputStream();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            byte[] buffer = new byte[1024];
            int bytesRead;
            while ((bytesRead = in.read(buffer)) != -1) {
                out.write(buffer, 0, bytesRead);
            }
            return out.toByteArray();
        }
    } catch (Exception e) {
        e.printStackTrace();
        return null;
    }
}


    


}
