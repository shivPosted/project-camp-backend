import env from "../env.ts";
import app from "./app.ts";
import dbConnection from "./db/connection.ts";

const port = env.PORT;

dbConnection()
  .then(() => {
    app.listen(port, (err) => {
      console.log(`app listening on http://localhost:${port}`);
    });
  })
  .catch((err) => console.log("Mongodb connection failed"));
