import type { HealthDummyType } from "../routes/healthCheck.route.ts";
import ApiResponse from "../utils/apiResponse.ts";
import asyncHandler from "../utils/asyncHandler.ts";

const healthCheck = asyncHandler<any, any, HealthDummyType>(
  async (req, res, next) => {
    const { patientName, age } = req.body;
    console.log(patientName);
    return res.status(200).json(
      new ApiResponse(200, "Successfull data operation 😂", {
        patientName,
        age,
      })
    );
  }
);

export { healthCheck };
