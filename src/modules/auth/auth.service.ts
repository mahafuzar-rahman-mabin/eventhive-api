import { hash } from "bcrypt";
import { pool } from "../../config/db";
import type { IlogUser, IPayload, Iuser } from "./auth.interface";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import env from "../../config/env";
import { AppError } from "../../utils/appError";

const signUpUserIntoDB = async (payload: Iuser) => {
  const { name, email, password, role } = payload;

  if (!name || !email || !password) {
    throw new AppError(400, "Validation failed");
  }

  const emailCheck = await pool.query(
    `
    SELECT * FROM users WHERE email = $1
    `,
    [email],
  );
  if (emailCheck.rowCount && emailCheck.rowCount > 0) {
    throw new AppError(409, "email already registered");
  }

  const hashPassword = await hash(password, 10);

  const user = await pool.query(
    `
    INSERT INTO users(name, email, password, role)
    VALUES($1,$2,$3,COALESCE($4, 'attendee')) RETURNING *
    `,
    [name, email, hashPassword, role],
  );

  delete user.rows[0].password;
  return user;
};

const loinUserIntoDB = async (payload: IlogUser) => {
  const { email, password } = payload;

  if (
    !email ||
    typeof email !== "string" ||
    !password ||
    typeof password !== "string"
  ) {
    throw new AppError(400, "Invalid email or password");
  }

  const user = await pool.query(
    `
    SELECT id, name, email, password, role FROM users WHERE email = $1
    `,
    [email],
  );

  if (user.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const machPass = await bcrypt.compare(password, user.rows[0].password);

  if (!machPass) {
    throw new AppError(401, "Invalid email or password");
  }

  const userDetails = user.rows[0];
  const jwtPayload: IPayload = {
    id: Number(userDetails.id),
    role: userDetails.role,
  };

  const signOptions: jwt.SignOptions = {
    expiresIn: (env.jwt_expires_in || "7d") as NonNullable<
      jwt.SignOptions["expiresIn"]
    >,
  };

  const accessToken = jwt.sign(
    jwtPayload,
    env.jwt_secret as jwt.Secret,
    signOptions,
  );

  const { password: _removedPassword, ...safeUser } = userDetails;

  return { token: accessToken, user: safeUser };
};

export const authServices = {
  signUpUserIntoDB,
  loinUserIntoDB,
};
