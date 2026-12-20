import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Check, Clock, Mail, MapPin, MessageSquare } from "lucide-react";
import { sendContactMessage } from "../services/contactApi";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

const TOPICS = ["Sizing & Fit", "Order Help", "Delivery", "Try-On Studio"];
const MAX_MESSAGE = 600;

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Sizing & Fit");
  const [message, setMessage] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: sendContactMessage,
    onSuccess: (data) => {
      setSentMessage(
        data.detail || "Thanks for reaching out — we've received your message."
      );
      setName("");
      setEmail("");
      setMessage("");
      setError("");
    },
    onError: (err) => {
      setError(err.message || "Could not send message. Please try again.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSentMessage("");
    setError("");
    mutation.mutate({
      name: name.trim(),
      email: email.trim(),
      topic,
      message: message.trim().slice(0, MAX_MESSAGE),
    });
  };

  return (
    <div className="max-w-360 mx-auto px-4 sm:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-ivory-elevated border border-obsidian/10 overflow-hidden">
        {/* Left: Calm Obsidian Info Panel */}
        <div className="lg:col-span-5 bg-obsidian text-ivory p-8 sm:p-11 lg:p-12 flex flex-col justify-between gap-10">
          <div className="space-y-4">
            <h1 className="font-editorial text-4xl sm:text-5xl font-normal leading-[1.06]">
              Contact us
            </h1>
            <p className="text-sm text-titanium leading-relaxed max-w-sm">
              Questions about sizing, stock, or an existing order? Send us a
              note and our team will reply as soon as possible.
            </p>
          </div>

          <ul className="space-y-5 text-sm border-t border-titanium/20 pt-7">
            <li className="flex items-start gap-3.5">
              <MapPin
                className="w-4.5 h-4.5 text-champagne shrink-0 mt-0.5"
                strokeWidth={1.6}
              />
              <div>
                <p className="text-ivory font-medium">Phnom Penh, Cambodia</p>
                <p className="text-xs text-titanium mt-0.5">
                  Local delivery across Phnom Penh and provinces
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3.5">
              <Mail
                className="w-4.5 h-4.5 text-champagne shrink-0 mt-0.5"
                strokeWidth={1.6}
              />
              <div>
                <p className="text-ivory font-medium">
                  concierge@xakuraiifashion.com
                </p>
                <p className="text-xs text-titanium mt-0.5">
                  Typical reply within one business day
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3.5">
              <Clock
                className="w-4.5 h-4.5 text-champagne shrink-0 mt-0.5"
                strokeWidth={1.6}
              />
              <div>
                <p className="text-ivory font-medium">Daily, 9:00 AM – 8:00 PM</p>
                <p className="text-xs text-titanium mt-0.5">
                  Indochina Time (UTC+7)
                </p>
              </div>
            </li>
          </ul>

          <div className="pt-6 border-t border-titanium/20 flex flex-wrap gap-x-5 gap-y-2 text-xs text-titanium">
            <Link to="/shop" className="hover:text-champagne transition-colors">
              Browse shop
            </Link>
            <Link
              to="/account"
              className="hover:text-champagne transition-colors"
            >
              Track an order
            </Link>
            <Link to="/" className="hover:text-champagne transition-colors">
              Open try-on studio
            </Link>
          </div>
        </div>

        {/* Right: Clean Message Form */}
        <div className="lg:col-span-7 p-8 sm:p-11 lg:p-12 flex flex-col justify-center">
          <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
            <div className="space-y-1.5">
              <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-obsidian flex items-center gap-2.5">
                <MessageSquare
                  className="w-5 h-5 text-champagne-deep"
                  strokeWidth={1.6}
                />
                <span>Send a message</span>
              </h2>
              <p className="text-xs text-titanium-dark">
                Pick a topic below so we can answer faster.
              </p>
            </div>

            {/* Topic chips */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
              {TOPICS.map((item) => {
                const active = topic === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTopic(item)}
                    className={`px-3.5 py-1.5 text-xs border transition-[background-color,border-color,color] duration-150 cursor-pointer ${
                      active
                        ? "bg-obsidian text-ivory border-obsidian"
                        : "bg-ivory text-obsidian border-obsidian/15 hover:border-obsidian/45"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="contact-name"
                label="Your name"
                placeholder="Sokha Chan"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                id="contact-email"
                type="email"
                label="Email (optional)"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="contact-msg"
                  className="block text-[11px] uppercase tracking-[0.12em] text-titanium-dark font-medium"
                >
                  Message
                </label>
                <span className="text-[11px] text-titanium-dark tabular-nums">
                  {message.length}/{MAX_MESSAGE - 20}
                </span>
              </div>
              <textarea
                id="contact-msg"
                required
                rows={5}
                maxLength={MAX_MESSAGE - 20}
                placeholder="Tell us how we can help..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-ivory border border-obsidian/18 focus:border-obsidian px-3.5 py-2.5 text-sm text-obsidian placeholder:text-titanium transition-[border-color,background-color] duration-150 outline-none resize-y"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-3"
              >
                {error}
              </p>
            )}

            {sentMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 text-xs text-obsidian bg-champagne-muted/60 border border-champagne px-4 py-3.5"
              >
                <Check className="w-4 h-4 text-obsidian shrink-0 mt-0.5" />
                <span>{sentMessage}</span>
              </div>
            )}

            <Button type="submit" size="lg" disabled={mutation.isPending}>
              {mutation.isPending ? "Sending..." : "Send message"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
