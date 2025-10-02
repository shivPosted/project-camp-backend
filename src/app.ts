import express from "express";

const port = process.env.PORT || 8001;

const app = express();

app.get("/", (req, res) => {
  res.send("<h1>Hello Backend</h1>");
});

app.listen(port, (err) => {
  console.log(`app listening on  http://localhost:${port}`);
});

export default app;
