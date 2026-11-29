import { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

const loginUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.loginUserIntoDB(req.body);
        const { refreshToken } = result;
        res.cookie("refreshToken", refreshToken, {
            secure: false,  // in production mode
            httpOnly: true, // prevent XSS attack 
            sameSite: "lax",
            //maxAge:
            path: "/",
            domain: "localhost", //.example.com 
        });

        res.status(200).json({
            success: true,
            message: `User Login Successfully Done...`,
            data: result
        });

    } catch (err: unknown) {
        res.status(500).json({
            success: false,
            message: err instanceof Error
                ? err.message
                : "Internal Server Error"
        });
    }
}


const generateToken = async (req: Request, res: Response) => {
    try {
        const result = await authService.generateAccessToken(req.cookies.refreshToken);
        //console.log(req.cookies.refreshToken);

        // res.status(200).json({
        //     success: true,
        //     message: `Access Token Generated Successfully...`,
        //     data: result
        // });
        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: `Access Token Generated Successfully...`,
            data: result
        })

    } catch (err: unknown) {
        res.status(500).json({
            success: false,
            message: err instanceof Error
                ? err.message
                : "Internal Server Error"
        });
    }
}

export const authController = {
    loginUser,
    generateToken
}