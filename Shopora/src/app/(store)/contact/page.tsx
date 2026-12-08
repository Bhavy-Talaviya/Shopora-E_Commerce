import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/store/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Support
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Get in Touch
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Have a question about an order, delivery status, or product
            availability? Reach out to our team using the details below.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
              <Mail className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Email</p>
                <p className="text-sm text-slate-600">support@shopora.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
              <Phone className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Phone</p>
                <p className="text-sm text-slate-600">+91 1800-000-1234 (Mon–Sat)</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
              <MapPin className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Address</p>
                <p className="text-sm text-slate-600">
                  Shopora Fulfillment Center, Bengaluru, Karnataka 560001
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Send Us a Message
            </h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
