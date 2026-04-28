"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  Plus,
  Mic,
  Globe,
  Bot,
  User,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Sidebar from "@/components/layout/Sidebar";
import type { ChatMessage } from "@/lib/types";
import { useAuthContext } from "@/contexts/AuthContext";
import { useNeeds } from "@/hooks/useNeeds";
import { useVolunteers } from "@/hooks/useVolunteers";
import ProtectedRoute from "@/components/ProtectedRoute";

const suggestedQuestions = [
  "How many urgent needs today?",
  "Which ward has most food shortage?",
  "List available medical volunteers",
  "Generate this week's impact report",
];

export default function ChatbotPage() {
  const { appUser } = useAuthContext();
  const { needs } = useNeeds();
  const { volunteers } = useVolunteers();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          context: {
            needs,
            volunteers,
            ngoName: "NeedBridge NGO",
          },
        }),
      });

      const resData = await response.json().catch(() => ({}));

      if (!response.ok) {
        // For quota exceeded, show helpful message not a crash
        const friendlyMsg =
          response.status === 429
            ? "⚠️ **AI quota exhausted for today.**\n\nThe free Gemini API resets at midnight. To restore AI immediately:\n1. Go to [aistudio.google.com](https://aistudio.google.com)\n2. Create a new API key\n3. Update `GEMINI_API_KEY` in `.env.local`\n\nYour data is still accessible from the dashboard."
            : response.status === 503
            ? "⚠️ **AI not configured.** Add your `GEMINI_API_KEY` to `.env.local` and restart the server."
            : resData.error || "AI service temporarily unavailable. Please try again.";

        const aiMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          role: "assistant",
          content: friendlyMsg,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMsg]);
        return;
      }

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: resData.data || resData.text || "No response from AI.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      console.error("Chat fetch error:", err);
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: "⚠️ Network error. Please check your connection and try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-h-[calc(100vh-64px)] flex">
          {/* Left sidebar - Chat history */}
          <div className="hidden md:flex flex-col w-[260px] bg-white border-r border-gray-200/60">
            <div className="p-4 border-b border-gray-100">
              <Button
                onClick={() => setMessages([])}
                className="w-full bg-seva-primary hover:bg-seva-primary-dark text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Chat
              </Button>
            </div>

            <ScrollArea className="flex-1 px-3 py-4">
              <p className="text-xs text-gray-400 text-center px-4">
                Chat history is currently stored in this session only.
              </p>
            </ScrollArea>

            {/* Suggested questions */}
            <div className="border-t border-gray-100 p-3">
              <p className="text-[10px] text-gray-400 uppercase font-semibold mb-2 px-1">
                Suggested
              </p>
              <div className="space-y-1">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="w-full text-left px-2.5 py-1.5 rounded-md text-[12px] text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors line-clamp-1"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col bg-gray-50/30">
            {/* Chat header */}
            <div className="bg-white border-b border-gray-200/60 px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-seva-purple to-seva-primary flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">
                    NeedBridge AI Assistant
                  </h2>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-seva-purple/30 text-seva-purple">
                      <Sparkles className="w-2.5 h-2.5 mr-0.5" />
                      Gemini 1.5 Flash
                    </Badge>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLang(lang === "en" ? "hi" : "en")}
                className="text-gray-500"
              >
                <Globe className="w-4 h-4 mr-1" />
                {lang === "en" ? "HI" : "EN"}
              </Button>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-6">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                  <div className="w-16 h-16 rounded-2xl bg-seva-purple-light flex items-center justify-center mb-5 animate-float">
                    <Sparkles className="w-8 h-8 text-seva-purple" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Ask me anything about your community data
                  </h3>
                  <p className="text-sm text-gray-500 max-w-sm mb-8">
                    I can analyze live needs, find volunteers, generate reports, and provide actionable insights.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-left px-4 py-3 rounded-xl border border-gray-200 bg-white hover:shadow-md hover:border-seva-primary/30 transition-all text-sm text-gray-700"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-seva-primary mb-1" />
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 max-w-3xl mx-auto">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 animate-fade-in-up ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-seva-purple to-seva-primary flex items-center justify-center flex-shrink-0 mt-1">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div
                        className={`px-4 py-3 max-w-[75%] ${
                          msg.role === "user"
                            ? "bg-seva-primary text-white rounded-2xl rounded-br-sm"
                            : "bg-white border border-gray-200 rounded-2xl rounded-bl-sm shadow-sm overflow-hidden"
                        }`}
                      >
                        {msg.role === "assistant" ? (
                          <div
                            className="text-sm text-gray-800 leading-relaxed prose prose-sm max-w-none
                              prose-table:border-collapse prose-th:border prose-th:border-gray-200 prose-th:px-3 prose-th:py-1.5 prose-th:bg-gray-50 prose-th:text-xs prose-th:font-semibold
                              prose-td:border prose-td:border-gray-200 prose-td:px-3 prose-td:py-1.5 prose-td:text-xs
                              prose-strong:text-gray-900"
                            dangerouslySetInnerHTML={{
                              __html: msg.content
                                .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                                .replace(/\n\n/g, "<br/><br/>")
                                .replace(/\n\|/g, "\n|")
                                .replace(
                                  /\|(.+)\|\n\|[-| ]+\|\n((\|.+\|\n?)+)/g,
                                  (_, header, body) => {
                                    const headers = header.split("|").map((h: string) => h.trim()).filter(Boolean);
                                    const rows = body.trim().split("\n").map((row: string) =>
                                      row.split("|").map((c: string) => c.trim()).filter(Boolean)
                                    );
                                    return `<div class="overflow-x-auto"><table class="my-2 w-full"><thead><tr>${headers
                                      .map((h: string) => `<th>${h}</th>`)
                                      .join("")}</tr></thead><tbody>${rows
                                      .map((r: string[]) => `<tr>${r.map((c: string) => `<td>${c}</td>`).join("")}</tr>`)
                                      .join("")}</tbody></table></div>`;
                                  }
                                )
                                .replace(/\n- /g, "<br/>• "),
                            }}
                          />
                        ) : (
                          <p className="text-sm">{msg.content}</p>
                        )}
                      </div>
                      {msg.role === "user" && (
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 mt-1">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Typing indicator */}
                  {isTyping && (
                    <div className="flex gap-3 items-start">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-seva-purple to-seva-primary flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-seva-purple typing-dot" />
                          <div className="w-2 h-2 rounded-full bg-seva-purple typing-dot" />
                          <div className="w-2 h-2 rounded-full bg-seva-purple typing-dot" />
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            {/* Input bar */}
            <div className="bg-white border-t border-gray-200/60 p-4">
              <div className="max-w-3xl mx-auto flex items-center gap-2">
                <div className="flex-1 relative">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      lang === "en"
                        ? "Ask anything about your community data..."
                        : "अपने समुदाय डेटा के बारे में कुछ भी पूछें..."
                    }
                    className="pr-10 h-11"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 text-gray-400 hover:text-gray-600"
                  >
                    <Mic className="w-4 h-4" />
                  </Button>
                </div>
                <Button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isTyping}
                  className="bg-seva-primary hover:bg-seva-primary-dark text-white h-11 w-11 p-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
