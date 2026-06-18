import express from "express";
import { PreInterviewBody } from "./types";
import cors from "cors";
import { scrapeGithub } from "./scrapers/github";
import { prisma } from "./db";
import { initSideband } from "./sideband";

const app = express();

const corsOption = {
  origin: ["http://localhost:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
};

app.use(cors(corsOption));
app.use(express.json());
app.use(express.text({ type: ["application/sdp", "text/plain"] }));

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
  const interview = await prisma.interview.create({
    data: {
      githubMetadata: JSON.stringify(filteredUserRepos),
      status: "Pre",
    },
  });
  res.json({
    id: interview.id,
  });
});

app.post("/api/v1/session/:interviewId", async (req, res) => {
  // console.log("session route hit");
  // console.log("Body:", req.body);
  const sessionConfig = JSON.stringify({
    type: "realtime",
    model: "gpt-realtime",
    audio: { output: { voice: "marin" } },
  });

  const fd = new FormData();
  fd.set("sdp", req.body);
  fd.set("session", sessionConfig);

  // console.log("Before openai");
  // console.log(process.env.OPENAI_API_KEY!);
  try {
    const sdpResponse = await fetch(
      "https://api.openai.com/v1/realtime/calls",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY!}`,
          "OpenAI-Safety-Identifier": "hashed-user-id",
        },
        body: fd,
      },
    );
    console.log("after openai");
    console.log("Status:", sdpResponse.status);
    const location = sdpResponse.headers.get("Location");
    const callId = location?.split("/").pop();
    console.log(callId);
    const sdp = await sdpResponse.text();
    res.send(sdp);
    initSideband(callId, req.params.interviewId as string);
  } catch (error) {
    console.error("Token generation error:", error);
    res.status(500).json({ error: "Failed to generate token" });
  }
});

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});
