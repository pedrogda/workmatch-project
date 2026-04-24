const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json({ limit: "15mb" })); // Base64 grande

const AZURE_KEY = process.env.AZURE_KEY;
const AZURE_ENDPOINT = process.env.AZURE_ENDPOINT;

app.post("/auth/verificar-rosto", async (req, res) => {
  let { imagemBase64 } = req.body;

  if (!imagemBase64) return res.status(400).json({ error: "imagemBase64 ausente" });

  // Remove prefixo caso exista: data:image/png;base64,...
  if (imagemBase64.includes(",")) {
    imagemBase64 = imagemBase64.split(",")[1];
  }

  let imageBuffer;
  try {
    imageBuffer = Buffer.from(imagemBase64, "base64");
  } catch (err) {
    return res.status(400).json({ error: "Base64 inválido" });
  }

  // Limite do Azure: 4MB
  if (imageBuffer.length > 4 * 1024 * 1024) {
    return res.status(400).json({ error: "Imagem muito grande (>4MB)" });
  }

  if (!AZURE_KEY || !AZURE_ENDPOINT) {
    return res.status(500).json({ error: "Azure KEY/ENDPOINT não configurados" });
  }

  try {
    const response = await axios.post(
      `${AZURE_ENDPOINT}/face/v1.0/detect?returnFaceId=true&detectionModel=detection_03`,
      imageBuffer,
      {
        headers: {
          "Ocp-Apim-Subscription-Key": AZURE_KEY,
          "Content-Type": "application/octet-stream"
        },
        maxBodyLength: Infinity
      }
    );

    const rostoDetectado = Array.isArray(response.data) && response.data.length > 0;
    return res.json({ ok: true, rostoDetectado });

  } catch (error) {
    console.error("Erro Azure:", error.response?.data || error.message);
    return res.status(500).json({ error: "falha ao verificar rosto" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
