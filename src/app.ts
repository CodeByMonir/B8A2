import express, { type Application, type Request, type Response } from "express";
import { authRouter } from "./auth/auth.route";

const app: Application = express();

app.use(express.json());
app.use(express.text());



app.use("/api/v1/auth", authRouter);


app.get("/", (req: Request, res: Response)=> {
    res.status(200).json({
        success: true,
        message: "Welcome to server!",
        author: "CodeByMonir"
    })
});


app.use(express.json());

export default app;