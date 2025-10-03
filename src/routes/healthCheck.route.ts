import { Router } from "express";
import ApiResponse from "../utils/apiResponse.ts";

const healthCheckRouter = Router();

healthCheckRouter.get("/", (req, res) => {
  res.json(
    new ApiResponse(200, "Server is up and running", {
      check: "Hello from server",
    })
  );
});

export default healthCheckRouter;
