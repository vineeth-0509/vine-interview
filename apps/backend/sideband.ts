import WebSocket from "ws";

export function initSideband(callId: string | undefined, interviewId: string) {
  const url = "wss://api.openai.com/v1/realtime?call_id=" + callId;
  const ws = new WebSocket(url, {
    headers: {
      Authorization: "Bearer " + process.env.OPENAI_API_KEY,
    },
  });

  ws.on("open", function Open() {
    console.log("Connected to server");
    ws.send(
      JSON.stringify({
        type: "session.update",
        session: {
          type: "realtime",
          instructions: `You are supposed to interview this user on their computer science intellect, Ask around 2-3 questions based on their experience. Please use english only during the interview`,
        },
      }),
    );
  });

  ws.on("message", function incoming(message) {
    const parsedMessage = JSON.parse(message.toString());
    if (parsedMessage.type == "response.done") {
      console.log(JSON.stringify(parsedMessage));
    }
  });
}
