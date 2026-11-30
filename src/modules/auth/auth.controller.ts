import type { NextFunction, Request, Response } from "express";
import { sendResponsed } from "../../utils/sendResponsed";
import { authServices } from "./auth.service";

const userSignup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authServices.signUpUserIntoDB(req.body);

    sendResponsed(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    // sendResponsed(res, {
    //   statusCode: 500,
    //   success: false,
    //   message: error.message,
    // });
    next(error);
  }
};

const userLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authServices.loinUserIntoDB(req.body);
    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};
export const authController = {
  userSignup,
  userLogin,
};
