import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import env, { isTest } from "../env.ts";

const app = express();

const whiteList = ["http://localhost:5173"];
const port = env.PORT;

//for security
app.use(helmet());
//for request logs
app.use(
  morgan("dev", {
    skip: () => isTest(),
  })
);

//cors policy
app.use(
  cors({
    origin:
      env.CORS_ORIGIN ||
      function (origin, callback) {
        if (!origin || whiteList.includes(origin)) {
          // Allow requests with no origin (like mobile apps, curl, Postman) or whitelisted origins
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
    credentials: true, //for cookies
    allowedHeaders: ["Authorization", "Content-Type"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  })
);

//basic configuration for request handling
app.use(
  express.json({
    limit: "16kb",
  })
);
//for handling requests  from encoded urls
app.use(
  express.urlencoded({
    limit: "16kb",
    extended: true,
  })
);
//for serving static files
(app.use(express.static("public")),
  app.get("/", (req, res) => {
    res.send("<h1>Hello Backend</h1>");
  }));

app.listen(port, (err) => {
  console.log(`app listening on http://localhost:${port}`);
});

export default app;
