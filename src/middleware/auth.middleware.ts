import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";
import jwt, { type JwtPayload } from "jsonwebtoken";
import env from "../config/env";
import type { Trole } from "../types";

const auth = (...roles: Trole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization;
      //   console.log(roles);
      if (!token) {
        throw new AppError(401, "invalid token");
      }
      const decode = jwt.verify(token, env.jwt_secret) as JwtPayload;
      //   console.log(user);

      if (roles.length && !roles.includes(decode.role)) {
        throw new AppError(403, "Forbidden");
      }
      req.user = decode;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
