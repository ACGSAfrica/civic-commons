import React, { useState } from "react";
import { api } from "@/api/client";
import { ArrowUpRight, Loader2 } from "@/components/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Keep in sync with TOPICS / ROLES in apps/api/src/contact.controller.ts.
const TOPICS = ["Taking courses", "Creating a course", "Partnering with us", "Something else"];
const ROLES = ["Learner", "Educator or course creator", "Organisation or NGO", "Other"];

const FIELD =
  "w-full rounded-none border border-transparent bg-surface px-6 py-4 text-base text-ink outline-none transition-colors duration-150 placeholder:text-steel-muted hover:border-line-soft focus:border-ink focus:bg-white";
const LABEL = "mb-3 block text-lg text-ink";

// Open palm tilted mid-wave, with two motion strokes.
function WaveIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <g transform="rotate(-14 13 13) translate(1 1) scale(.86)">
        <path d="M18.5 11.5V8.75a1.75 1.75 0 0 1 3.5 0v6.05A7.2 7.2 0 0 1 14.8 22h-2.74M8 14l-2.39-2.78a2 2 0 0 0-1.56-.72h-.13A1.92 1.92 0 0 0 2.32 13.48l3.46 5.19A7.2 7.2 0 0 0 12 22" />
        <path d="M18.5 8.5V5.75a1.75 1.75 0 0 0-3.5 0v4.75" />
        <path d="M15 10.5V3.75a1.75 1.75 0 0 0-3.5 0V10" />
        <path d="M11.5 10V5.75a1.75 1.75 0 0 0-3.5 0V14" />
      </g>
      <path d="M20.5 2.5c1 .8 1.7 1.9 2 3.2M3.5 21.5c-1-.8-1.7-1.9-2-3.2" strokeWidth="1.5" />
    </svg>
  );
}

function TopicSelect({ id, name, placeholder, options }) {
  return (
    <Select name={name} required>
      <SelectTrigger
        id={id}
        className={`${FIELD} h-auto cursor-pointer focus-visible:border-ink focus-visible:ring-0 data-[state=open]:border-ink data-[state=open]:bg-white data-[placeholder]:text-steel-muted [&>svg]:size-5 [&>svg]:opacity-100`}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="rounded-none">
        {options.map((o) => (
          <SelectItem key={o} value={o} className="py-3 text-base">
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function ContactSection() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    try {
      await api.sendContact(Object.fromEntries(new FormData(e.currentTarget)));
      setStatus("sent");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-heading" className="px-5 md:px-8">
      <div className="mx-auto max-w-5xl">
        <h2 id="contact-heading" className="section-heading text-ink">
          Love to hear from you,
          <br />
          Get in touch{" "}
          <WaveIcon className="contact-wave inline-block size-[0.9em] align-[-0.1em] text-forest" />
        </h2>

        {status === "sent" ? (
          <div role="status" className="animate-rise mt-12 bg-surface px-6 py-10 md:mt-16 md:px-10">
            <p className="text-2xl font-medium text-ink">Thanks, your message is on its way.</p>
            <p className="mt-2 text-base text-steel">We usually reply within a few working days.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-12 grid gap-x-10 gap-y-8 md:mt-16 md:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className={LABEL}>
                Your name
              </label>
              <input
                id="contact-name"
                name="name"
                required
                maxLength={120}
                autoComplete="name"
                placeholder="Ama Mensah"
                className={FIELD}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className={LABEL}>
                Your email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className={FIELD}
              />
            </div>
            <div>
              <label htmlFor="contact-topic" className={LABEL}>
                What you are interested in
              </label>
              <TopicSelect id="contact-topic" name="topic" placeholder="Choose a topic" options={TOPICS} />
            </div>
            <div>
              <label htmlFor="contact-role" className={LABEL}>
                You are a
              </label>
              <TopicSelect id="contact-role" name="role" placeholder="Select one" options={ROLES} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="contact-message" className={LABEL}>
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                maxLength={5000}
                rows={6}
                placeholder="Tell us how we can help"
                className={`${FIELD} resize-y`}
              />
            </div>

            {/* Honeypot: hidden from people, bots fill it in. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              className="hidden"
            />

            <div className="mt-4 md:col-span-2">
              {status === "error" && (
                <p role="alert" className="mb-4 text-base text-red-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="group flex w-full items-center justify-center gap-2 bg-pine px-6 py-4 text-lg font-medium text-white transition-[background-color,transform] duration-150 hover:bg-pine-hover active:scale-[0.98] disabled:opacity-70 md:w-[calc(50%-1.25rem)]"
              >
                {status === "sending" ? "Sending" : "Just send"}
                {status === "sending" ? (
                  <Loader2 aria-hidden className="size-5 animate-spin" />
                ) : (
                  <ArrowUpRight aria-hidden className="contact-arrow size-5" />
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
