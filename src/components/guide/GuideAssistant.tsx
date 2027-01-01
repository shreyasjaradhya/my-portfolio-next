"use client";

import React, { useState, useEffect, useRef } from "react";
import styles from "./GuideAssistant.module.css";
import { DEFAULT_GUIDE_CONFIG } from "@/lib/ai/guideConfig";
import { AiIcon } from "@/components/SocialIcons";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  provider?: string;
  followUps?: string[];
}

function decodeFollowUps(header: string | null): string[] {
  if (!header) return [];
  try {
    const jsonStr = atob(header);
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string").slice(0, 3) : [];
  } catch {
    return [];
  }
}

export default function GuideAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [poolIndex, setPoolIndex] = useState(0);
  const [activeProvider, setActiveProvider] = useState("Grounded AI Engine");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      role: "assistant",
      content: DEFAULT_GUIDE_CONFIG.welcomeMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const chatBodyRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      textareaRef.current?.focus();
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      window.history.pushState({ guideModalOpen: true }, "");
      const handlePopState = () => setIsOpen(false);
      window.addEventListener("popstate", handlePopState);
      return () => window.removeEventListener("popstate", handlePopState);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleClose = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (typeof window !== "undefined" && window.history.state?.guideModalOpen) {
      window.history.back();
    } else {
      setIsOpen(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 110)}px`;
    }
  };

  const handleShuffle = () => {
    setPoolIndex((prev) => (prev + 1) % DEFAULT_GUIDE_CONFIG.shufflePools.length);
  };

  const handleClear = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        content: DEFAULT_GUIDE_CONFIG.welcomeMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const userTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query,
      timestamp: userTimestamp,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    const assistantMsgId = `assistant-${Date.now()}`;
    const assistantTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    try {
      const response = await fetch("/api/guide/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error ${response.status}`);
      }

      const provider = response.headers.get("X-AI-Provider") || "Grounded AI Engine";
      const followUps = decodeFollowUps(response.headers.get("X-Followup-Questions"));
      setActiveProvider(provider);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: "assistant",
          content: "",
          timestamp: assistantTimestamp,
          provider,
          followUps,
        },
      ]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId ? { ...msg, content: accumulated } : msg
            )
          );
        }
      } else {
        const text = await response.text();
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId ? { ...msg, content: text } : msg
          )
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Guide could not connect to the assistant server.";
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: `⚠️ ${message}`,
          timestamp: assistantTimestamp,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const parseInlineFormatting = (text: string): React.ReactNode[] => {
    const parts = text.split(/(\*\*.*?\*\*|\*[^*\n]+?\*|`.*?`|\[.*?\]\(.*?\))/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return <code key={i} className={styles.inlineCode}>{part.slice(1, -1)}</code>;
      }
      const linkMatch = part.match(/\[(.*?)\]\((.*?)\)/);
      if (linkMatch) {
        const rawUrl = linkMatch[2].trim();
        const isSafeUrl =
          rawUrl.startsWith("https://") ||
          rawUrl.startsWith("http://") ||
          rawUrl.startsWith("mailto:") ||
          rawUrl.startsWith("#") ||
          rawUrl.startsWith("/");
        if (isSafeUrl) {
          const isExternal = rawUrl.startsWith("http");
          return (
            <a
              key={i}
              href={rawUrl}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className={styles.chatLink}
            >
              {linkMatch[1]}
            </a>
          );
        }
        return <span key={i}>{linkMatch[1]}</span>;
      }
      return part;
    });
  };

  // Rich Markdown Renderer: headings, tables, fenced code blocks, ordered/unordered lists
  const renderFormattedContent = (content: string) => {
    const lines = content.split("\n");
    const nodes: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      if (line.trim().startsWith("```")) {
        const lang = line.trim().slice(3).trim() || "code";
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i += 1;
        }
        const codeText = codeLines.join("\n");
        const blockId = `code-${i}-${lang}`;
        nodes.push(
          <div key={blockId} className={styles.codeBlockWrapper}>
            <div className={styles.codeHeaderRow}>
              <span className={styles.codeLang}>{lang.toUpperCase()}</span>
              <button
                type="button"
                className={styles.copyMiniBtn}
                onClick={() => handleCopy(blockId, codeText)}
              >
                {copiedId === blockId ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className={styles.codeBlock}>
              <code>{codeText}</code>
            </pre>
          </div>
        );
        i += 1;
        continue;
      }

      // Markdown table
      if (line.includes("|") && lines[i + 1]?.trim().match(/^\|?[\s:-]+\|[\s|:-]+$/)) {
        const headers = line.split("|").map((c) => c.trim()).filter(Boolean);
        i += 2; // skip header + separator
        const rows: string[][] = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
          rows.push(lines[i].split("|").map((c) => c.trim()).filter(Boolean));
          i += 1;
        }
        nodes.push(
          <div key={`tbl-${i}`} className={styles.tableWrap}>
            <table className={styles.mdTable}>
              <thead>
                <tr>
                  {headers.map((h, hIdx) => (
                    <th key={hIdx}>{parseInlineFormatting(h)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, rIdx) => (
                  <tr key={rIdx}>
                    {r.map((cell, cIdx) => (
                      <td key={cIdx}>{parseInlineFormatting(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Headings
      if (line.startsWith("### ")) {
        nodes.push(<h3 key={`h3-${i}`} className={styles.formattedHeading}>{parseInlineFormatting(line.slice(4))}</h3>);
        i += 1;
        continue;
      }
      if (line.startsWith("#### ")) {
        nodes.push(<h4 key={`h4-${i}`} className={styles.formattedSubHeading}>{parseInlineFormatting(line.slice(5))}</h4>);
        i += 1;
        continue;
      }

      // Unordered list group
      if (/^(\*|-)\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^(\*|-)\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^(\*|-)\s+/, ""));
          i += 1;
        }
        nodes.push(
          <ul key={`ul-${i}`} className={styles.formattedList}>
            {items.map((it, idx) => (
              <li key={idx} className={styles.formattedListItem}>{parseInlineFormatting(it)}</li>
            ))}
          </ul>
        );
        continue;
      }

      // Ordered list group
      if (/^\d+\.\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\d+\.\s+/, ""));
          i += 1;
        }
        nodes.push(
          <ol key={`ol-${i}`} className={styles.formattedList}>
            {items.map((it, idx) => (
              <li key={idx} className={styles.formattedListItem}>{parseInlineFormatting(it)}</li>
            ))}
          </ol>
        );
        continue;
      }

      if (!line.trim()) {
        nodes.push(<div key={`sp-${i}`} style={{ height: "4px" }} />);
        i += 1;
        continue;
      }

      nodes.push(<p key={`p-${i}`} className={styles.formattedParagraph}>{parseInlineFormatting(line)}</p>);
      i += 1;
    }

    return <div className={styles.formattedContent}>{nodes}</div>;
  };

  const currentQuestions =
    DEFAULT_GUIDE_CONFIG.shufflePools[poolIndex] || DEFAULT_GUIDE_CONFIG.defaultQuestions;
  const lastMessage = messages[messages.length - 1];
  const latestFollowUps =
    !isLoading && lastMessage?.role === "assistant" ? lastMessage.followUps || [] : [];

  return (
    <>
      {/* Floating Launch Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={styles.floatingTrigger}
          aria-label="Ask Guide - AI Portfolio Assistant"
          title="Ask Guide - AI Portfolio Assistant"
        >
          <AiIcon size={24} className={styles.triggerIcon} />
          <span className={styles.floatingTooltip}>
            Ask Guide <span className={styles.statusDotPulse} />
          </span>
        </button>
      )}

      {/* Chat Modal */}
      {isOpen && (
        <div
          className={`${styles.modalBackdrop} ${isFullScreen ? styles.modalBackdropFullScreen : ""}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div
            className={`${styles.chatWindow} ${isFullScreen ? styles.chatWindowFullScreen : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-agent-title"
          >
            {/* Header */}
            <div className={styles.chatHeader}>
              <div
                className={styles.mobileCloseBar}
                onClick={handleClose}
                onTouchEnd={handleClose}
                aria-label="Tap to close Guide"
                role="button"
                tabIndex={0}
              >
                <div className={styles.mobileClosePill} />
              </div>

              <div className={styles.headerContentRow}>
                <div className={styles.headerLeft}>
                  <div className={styles.guideAvatarBadge}>
                    <AiIcon size={20} />
                  </div>
                  <div className={styles.headerText}>
                    <div className={styles.headerTitleRow}>
                      <h2 id="guide-agent-title" className={styles.agentName}>Guide</h2>
                      <span className={styles.statusIndicator}>
                        <span className={styles.statusDot} /> Online
                      </span>
                    </div>
                    <p className={styles.agentSubtitle}>{activeProvider}</p>
                  </div>
                </div>

                <div className={styles.headerActions}>
                  <button
                    type="button"
                    onClick={() => setIsFullScreen((prev) => !prev)}
                    className={`${styles.headerBtn} ${styles.desktopOnlyBtn}`}
                    title={isFullScreen ? "Exit Full Screen" : "Full Screen Mode"}
                    aria-label="Toggle Full Screen"
                  >
                    {isFullScreen ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="4 14 10 14 10 20" />
                        <polyline points="20 10 14 10 14 4" />
                        <line x1="14" y1="10" x2="21" y2="3" />
                        <line x1="3" y1="21" x2="10" y2="14" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 3 21 3 21 9" />
                        <polyline points="9 21 3 21 3 15" />
                        <line x1="21" y1="3" x2="14" y2="10" />
                        <line x1="3" y1="21" x2="10" y2="14" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleClose}
                    onTouchEnd={handleClose}
                    className={`${styles.headerBtn} ${styles.closeBtn}`}
                    title="Close Guide (Esc)"
                    aria-label="Close Guide"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Messages Body */}
            <div ref={chatBodyRef} className={styles.messagesContainer}>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`${styles.messageRow} ${
                    msg.role === "user" ? styles.messageRowUser : styles.messageRowAssistant
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className={styles.messageAvatar}>
                      <AiIcon size={15} />
                    </div>
                  )}

                  <div className={styles.messageContentWrapper}>
                    <div
                      className={`${styles.bubble} ${
                        msg.role === "user" ? styles.userBubble : styles.assistantBubble
                      }`}
                    >
                      {msg.role === "assistant" ? renderFormattedContent(msg.content) : msg.content}
                    </div>
                    <div className={styles.metaRow}>
                      <span className={styles.messageTimestamp}>{msg.timestamp}</span>
                      {msg.role === "assistant" && msg.content && msg.id !== "welcome-msg" && (
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className={styles.copyAnswerBtn}
                          aria-label="Copy answer"
                        >
                          {copiedId === msg.id ? "Copied ✓" : "Copy"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Contextual Follow-Up Chips */}
              {latestFollowUps.length > 0 && (
                <div className={styles.followUpsRow}>
                  <span className={styles.followUpsLabel}>Follow-ups</span>
                  <div className={styles.followUpsChips}>
                    {latestFollowUps.map((f, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => sendMessage(f)}
                        className={styles.followUpChip}
                      >
                        ↳ {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className={`${styles.messageRow} ${styles.messageRowAssistant}`}>
                  <div className={styles.messageAvatar}>
                    <AiIcon size={15} />
                  </div>
                  <div className={styles.typingIndicator}>
                    <div className={styles.dot} />
                    <div className={styles.dot} />
                    <div className={styles.dot} />
                  </div>
                </div>
              )}
            </div>

            {/* Category Tabs + Question Pools (42 Questions) */}
            <div className={styles.suggestionsContainer}>
              <div className={styles.suggestionsHeader}>
                <span className={styles.suggestionsLabel}>
                  Topics ({DEFAULT_GUIDE_CONFIG.shufflePools.length * 6} Questions)
                </span>
                <button
                  type="button"
                  onClick={handleShuffle}
                  className={styles.shuffleBtn}
                  title="Next Question Topic"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="23 4 23 10 17 10" />
                    <polyline points="1 20 1 14 7 14" />
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                  </svg>
                  <span>Next</span>
                </button>
              </div>

              <div className={styles.poolTabsRow} role="tablist" aria-label="Question categories">
                {DEFAULT_GUIDE_CONFIG.poolLabels.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={poolIndex === idx}
                    onClick={() => setPoolIndex(idx)}
                    className={`${styles.poolTab} ${poolIndex === idx ? styles.poolTabActive : ""}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className={styles.suggestionsGrid}>
                {currentQuestions.map((q, idx) => (
                  <button
                    key={`${poolIndex}-${idx}`}
                    type="button"
                    onClick={() => sendMessage(q)}
                    disabled={isLoading}
                    className={styles.suggestionChip}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <div className={styles.inputContainer}>
              <div className={styles.inputRow}>
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Guide about projects, RTL, SIH 2026, or concepts…"
                  rows={1}
                  className={styles.textarea}
                  disabled={isLoading}
                />

                <div className={styles.inputActions}>
                  {messages.length > 1 && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className={styles.clearBtn}
                      title="Clear conversation"
                      aria-label="Clear conversation"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isLoading}
                    className={styles.sendBtn}
                    aria-label="Send message"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className={styles.inputFooterHint}>
                <span>Grounded in 11 projects &amp; 2 experiences</span>
                <span className={styles.desktopOnlyHint}>Enter ↵ to send • Shift+Enter newline</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
