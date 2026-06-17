import express from "express";
import { PreInterviewBody } from "./types";
import cors from "cors";
import { scrapeGithub } from "./scrapers/github";
const app = express();

const corsOption = {
  origin: ["http://localhost:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
};

app.use(cors(corsOption));

app.use(express.json());

app.post("/api/v1/pre-interview", async (req, res) => {
  const { success, data } = PreInterviewBody.safeParse(req.body);
  if (!success) {
    return res.status(411).json({
      message: "Invalid github profile",
    });
    return;
  }
  const githubUrl = data.github;
  const githubUsername = githubUrl.split("/").pop();
  const filteredUserRepos = await scrapeGithub(githubUsername!);
  res.json({
    github: filteredUserRepos,
  })
});

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});
