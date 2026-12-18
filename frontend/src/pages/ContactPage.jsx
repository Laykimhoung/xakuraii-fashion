import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendContactMessage } from "../services/contactApi";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function ContactPage() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: sendContactMessage,
    onSuccess: (data) => {
      setSentMessage(data.detail || "Message sent.");
      setName("");
      setMessage("");
      setError("");
    },
    onError: (err) => {
      setError(err.message || "Could not send message.");
    },
  });

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-titanium-dark">
          Client Concierge
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-obsidian mt-1">
          Atelier Inquiries
        </h1>
        <p className="text-sm text-titanium-dark mt-2">
          Questions regarding garment sizing, availability, or private 3D
          styling appointments are handled directly by our client team.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSentMessage("");
          mutation.mutate({ name, message });
        }}
        className="border border-obsidian/15 bg-ivory-elevated p-6 sm:p-8 space-y-5"
      >
        <Input
          id="contact-name"
          label="Your Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div>
          <label
            htmlFor="contact-msg"
            className="block text-[11px] uppercase tracking-[0.12em] text-titanium-dark mb-1.5 font-medium"
          >
            Message
          </label>
          <textarea
            id="contact-msg"
            required
            rows={5}
            maxLength={600}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full bg-ivory-elevated border border-obsidian/20 focus:border-obsidian px-3.5 py-2.5 text-sm text-obsidian outline-none"
          />
        </div>

        {error && <p className="text-xs text-red-700">{error}</p>}
        {sentMessage && (
          <p className="text-xs text-obsidian bg-ice/40 border border-ice p-3">
            {sentMessage}
          </p>
        )}

        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending ? "Sending..." : "Send Message"}
        </Button>
      </form>
    </div>
  );
}
