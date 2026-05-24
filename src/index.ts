import express, { Request, Response, NextFunction } from "express";
import config from "./config";
import {
  BadRequest,
  Forbidden,
  NotFoundError,
  Unauthorized,
} from "./custom-error";

const PORT = 8080;

const profanityList = ["kerfuffle", "sharbert", "fornax"];

const replaceProfanity = (text: string): string => {
  const cleanedText = text.split(" ").map((word) => {
    if (profanityList.includes(word.toLowerCase())) {
      return "****";
    }
    return word;
  });
  return cleanedText.join(" ");
};

const handlerReadiness = (req: Request, res: Response) => {
  res.set("Content-Type", "text/plain; charset=utf-8");
  res.status(200).send("OK");
};
const handlerMetrics = (req: Request, res: Response) => {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.send(`<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.fileserverHits} times!</p>
  </body>
</html>`);
};

const handlerValidateChirp = (req: Request, res: Response) => {
  type requestData = {
    body: string;
  };
  const bodyData: requestData = req.body;

  if (bodyData.body.length > 140) {
    const errorBody = {
      error: "Chirp is too long. Max length is 140",
    };
    throw new BadRequest(JSON.stringify(errorBody));
  } else {
    type responseData = {
      cleanedBody: string;
    };
    const respBody: responseData = {
      cleanedBody: replaceProfanity(bodyData.body),
    };

    const stringifiedBody = JSON.stringify(respBody);
    res.status(200).send(stringifiedBody);
  }
};

function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof BadRequest) {
    res.status(400).send(err.message);
  } else if (err instanceof Unauthorized) {
    res.status(401).send(err.message);
  } else if (err instanceof Forbidden) {
    res.status(403).send(err.message);
  } else if (err instanceof NotFoundError) {
    res.status(404).send(err.message);
  } else {
    console.error(err);
    res.status(500).json({
      error: "Something went wrong on our end",
    });
  }
}

const middlewareLogResponses = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  res.on("finish", () => {
    if (res.statusCode >= 400) {
      console.log(
        `[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`,
      );
    }
  });
  next();
};

function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
  config.fileserverHits++;
  next();
}

const app = express();

app.use(express.json());
app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use(middlewareLogResponses);
app.get("/api/healthz", handlerReadiness);
app.post(
  "/api/validate_chirp",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await handlerValidateChirp(req, res);
    } catch (error) {
      next(error);
    }
  },
);
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", (req: Request, res: Response) => {
  config.fileserverHits = 0;
  res.send("OK");
});
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
