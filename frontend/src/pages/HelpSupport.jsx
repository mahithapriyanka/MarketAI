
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
} from "lucide-react";

export default function HelpSupport() {
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const faqs = [
    {
      question: "What is MarketAI?",
      answer:
        "MarketAI is an AI-powered sales and marketing assistant that helps businesses generate campaigns, manage leads, create sales pitches and analyze marketing performance.",
    },
    {
      question: "How do I generate a marketing campaign?",
      answer:
        "Open Campaign Generator from the sidebar. Enter your product details, select your platform and campaign goal, then generate your AI-powered campaign.",
    },
    {
      question: "How can I manage my leads?",
      answer:
        "Go to Lead Management to add, view and manage your leads. You can track lead status and monitor your sales progress.",
    },
    {
      question: "Where can I see my previous campaigns?",
      answer:
        "Visit the History page to view your previously generated campaigns.",
    },
    {
      question: "What is Lead Scoring?",
      answer:
        "Lead Scoring helps you evaluate potential customers based on their interest and engagement, helping you prioritize promising leads.",
    },
    {
      question: "How can I view marketing performance?",
      answer:
        "Open the Analytics or Reports section to view campaign performance, lead statistics and conversion information.",
    },
    {
      question: "Can I change my profile settings?",
      answer:
        "Yes. Open Settings from the sidebar to update your profile information and preferences.",
    },
  ];

  const filteredFAQs = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(search.toLowerCase()) ||
    faq.answer.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#0B0D19] text-white p-6 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-xl bg-purple-500/15">
              <HelpCircle size={28} className="text-purple-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Help & Support</h1>
              <p className="text-gray-400 mt-1">
                We're here to help you get the most out of MarketAI.
              </p>
            </div>
          </div>
        </div>

        {/* Welcome Banner */}
        <div className="rounded-2xl p-7 mb-8 bg-gradient-to-r from-purple-700/40 to-blue-700/30 border border-purple-500/20">
          <h2 className="text-2xl font-bold mb-2">
            How can we help you today?
          </h2>
          <p className="text-gray-300 mb-5">
            Find answers, explore guides and get support for your questions.
          </p>

          <div className="relative max-w-xl">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search for help..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#15182A] border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* Support Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">

          <div className="bg-[#15182A] border border-gray-800 rounded-2xl p-6">
            <BookOpen className="text-purple-400 mb-4" size={30} />
            <h3 className="text-lg font-semibold mb-2">Getting Started</h3>
            <p className="text-gray-400 text-sm">
              Learn how to use MarketAI features and tools.
            </p>
          </div>

          <div className="bg-[#15182A] border border-gray-800 rounded-2xl p-6">
            <MessageCircle className="text-blue-400 mb-4" size={30} />
            <h3 className="text-lg font-semibold mb-2">FAQs</h3>
            <p className="text-gray-400 text-sm">
              Find quick answers to common questions.
            </p>
          </div>

          <div className="bg-[#15182A] border border-gray-800 rounded-2xl p-6">
            <LifeBuoy className="text-pink-400 mb-4" size={30} />
            <h3 className="text-lg font-semibold mb-2">Contact Support</h3>
            <p className="text-gray-400 text-sm">
              Send us your questions or feedback.
            </p>
          </div>

        </div>

        {/* Getting Started */}
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
            <Zap className="text-yellow-400" />
            Getting Started with MarketAI
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

            {[
              {
                icon: Megaphone,
                title: "Campaign Generator",
                desc: "Create AI-powered marketing campaigns.",
                color: "text-purple-400",
              },
              {
                icon: Users,
                title: "Lead Management",
                desc: "Organize and manage customer leads.",
                color: "text-blue-400",
              },
              {
                icon: BarChart3,
                title: "Analytics",
                desc: "Track marketing and sales performance.",
                color: "text-green-400",
              },
              {
                icon: Settings,
                title: "Settings",
                desc: "Manage your profile and preferences.",
                color: "text-orange-400",
              },
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="bg-[#15182A] border border-gray-800 rounded-xl p-5"
                >
                  <Icon className={`${item.color} mb-3`} size={26} />
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400">{item.desc}</p>
                </div>
              );
            })}

          </div>
        </section>

        {/* FAQs */}
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-5">
            Frequently Asked Questions
          </h2>

          <div className="space-y-3">
            {filteredFAQs.length > 0 ? (
              filteredFAQs.map((faq, index) => (
                <div
                  key={index}
                  className="bg-[#15182A] border border-gray-800 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() =>
                      setActiveFAQ(activeFAQ === index ? null : index)
                    }
                    className="w-full flex justify-between items-center text-left p-5 hover:bg-white/5 transition"
                  >
                    <span className="font-medium">{faq.question}</span>
                    {activeFAQ === index ? (
                      <ChevronUp size={20} className="text-purple-400" />
                    ) : (
                      <ChevronDown size={20} className="text-gray-400" />
                    )}
                  </button>

                  {activeFAQ === index && (
                    <div className="px-5 pb-5 text-sm text-gray-400 leading-6">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-400 bg-[#15182A] p-5 rounded-xl">
                No matching questions found.
              </p>
            )}
          </div>
        </section>

        {/* Contact Support */}
        <section className="bg-[#15182A] border border-gray-800 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <Mail className="text-purple-400" size={28} />
            <div>
              <h2 className="text-xl font-bold">Contact Support</h2>
              <p className="text-sm text-gray-400">
                Have a question? Send us a message.
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="text-center py-8">
              <CheckCircle
                size={45}
                className="text-green-400 mx-auto mb-3"
              />
              <h3 className="text-xl font-semibold mb-2">
                Message Submitted!
              </h3>
              <p className="text-gray-400">
                Your message has been submitted in this session.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Note: This demo form does not send an email to a support team.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-5 text-purple-400 hover:text-purple-300"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    required
                    className="w-full bg-[#0B0D19] border border-gray-700 rounded-lg p-3 outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    required
                    className="w-full bg-[#0B0D19] border border-gray-700 rounded-lg p-3 outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  placeholder="Enter subject"
                  required
                  className="w-full bg-[#0B0D19] border border-gray-700 rounded-lg p-3 outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Message
                </label>
                <textarea
                  rows="5"
                  placeholder="Describe your issue or question..."
                  required
                  className="w-full bg-[#0B0D19] border border-gray-700 rounded-lg p-3 outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-medium transition"
              >
                <Send size={18} />
                Submit Message
              </button>

            </form>
          )}
        </section>

        <p className="text-center text-gray-500 text-sm mt-8">
          MarketAI Help & Support
        </p>

      </div>
    </main>
  );
}
