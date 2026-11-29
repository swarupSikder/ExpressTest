import { JwtPayload } from './../../../node_modules/@types/jsonwebtoken/index.d';
import bcrypt from "bcryptjs";
import { pool } from "../../../db";
import jwt from "jsonwebtoken";
import config from '../../../config';

const loginUserIntoDB = async (payLoad: { email: string; password: string }) => {
    const { email, password } = payLoad;

    const user = await pool.query(
        `SELECT * FROM users WHERE email=$1`, [email]
    );

    if (user.rowCount === 0) {
        throw new Error("Invalid Login !!!");
    }

    const checkPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!checkPassword) {
        throw new Error("Invalid Login !!!");
    }

    if (!user.rows[0].is_active) {
        throw new Error("User Blocked !!!");
    }



    const JwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    }
    const accessToken = jwt.sign(
        JwtPayload,
        config.jwt_secret,
        { expiresIn: "1h" }
    );
    const refreshToken = jwt.sign(
        JwtPayload,
        config.refresh_secret,
        { expiresIn: "10d" }
    );
    return { accessToken, refreshToken, user: user.rows[0] };
}




const generateAccessToken = async (token: string) => {
    //1-> Check token exists
    if (!token) {
        throw new Error("Unauthorized access detected!!!");
    }

    //2-> Check validity of the token
    const decode = jwt.verify(token as string, config.refresh_secret) as JwtPayload;
    // console.log(decode);
    const user = await pool.query(
        `SELECT * FROM users WHERE email=$1;
        `, [decode.email]
    );
    if (user.rowCount === 0) {
        throw new Error("User Not Found!!!");
    }

    if (!user.rows[0].is_active) {
        throw new Error("Forbidden!!!");
    }

    const JwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    }
    const accessToken = jwt.sign(
        JwtPayload,
        config.jwt_secret,
        { expiresIn: "1h" }
    );

    return { accessToken };
}

export const authService = {
    loginUserIntoDB,
    generateAccessToken
}