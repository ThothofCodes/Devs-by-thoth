import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Calendar, Clock, CreditCard } from "lucide-react";

export const metadata = {
  title: "Hire the Sage — Devs by Thoth",
  description:
    "Book a 1-on-1 consultation with Thoth Of Codes — AI-powered full-stack systems and architecture advice.",
};

const CONSULTATION_PRICE = 5000;
const CONSULTATION_DURATION = 60;

const TOPICS = [
  "Full-stack architecture review",
  "AI integration strategy",
  "Payment systems (M-Pesa / Paystack)",
  "DevOps and deployment",
  "Code review and technical debt audit",
  "Startup technical co-founder advice",
];

export default function HirePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
        Hire the Sage
      </p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus md:text-4xl">
        Book a Consultation
      </h1>
      <p className="mt-4 max-w-2xl text-papyrus-dim">
        A 1-on-1 session with Thoth Of Codes for architecture advice,
        AI strategy, or a technical deep-dive. Email to book a slot,
        and we&apos;ll get you confirmed within 24 hours.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Pricing card */}
        <Card className="border-gold-bright/30">
          <CardHeader>
            <CardTitle className="text-lg text-papyrus">Consultation Session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-black text-gold-bright">
                KES {CONSULTATION_PRICE.toLocaleString()}
              </span>
              <span className="text-sm text-papyrus-dim">/ session</span>
            </div>
            <p className="text-xs text-papyrus-dim italic">
              Payment arranged via email after booking confirmation.
            </p>

            <div className="space-y-2 text-sm text-papyrus-dim">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-teal" />
                {CONSULTATION_DURATION} minutes
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal" />
                Pick a date that works for you
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-teal" />
                Pay via M-Pesa or Paystack after booking
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Topics card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-papyrus">What we can cover</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {TOPICS.map((topic) => (
                <li key={topic} className="flex items-start gap-2 text-sm text-papyrus-dim">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
                  {topic}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Booking widget placeholder */}
      <div className="mt-10">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-papyrus">Book Your Slot</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-papyrus-dim/20 bg-obsidian-raised p-8 text-center">
              <Calendar className="mx-auto h-10 w-10 text-teal" />
              <p className="mt-4 text-papyrus-dim">
                Email us with your preferred date and time, and we&apos;ll
                confirm your slot within 24 hours. Payment details will
                be included in the confirmation.
              </p>
              <Button asChild className="mt-6">
                <a href="mailto:codeofthoth@outlook.com?subject=Consultation%20Booking">
                  Book via Email
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
