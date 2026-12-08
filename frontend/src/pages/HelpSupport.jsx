
import { useState } from "react";
import {
  HelpCircle,
  BookOpen,
  MessageCircle,
  Mail,
  Search,
  ChevronDown,
  ChevronUp,
  Send,
  Zap,
  BarChart3,
  Users,
  Megaphone,
  Settings,
  LifeBuoy,
  CheckCircle,
  AlertCircle,
  BrainCircuit,
  CalendarDays,
  History,
  MessageSquareText,
  Target,
  X,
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
      "Open Campaign Generator, enter your product or service, target audience, platform and campaign goal. Select your preferred tone and click Generate Campaign to create AI-powered content.",
  },
  {
    question: "How can I generate a sales pitch?",
    answer:
      "Open Sales Pitch Generator, enter your product details, customer information and product benefits. Select a tone and generate an AI-powered sales pitch.",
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
      "Predictive Analytics displays available lead and source performance insights to support business decision-making.",
  },
  {
    question: "How does Competitor Analysis work?",
    answer:
      "Open Competitor Analysis, add competitor details, enter your business name and description, select competitors and generate an AI-based competitor analysis report.",
  },
  {
    question: "How can I compare campaigns?",
    answer:
      "Open Campaign Comparison, add campaign performance figures and select up to two campaigns. Compare engagement rate, click-through rate, conversion rate and cost per conversion.",
  },
  {
    question: "Where can I see my previous campaigns?",
    answer:
      "Open the History section to view previously generated campaigns, sales pitches and saved competitor analysis reports.",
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
  {
    question: "How can I contact support?",
    answer:
      "Go to Contact Support, enter your name, email, subject and message, then click Send Message to submit your query.",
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
    description: "Generate structured and personalized sales pitches.",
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
    description: "Explore available lead and source performance insights.",
    icon: BrainCircuit,
  },
  {
    title: "Competitor Analysis",
    description: "Generate AI-based competitor analysis reports.",
    icon: Target,
  },
  {
    title: "Campaign Comparison",
    description: "Compare the performance of two campaigns.",
    icon: BarChart3,
  },
  {
    title: "Calendar",
    description: "Organize marketing activities and events.",
    icon: CalendarDays,
  },
  {
    title: "History",
    description: "View previously generated content and reports.",
    icon: History,
  },
  {
    title: "Settings",
    description: "Manage available application preferences.",
    icon: Settings,
  },
];

export default function HelpSupport() {
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  
const normalizeText = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]/g, "");

const searchText = normalizeText(search);

const filteredFAQs = faqs.filter(
  (faq) =>
    normalizeText(faq.question).includes(searchText) ||
    normalizeText(faq.answer).includes(searchText)
);

const filteredGuides = guides.filter(
  (guide) =>
    normalizeText(guide.title).includes(searchText) ||
    normalizeText(guide.description).includes(searchText)
);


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
            : "Unable to submit your message. Please try again."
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
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen space-y-8 bg-[#0B1220] p-4 text-white sm:p-6 lg:p-8">

      {/* PAGE HEADER */}
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <LifeBuoy className="text-violet-400" size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Help & Support
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              We're here to help you get the most out of MarketAI.
            </p>
          </div>
        </div>
      </section>

      {/* SEARCH HELP */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-white">
            How can we help you today?
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Find answers, explore guides and get support for your questions.
          </p>
        </div>

        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={20}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveFAQ(null);
            }}
            placeholder="Search for help... Try Sales Pitch, Campaign, Leads..."
            className="w-full rounded-xl border border-slate-700 bg-[#111C30] py-4 pl-12 pr-12 text-white outline-none placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
          />

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveFAQ(null);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              title="Clear search"
            >
              <X size={19} />
            </button>
          )}
        </div>

        {searchText && (
          <div className="mt-4 rounded-2xl border border-slate-700 bg-[#111C30] p-5">
            <h3 className="mb-4 font-semibold text-white">
              Search Results
            </h3>

            {filteredFAQs.length === 0 &&
            filteredGuides.length === 0 ? (
              <div className="py-6 text-center">
                <Search
                  size={30}
                  className="mx-auto mb-3 text-slate-500"
                />
                <p className="font-medium text-slate-300">
                  No results found.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Try another keyword or contact support.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredGuides.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-violet-400">
                      Help Guides
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {filteredGuides.map((guide) => {
                        const Icon = guide.icon;

                        return (
                          <div
                            key={guide.title}
                            className="flex items-start gap-3 rounded-xl border border-slate-700 p-4"
                          >
                            <Icon
                              size={21}
                              className="mt-1 shrink-0 text-violet-400"
                            />
                            <div>
                              <h4 className="font-medium text-white">
                                {guide.title}
                              </h4>
                              <p className="mt-1 text-sm text-slate-400">
                                {guide.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredFAQs.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-violet-400">
                      Helpful Answers
                    </p>

                    <div className="space-y-2">
                      {filteredFAQs.map((faq) => {
                        const originalIndex = faqs.indexOf(faq);
                        const isOpen = activeFAQ === originalIndex;

                        return (
                          <div
                            key={faq.question}
                            className="rounded-xl border border-slate-700 p-4"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setActiveFAQ(
                                  isOpen ? null : originalIndex
                                )
                              }
                              className="flex w-full items-center justify-between gap-3 text-left"
                            >
                              <span className="font-medium text-slate-200">
                                {faq.question}
                              </span>

                              {isOpen ? (
                                <ChevronUp
                                  size={19}
                                  className="shrink-0 text-violet-400"
                                />
                              ) : (
                                <ChevronDown
                                  size={19}
                                  className="shrink-0 text-slate-400"
                                />
                              )}
                            </button>

                            {isOpen && (
                              <p className="mt-3 text-sm leading-7 text-slate-400">
                                {faq.answer}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* HELP OPTIONS */}
      <section>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Getting Started",
              description: "Learn how to use MarketAI features and tools.",
              icon: BookOpen,
            },
            {
              title: "FAQs",
              description: "Find quick answers to common questions.",
              icon: HelpCircle,
            },
            {
              title: "Contact Support",
              description: "Send us your questions or feedback.",
              icon: MessageCircle,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-700 bg-[#111C30] p-5"
              >
                <div className="mb-4 w-fit rounded-xl bg-violet-500/15 p-3">
                  <Icon size={23} className="text-violet-400" />
                </div>

                <h3 className="font-semibold text-white">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* GETTING STARTED */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-white">
            Getting Started with MarketAI
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Explore the main features of your platform.
          </p>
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

                <h3 className="font-semibold text-white">
                  {guide.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {guide.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="rounded-2xl border border-slate-700 bg-[#111C30] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <HelpCircle className="text-violet-400" size={24} />
          <div>
            <h2 className="text-xl font-semibold text-white">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Find answers to common questions about MarketAI.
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
                  <ChevronUp className="shrink-0 text-violet-400" size={20} />
                ) : (
                  <ChevronDown className="shrink-0 text-slate-400" size={20} />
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
            <h2 className="text-xl font-semibold text-white">
              Contact Support
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Have a question? Send us a message.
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
              className="mt-5 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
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
        <Zap size={16} className="text-violet-400" />
        MarketAI Help & Support
      </div>
    </main>
  );
}
