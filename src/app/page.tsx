import ChatInterface from "@/components/chat-interface";

export const metadata = {
  title: "Book a Dental Appointment — SmileOS",
};

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-slate-50 dark:bg-zinc-950 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl -z-10" />

      <main className="w-full max-w-6xl px-6 py-12 flex flex-col lg:flex-row gap-16 items-center justify-center">
        {/* Hero copy */}
        <div className="flex flex-col gap-6 text-center lg:text-left flex-1 max-w-lg">
          <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full px-4 py-1.5 text-sm font-medium w-fit mx-auto lg:mx-0 border border-blue-100 dark:border-blue-800">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            AI-Powered Dental Assistant
          </div>

          <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight">
            Dental Care,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">
              Smarter & Faster
            </span>
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
            Describe your symptoms to our AI and get triaged instantly. Book
            the right appointment in seconds — no waiting on hold.
          </p>

          <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
            {[
              { emoji: "🤖", text: "AI triage in seconds" },
              { emoji: "📅", text: "Instant scheduling" },
              { emoji: "🔔", text: "Reminders sent automatically" },
            ].map(({ emoji, text }) => (
              <div
                key={text}
                className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
              >
                <span>{emoji}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chat widget */}
        <div className="w-full max-w-md flex-1 relative z-10">
          <ChatInterface />
        </div>
      </main>
    </div>
  );
}
