// src/components/ContactForm.tsx
import { useState } from "react";

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

export function ContactForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [botcheck, setBotcheck] = useState(""); // honeypot
    const [status, setStatus] = useState("idle");
    const [errorMsg, setErrorMsg] = useState("");

    async function onSubmit(e) {
        e.preventDefault();

        // Honeypot — bots fill hidden fields, humans don't
        if (botcheck) return;

        // Lightweight client-side validation
        if (!name.trim() || !email.trim() || !message.trim()) {
            setStatus("error");
            setErrorMsg("All fields are required.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setStatus("error");
            setErrorMsg("Please enter a valid email.");
            return;
        }

        setStatus("submitting");
        setErrorMsg("");

        try {
            const body = new URLSearchParams({
                access_key: ACCESS_KEY,
                name,
                email,
                message,
                subject: `New contact form message from ${name}`,
            });

            const res = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: body.toString(),
            });

            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            setStatus("success");
            setName("");
            setEmail("");
            setMessage("");
        } catch (err) {
            setStatus("error");
            setErrorMsg("Something went wrong. Please try again.");
        }
    }

    if (status === "success") {
        return (
            <div className="rounded-xl bg-green-50 p-6 text-green-900">
                <h3 className="text-lg font-bold">Message sent.</h3>
                <p className="text-sm">Thanks — I'll get back to you within a day.</p>
            </div>
        );
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium">Name</label>
                <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
            </div>

            <div>
                <label htmlFor="email" className="block text-sm font-medium">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
            </div>

            <div>
                <label htmlFor="message" className="block text-sm font-medium">Message</label>
                <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={5}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
            </div>

            {/* Honeypot — invisible to humans, irresistible to bots */}
            <input
                type="text"
                name="botcheck"
                value={botcheck}
                onChange={(e) => setBotcheck(e.target.value)}
                style={{ position: "absolute", left: "-9999px" }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
            />

            {status === "error" && (
                <p className="text-sm text-red-600">{errorMsg}</p>
            )}

            <button
                type="submit"
                disabled={status === "submitting"}
                className="rounded-lg bg-black px-5 py-2.5 text-white font-medium disabled:opacity-50"
            >
                {status === "submitting" ? "Sending..." : "Send message"}
            </button>
        </form>
    );
}