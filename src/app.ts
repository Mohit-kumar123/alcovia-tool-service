import express from "express";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import toolRouter from "./routes/tool.routes";
import { dataRepository } from "./repositories/data.repository";
import { actionLogRepository } from "./repositories/action-log.repository";

const app = express();

app.disable("x-powered-by");
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({
    ok: true,
    data: {
      status: "healthy",
    },
  });
});

app.use("/tools", toolRouter);
app.post("/reset", (_req, res) => {
  dataRepository.reset();
  actionLogRepository.clear();

  res.status(200).json({
    ok: true,
    data: {
      reset: true,
    },
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
