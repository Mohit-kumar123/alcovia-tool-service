import express from "express";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import toolRouter from "./routes/tool.routes";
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

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
