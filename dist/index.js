"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const config_1 = __importDefault(require("./config"));
const custom_error_1 = require("./custom-error");
const PORT = 8080;
const profanityList = ["kerfuffle", "sharbert", "fornax"];
const replaceProfanity = (text) => {
    const cleanedText = text.split(" ").map((word) => {
        if (profanityList.includes(word.toLowerCase())) {
            return "****";
        }
        return word;
    });
    return cleanedText.join(" ");
};
const handlerReadiness = (req, res) => {
    res.set("Content-Type", "text/plain; charset=utf-8");
    res.status(200).send("OK");
};
const handlerMetrics = (req, res) => {
    res.set("Content-Type", "text/html; charset=utf-8");
    res.send(`<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config_1.default.fileserverHits} times!</p>
  </body>
</html>`);
};
const handlerValidateChirp = (req, res) => {
    const bodyData = req.body;
    if (bodyData.body.length > 140) {
        const errorBody = {
            error: "Chirp is too long. Max length is 140",
        };
        throw new custom_error_1.BadRequest(JSON.stringify(errorBody));
    }
    else {
        const respBody = {
            cleanedBody: replaceProfanity(bodyData.body),
        };
        const stringifiedBody = JSON.stringify(respBody);
        res.status(200).send(stringifiedBody);
    }
};
function errorHandler(err, req, res, next) {
    if (err instanceof custom_error_1.BadRequest) {
        res.status(400).send(err.message);
    }
    else if (err instanceof custom_error_1.Unauthorized) {
        res.status(401).send(err.message);
    }
    else if (err instanceof custom_error_1.Forbidden) {
        res.status(403).send(err.message);
    }
    else if (err instanceof custom_error_1.NotFoundError) {
        res.status(404).send(err.message);
    }
    else {
        console.error(err);
        res.status(500).json({
            error: "Something went wrong on our end",
        });
    }
}
const middlewareLogResponses = (req, res, next) => {
    res.on("finish", () => {
        if (res.statusCode >= 400) {
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`);
        }
    });
    next();
};
function middlewareMetricsInc(req, res, next) {
    config_1.default.fileserverHits++;
    next();
}
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use("/app", middlewareMetricsInc, express_1.default.static("./src/app"));
app.use(middlewareLogResponses);
app.get("/api/healthz", handlerReadiness);
app.post("/api/validate_chirp", async (req, res, next) => {
    try {
        await handlerValidateChirp(req, res);
    }
    catch (error) {
        next(error);
    }
});
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", (req, res) => {
    config_1.default.fileserverHits = 0;
    res.send("OK");
});
app.use(errorHandler);
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
