import express from "express";
import { PreInterviewBody } from "./types";
import cors from "cors";
import { scrapeGithub } from "./scrapers/github";
import { prisma } from "./db";
import { initSideband } from "./sideband";
import { calculateResult } from "./result";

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

app.post("/api/v1/session/user/response/:interviewId", async (req, res) => {
  const { message } = req.body;
  await prisma.message.create({
    data: {
      interviewId: req.params.interviewId as string,
      type: "User",
      message: message,
    },
  });
  res.json({ message: "Message Saved" });
});

app.get("/api/v1/result/:interviewId", async (req, res) => {
  const interview = await prisma.interview.findFirst({
    where: {
      id: req.params.interviewId,
    },
    include: {
      conversations: true,
    },
  });

  if (!interview) {
    res.status(411).json({
      message: "Interview not found",
    });
    return;
  }

   res.json({
    transcript: interview?.conversations.map((c) => ({
      score: interview?.score,
      feedback: interview?.feedback,
      type: c.type,
      content: c.message,
      createdAt: c.createdAt,
    })),
    status: interview.status
  });

  if (interview.status != "Done") {
    const result = await calculateResult(interview.conversations);
    await prisma.interview.update({
    where: {
      id: req.params.interviewId,
    },
    data: {
      status: "Done",
      feeback: result.feedback,
      score: result.score
    },
  });
  }
  
 
});

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});
