import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ChatCircleDotsIcon,
  PaperPlaneRightIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Ask } from "@/api/orval/schemas";
import { useLocation } from "react-router-dom";

type Message = {
  role: "assistant" | "user";
  content: string;
  isLoading?: boolean;
};

export function Agent() {
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();

  if (location.pathname === "/login") return <></>;

  const handleSendMessage = async () => {
    if (isLoading) return;
    setIsLoading(true);
    const userMessage: Message = { role: "user", content: prompt };
    const assistantMessage: Message = {
      role: "assistant",
      content: "",
      isLoading: true,
    };

    setChat((prevChat) => [...prevChat, userMessage, assistantMessage]);
    setPrompt("");
    const askFetch = async () => {
      return await fetch(`${import.meta.env.VITE_API_URL}/api/assistant/ask`, {
        credentials: "include",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: prompt,
          chat: chat,
        } as Ask),
      });
    };
    let res = await askFetch();
    if (!res.ok) {
      await fetch(`${import.meta.env.VITE_API_URL}/api/auth/refresh`, {
        credentials: "include",
        method: "POST",
      });
      res = await askFetch();
    }
    if (!res.body) {
      setIsLoading(false);
      setPrompt("");
    }
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const events = chunk.split("\t");
      for (const e of events) {
        if (e) {
          const parsedEvent = JSON.parse(e);
          if (parsedEvent["event"] === "token") {
            setChat((prev) => {
              const lastMessage = prev[prev.length - 1];
              const restOfChat = prev.slice(0, -1);

              return [
                ...restOfChat,
                {
                  ...lastMessage,
                  content: lastMessage.content + parsedEvent["data"]["content"],
                  isLoading: undefined,
                },
              ];
            });
          }
        }
      }
    }
    setIsLoading(false);
  };

  return (
    <motion.div
      onClick={() => {
        if (!open) setOpen(true);
      }}
      className={cn(
        "fixed bottom-10 right-10 border overflow-hidden z-50",
        open ? "min-h-100 min-w-70" : "",
      )}
      animate={{
        width: open ? "20%" : "60px",
        height: open ? "50%" : "60px",
        borderRadius: open ? "0" : "100%",
        backgroundColor: open ? "var(--background)" : "var(--foreground)",
        borderWidth: open ? "1px" : "0",
      }}
      transition={{
        type: "spring",
        bounce: 0.3,
      }}
    >
      {open ? (
        <div className="flex flex-col h-full">
          <div className="p-4 flex flex-row items-center justify-between border-b">
            <h2 className="font-bold">Assistant</h2>
            <Button
              variant="ghost"
              onClick={() => {
                setOpen(false);
              }}
            >
              <XIcon />
            </Button>
          </div>
          <div className="flex-1 flex flex-col min-h-0 p-4 justify-between gap-2">
            <div className="flex-1 flex flex-col gap-4 overflow-y-auto">
              {chat.map((c) => {
                return (
                  <div
                    className={cn(
                      "p-2 px-4 w-fit",
                      c.role === "user" ? "bg-gray-500/50 self-end" : "border",
                      c.isLoading ? "text-gray-500/50" : "",
                    )}
                  >
                    {c.isLoading ? "Thinking..." : c.content}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-row gap-4">
              <Input
                placeholder="Chat with the AI"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <Button onClick={handleSendMessage}>
                <PaperPlaneRightIcon />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex justify-center items-center h-full">
          <ChatCircleDotsIcon size={32} className="text-background" />
        </div>
      )}
    </motion.div>
  );
}
