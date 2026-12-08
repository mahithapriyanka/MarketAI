
import { useState } from "react";
import {
  LifeBuoy,
  MessageCircle,
  Send,
  Bot,
  User,
  Sparkles,
  Trash2,
  BookOpen,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Mail,
  CheckCircle,
  AlertCircle,
  Megaphone,
  Users,
  BarChart3,
  BrainCircuit,
  Target,
  CalendarDays,
  History,
  Settings,
  MessageSquareText,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

const faqs = [
  {
    question: "What is MarketAI?",
    answer:
      "MarketAI is an AI-powered sales and marketing assistant that helps businesses generate campaigns, create sales pitches, analyze leads and improve marketing performance.",
  },
  {
    question: "How do I generate a marketing campaign?",
    answer:
      "Open Campaign Generator, enter your product or service, target audience, platform and campaign goal. Select your preferred tone and click Generate Campaign.",
  },
  {
    question: "How can I generate a sales pitch?",
    answer:
      "Open Sales Pitch Generator, enter your product details, customer information and product benefits. Select a tone and generate your sales pitch.",
  },
  {
    question: "How can I manage my leads?",
    answer:
      "Open Lead Management to add, view, update and delete customer leads. You can also track their status.",
  },
  {
    question: "What are Lead Insights?",
    answer:
      "Lead Insights provides summaries of customer leads and helps you understand lead distribution and status.",
  },
  {
    question: "What is Lead Scoring?",
    answer:
      "Lead Scoring helps prioritize potential customers using scores calculated from available lead information.",
  },
  {
    question: "How can I view marketing performance?",
    answer:
      "Visit Analytics to view available business and marketing performance information, metrics and summaries.",
  },
  {
    question: "What is Predictive Analytics?",
    answer:
      "Predictive Analytics displays available lead and source performance insights to support business decisions.",
  },
  {
    question: "How does Competitor Analysis work?",
    answer:
      "Open Competitor Analysis, enter your business and competitor details, and generate an AI-based competitor analysis report.",
  },
  {
    question: "How can I compare campaigns?",
    answer:
      "Open Campaign Comparison, add campaign performance figures and compare engagement rate, click-through rate, conversion rate and cost per conversion.",
  },
  {
    question: "Where can I see my previous campaigns?",
    answer:
      "Open History to view previously generated campaigns, sales pitches and saved competitor analysis reports.",
  },
  {
    question: "What is the Calendar module?",
    answer:
      "The Calendar module helps organize and view marketing activities and scheduled events.",
  },
  {
    question: "Can I change my profile settings?",
    answer:
      "Open Settings to manage the preferences available in your MarketAI application.",
  },
];

const guides = [
  {
    title: "Campaign Generator",
    description: "Create AI-powered marketing campaigns.",
    icon: Megaphone,
  },
  {
    title: "Sales Pitch Generator",
    description: "Generate personalized sales pitches.",
    icon: MessageSquareText,
  },
  {
    title: "Lead Management",
    description: "Organize and manage customer leads.",
    icon: Users,
  },
  {
    title: "Lead Insights",
    description: "Understand customer lead information.",
    icon: BarChart3,
  },
  {
    title: "Analytics",
    description: "Track marketing and sales performance.",
    icon: BarChart3,
  },
  {
    title: "Predictive Analytics",
    description: "Explore lead and source performance insights.",
    icon: BrainCircuit,
  },
  {
    title: "Competitor Analysis",
    description: "Generate competitor analysis reports.",
    icon: Target,
  },
  {
    title: "Campaign Comparison",
    description: "Compare the performance of campaigns.",
    icon: BarChart3,
  },
  {
    title: "Calendar",
    description: "Organize marketing activities and events.",
    icon: CalendarDays,
  },
  {
    title: "History",
    description: "View previously generated content.",
    icon: History,
  },
  {
    title: "Settings",
    description: "Manage application preferences.",
    icon: Settings,
  },
];

const suggestions = [
  "How do I generate a sales pitch?",
  "Explain Lead Scoring",
  "How does Competitor Analysis work?",
  "How can I improve my marketing campaign?",
];

export default function HelpSupport() {
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm MarketAI Support Assistant. 👋 Ask me anything about MarketAI, sales, marketing or how to use the application. I'm here to help!",
    },
  ]);

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChatSubmit = async (e, suggestedQuestion) => {
    e?.preventDefault();

    const question = (suggestedQuestion || chatInput).trim();

    if (!question || chatLoading) return;

    const history = chatMessages.slice(1).map((message) => ({
      role: message.role,
      content: message.content,
    }));

    setChatMessages((prev) => [
      ...prev,
      { role: "user", content: question },
    ]);

    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/support-chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          history,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to get an answer. Please try again."
        );
      }

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err.message || "Unable to connect to MarketAI. Please try again.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const clearChat = () => {
    if (chatLoading) return;

    setChatMessages([
      {
        role: "assistant",
        content:
          "Chat cleared! 👋 What would you like to know about MarketAI?",
      },
    ]);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch(`${API_URL}/api/support-messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to submit your message."
        );
      }

      setSuccess(true);
      setForm({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen space-y-8 bg-[#0B1220] p-4 text-white sm:p-6 lg:p-8">
      {/* HEADER */}
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <LifeBuoy className="text-violet-400" size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">Help & Support</h1>
            <p className="mt-1 text-sm text-slate-400">
              Your AI-powered assistant for MarketAI.
            </p>
          </div>
        </div>
      </section>

      {/* AI CHAT */}
      <section className="overflow-hidden rounded-2xl border border-slate-700 bg-[#111C30]">
        <div className="flex items-center justify-between border-b border-slate-700 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/15 p-3">
              <Bot size={25} className="text-violet-400" />
            </div>

            <div>
              <h2 className="font-semibold text-white">
                MarketAI AI Assistant
              </h2>
              <p className="mt-1 flex items-center gap-2 text-xs text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                AI-powered support
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearChat}
            disabled={chatLoading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-400 transition hover:border-red-500/50 hover:text-red-400 disabled:opacity-40"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </div>

        {/* CHAT MESSAGES */}
        <div className="max-h-[520px] min-h-[350px] space-y-5 overflow-y-auto p-4 sm:p-6">
          {chatMessages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/20">
                  <Bot size={20} className="text-violet-400" />
                </div>
              )}

              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[75%] ${
                  message.role === "user"
                    ? "rounded-br-sm bg-violet-600 text-white"
                    : "rounded-bl-sm border border-slate-700 bg-[#0B1220] text-slate-200"
                }`}
              >
                {message.content}
              </div>

              {message.role === "user" && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700">
                  <User size={19} className="text-white" />
                </div>
              )}
            </div>
          ))}

          {chatLoading && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20">
                <Bot size={20} className="text-violet-400" />
              </div>

              <div className="rounded-2xl border border-slate-700 bg-[#0B1220] px-4 py-3 text-sm text-slate-400">
                <span className="animate-pulse">
                  MarketAI is thinking...
                </span>
              </div>
            </div>
          )}
        </div>

        {/* SUGGESTED QUESTIONS */}
        {chatMessages.length === 1 && (
          <div className="border-t border-slate-700 px-4 py-4 sm:px-6">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Sparkles size={15} className="text-violet-400" />
              Try asking
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={chatLoading}
                  onClick={() => handleChatSubmit(null, question)}
                  className="rounded-xl border border-slate-700 bg-[#0B1220] px-3 py-2 text-left text-xs text-slate-300 transition hover:border-violet-500 hover:text-violet-300 disabled:opacity-50"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CHAT INPUT */}
        <form
          onSubmit={handleChatSubmit}
          className="border-t border-slate-700 p-4 sm:p-5"
        >
          <div className="flex items-end gap-3 rounded-xl border border-slate-700 bg-[#0B1220] p-2 focus-within:border-violet-500">
            <textarea
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleChatSubmit(e);
                }
              }}
              placeholder="Ask anything about MarketAI..."
              rows={1}
              maxLength={2000}
              className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />

            <button
              type="submit"
              disabled={!chatInput.trim() || chatLoading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              title="Send message"
            >
              <Send size={19} />
            </button>
          </div>

          <p className="mt-2 text-center text-xs text-slate-500">
            MarketAI AI Assistant can make mistakes. Verify important
            information.
          </p>
        </form>
      </section>

      {/* GETTING STARTED */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <BookOpen className="text-violet-400" size={23} />
          <div>
            <h2 className="text-xl font-semibold">
              Getting Started with MarketAI
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Explore the main features of your platform.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {guides.map((guide) => {
            const Icon = guide.icon;

            return (
              <div
                key={guide.title}
                className="rounded-2xl border border-slate-700 bg-[#111C30] p-5 transition hover:border-violet-500/60"
              >
                <Icon size={25} className="mb-4 text-violet-400" />
                <h3 className="font-semibold">{guide.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {guide.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="rounded-2xl border border-slate-700 bg-[#111C30] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <HelpCircle className="text-violet-400" size={24} />
          <div>
            <h2 className="text-xl font-semibold">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Find quick answers to common questions.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-700">
          {faqs.map((faq, index) => (
            <div key={index} className="py-4">
              <button
                type="button"
                onClick={() =>
                  setActiveFAQ(activeFAQ === index ? null : index)
                }
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="font-medium text-slate-200">
                  {faq.question}
                </span>

                {activeFAQ === index ? (
                  <ChevronUp
                    className="shrink-0 text-violet-400"
                    size={20}
                  />
                ) : (
                  <ChevronDown
                    className="shrink-0 text-slate-400"
                    size={20}
                  />
                )}
              </button>

              {activeFAQ === index && (
                <p className="mt-3 pr-6 text-sm leading-7 text-slate-400">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT SUPPORT */}
      <section className="rounded-2xl border border-slate-700 bg-[#111C30] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <Mail className="text-violet-400" size={24} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">Contact Support</h2>
            <p className="mt-1 text-sm text-slate-400">
              Need more help? Send us a message.
            </p>
          </div>
        </div>

        {success ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
            <CheckCircle className="mb-3 text-emerald-400" size={35} />
            <h3 className="text-lg font-semibold text-emerald-300">
              Message Submitted!
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Your message has been saved successfully.
            </p>
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="mt-5 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold hover:bg-violet-500"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Your Name
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-700 bg-[#0B1220] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={150}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-slate-700 bg-[#0B1220] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Subject
              </label>
              <input
                name="subject"
                type="text"
                required
                minLength={3}
                maxLength={200}
                value={form.subject}
                onChange={handleChange}
                placeholder="Enter message subject"
                className="w-full rounded-xl border border-slate-700 bg-[#0B1220] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Message
              </label>
              <textarea
                name="message"
                required
                minLength={5}
                maxLength={3000}
                rows={5}
                value={form.message}
                onChange={handleChange}
                placeholder="Describe your question or issue..."
                className="w-full resize-y rounded-xl border border-slate-700 bg-[#0B1220] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                <AlertCircle size={19} className="shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={18} />
              {loading ? "Submitting..." : "Send Message"}
            </button>
          </form>
        )}
      </section>

      {/* FOOTER */}
      <div className="flex items-center justify-center gap-2 pb-3 text-sm text-slate-500">
        <Sparkles size={16} className="text-violet-400" />
        MarketAI AI-Powered Help & Support
      </div>
    </main>
  );
}
