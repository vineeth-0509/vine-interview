import { useEffect, useRef } from "react";
import { useParams } from "react-router";

export default function Interview() {
  const BACKEND_URL = "http://localhost:3001";
  const { interviewId } = useParams();
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    (async () => {
      const pc = new RTCPeerConnection();
      audioRef.current = document.createElement("audio");
      audioRef.current.autoplay = true;
      pc.ontrack = (e) => {
        audioRef.current!.srcObject = e.streams[0]!;
      };

      const ms = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      pc.addTrack(ms.getAudioTracks()[0]!);

      //start the session using the session description protocol (SDP)
      const dc = await pc.createOffer();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

    //   console.log("sending sdp");
      const sdpResponse = await fetch(`${BACKEND_URL}/api/v1/session/${interviewId}`, {
        method: "POST",
        body: offer.sdp,
        headers: {
          "Content-Type": "application/sdp",
        },
      });
      console.log("received sdp");
      console.log("hello");
      const text = await sdpResponse.text();
      const answer = {
        type: "answer" as const,
        sdp: text,
      };
      await pc.setRemoteDescription(answer);
    })();
  }, [interviewId]);

  return (
    <div>
      <audio autoPlay ref={audioRef}></audio>
    </div>
  );
}
