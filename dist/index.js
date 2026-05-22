"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const config_1 = __importDefault(require("./config"));
const PORT = 8080;
const handlerReadiness = (req, res) => {
    res.set("Content-Type", "text/plain; charset=utf-8");
    res.status(200).send("OK");
};
const handlerMetrics = (req, res) => {
    res.send(`Hits: ${config_1.default.fileserverHits}}`);
};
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
app.use("/app", middlewareMetricsInc, express_1.default.static("./src/app"));
app.use(middlewareLogResponses);
app.get("/healthz", handlerReadiness);
app.get("/metrics", handlerMetrics);
app.get("/reset", (req, res) => {
    config_1.default.fileserverHits = 0;
    res.send("OK");
});
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
