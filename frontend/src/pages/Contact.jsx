import { ContactForm } from "../components/ContactForm";

export default function ContactPage() {
    return (
        <main className="max-w-xl mx-auto py-16 px-4">
            <h1 className="text-3xl font-bold mb-6">Contact me</h1>
            <ContactForm />
        </main>
    );
}