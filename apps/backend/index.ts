import express from "express";
import { PreInterviewBody } from "./types";
import axios from "axios";
const app = express();
app.use(express.json());

app.post("/api/v1/pre-interview", async (req, res)=>{
    const {success, data} = PreInterviewBody.safeParse(req.body);
    if(!success){
        return res.status(411).json({
            message :"Invalid github profile"
        })
        return;
    }
    const githubUrl = data.github;
    const githubUsername = githubUrl.endsWith("/") ? data.github.slice(0,-1) : data.github;
    const userRepoInformation =  await axios.get(`https://api.github.com/users/${githubUsername}/repos`);

})

app.listen(3001,()=>{
    console.log("Server is running on port 3001");
})