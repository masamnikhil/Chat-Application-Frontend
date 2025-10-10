import { useState, useRef, useCallback, useEffect } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

export const useStomp = (onMessage, setMessagesCache, onStatusUpdate, selectedReceiverRef) => {
  const [connected, setConnected] = useState(false);
  const stompClientRef = useRef(null);
  const subscriptionRef = useRef(null);
  const retryQueueRef = useRef([]);

  // --- Connect STOMP ---
  const connect = useCallback(() => {

     if (stompClientRef.current && stompClientRef.current.active) {
    console.log("STOMP client already active");
    return;
  }
    console.log("Initializing STOMP client...");
    const socket = new SockJS("http://localhost:8080/ws-chatsync");
    const client = new Client({
      webSocketFactory: () => socket,
      connectHeaders: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      debug: (str) => console.log("STOMP debug:", str),
      reconnectDelay: 5000,
      onConnect: () => {
        console.log("✅ STOMP connected!");
        setConnected(true);

        // flush retry queue
        retryQueueRef.current.forEach(({ destination, body, messageId }) => {
          try {
            client.publish({
              destination,
              body: JSON.stringify(body),
              headers: { Authorization: "Bearer " + localStorage.getItem("token") },
            });

            // mark as sent
            setMessagesCache((prev) => ({
              ...prev,
              [body.receiverId]: prev[body.receiverId].map((m) =>
                m.id === messageId ? { ...m, status: "sent" } : m
              ),
            }));

            onStatusUpdate(body.receiverId, messageId, "sent");
          } catch (err) {
            console.error("Retry publish failed", err);
          }
        });

        retryQueueRef.current = [];

         //subscribe to personal queue
         if (subscriptionRef.current) subscriptionRef.current.unsubscribe();
        
        subscriptionRef.current = client.subscribe("/user/queue/ack", (res) => {
        const ack = JSON.parse(res.body);
        //console.log(ack)
        onStatusUpdate(ack)
      });


          subscriptionRef.current = client.subscribe("/user/queue/messages", async (res) => {
                  const msg = JSON.parse(res.body);
                  // Wrap single message into array for uniform processing
                  const messagesToProcess = Array.isArray(msg) ? msg : [msg];

                  // Update UI / state
                  onMessage({
                    user: messagesToProcess[0].senderId,
                    messages: messagesToProcess,
                    status: "DELIVERED",
                    deliveredAt: new Date().toISOString()
                  });

                  // Prepare payload depending on single or multiple messages
                  let body;
                  if (messagesToProcess.length === 1) {
                    body = JSON.stringify({
                      messageId: messagesToProcess[0].id,
                      deliveredAt: new Date().toISOString(),
                      receiverId: messagesToProcess[0].receiverId
                    });
                  } else {
                    body = JSON.stringify({
                      messageIds: messagesToProcess.map(m => m.id),
                      deliveredAt: new Date().toISOString(),
                      receiverId: messagesToProcess[0].receiverId
                    });
                  }

                    // Send DELIVERED ACK
                    client.publish({
                      destination: "/app/delivered",
                      body,
                      headers: { Authorization: "Bearer " + localStorage.getItem("token") }
                    });

                    if(messagesToProcess[0].senderId === selectedReceiverRef.current){
                          onMessage({
                            user: messagesToProcess[0].senderId,
                            messages: messagesToProcess,
                            status: "READ",
                            readAt : new Date().toISOString()
                          });

                        // Prepare payload depending on single or multiple messages
                        if (messagesToProcess.length === 1) {
                          body = JSON.stringify({
                            messageId: messagesToProcess[0].id,
                            readAt: new Date().toISOString(),
                            receiverId: messagesToProcess[0].receiverId
                          });
                        } else {
                          body = JSON.stringify({
                            messageIds: messagesToProcess.map(m => m.id),
                            readAt: new Date().toISOString(),
                            receiverId: messagesToProcess[0].receiverId
                          });
                        }
                        
                            setTimeout(() => {client.publish({
                            destination: "/app/read",
                            body,
                            headers: { Authorization: "Bearer " + localStorage.getItem("token") }
                          })}, 200);
                    }

                  });
      },
      onDisconnect: () => {
        console.warn("⚠️ STOMP disconnected");
        setConnected(false);
      },
      onWebSocketError: (evt) => {
        console.error("🌐 WebSocket transport error:", evt);
      },
      onStompError: (frame) => {
        console.error("❌ STOMP protocol error:", frame);
      },
    });

    client.activate();
    stompClientRef.current = client;
  }, [onMessage, setMessagesCache, onStatusUpdate]);

  // --- Send Message ---
  const sendMessage = useCallback(
    (destination, body, tempId) => {
      console.log("message is coming...")
      if (!stompClientRef.current || !connected) {
        console.warn("🔁 Client not connected, queuing message");
        retryQueueRef.current.push({ destination, body, tempId });
        return;
      }

      try {
        stompClientRef.current.publish({
          destination,
          body: JSON.stringify(body),
          headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        });

        console.log("📤 Message sent:", body);
      } catch (err) {
        console.error("Send failed, queued for retry", err);
        retryQueueRef.current.push({ destination, body, tempId });
      }
    },
    [connected, setMessagesCache, onStatusUpdate]
  );

  // --- Disconnect ---
  const disconnect = useCallback(() => {
    if (stompClientRef.current) {
      stompClientRef.current.deactivate();
      console.log("🔌 STOMP client disconnected manually");
      setConnected(false);
    }
  }, []);

  // --- Auto-connect on mount ---
  useEffect(() => {
    connect();
    return () => {
    disconnect(); // only run on unmount
  };
  }, []);

  return { connect, disconnect, sendMessage, connected };
};
