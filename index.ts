import express from "express";
import { PreInterviewBody } from "./types";
const app = express();
app.use(express.json());

app.post("/api/v1/pre-interview", (req, res)=>{
    const {success, data} = PreInterviewBody.safeParse(req.body);
    if(!success){
        return res.status(411).json({
            message :"Invalid github profile"
        })
    }
})

app.listen(3001,()=>{
    console.log("Server is running on port 3001");
})