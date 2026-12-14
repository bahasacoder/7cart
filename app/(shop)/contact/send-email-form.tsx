"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function SendEmailForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");

    // Replace with your API route or Server Action call
    setTimeout(() => {
      setStatus("sent");
      e.currentTarget.reset();
    }, 600);
  }

  return (
    <section className="w-full py-12 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="relative flex flex-col md:flex-row items-center">
          {/* Background Office Image (replace src with your local /images/... path) */}
        <div className="relative hidden h-[38rem] w-full overflow-hidden rounded-2xl shadow-sm md:block md:w-3/5 lg:w-2/3">
          <Image
            src="/images/office-workspace.jpg"
            alt="Modern office workspace overlooking city skyline"
            fill
            priority
            sizes="(max-width: 1024px) 60vw, 66vw"
            className="object-cover brightness-90"
          />
        </div>

          {/* Floating Form Card */}
          <Card className="w-full md:w-[28rem] lg:w-[32rem] md:-ml-32 lg:-ml-44 z-10 shadow-xl border-stone-200 bg-white">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl font-bold text-slate-900">
                Send us a message
              </CardTitle>
              <CardDescription className="text-base text-slate-600">
                Get in touch with us for any inquiries or support. We&apos;re
                here to assist you and ensure your experience is exceptional.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Your Name</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Your Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="Enter subject"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Type your message here..."
                    className="min-h-24 resize-none"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 text-base bg-lime-900 hover:bg-lime-800 text-white"
                  disabled={status === "submitting"}
                >
                  {status === "submitting" ? "Sending..." : "Send Message"}
                </Button>

                {status === "sent" && (
                  <p className="text-sm font-medium text-emerald-700 text-center">
                    Thank you! Your message has been sent.
                  </p>
                )}
              </form>
            </CardContent>

            <CardFooter>
              <p className="text-sm text-slate-500 leading-relaxed">
                I understand that my data will be held securely in accordance
                with the{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-slate-900 underline hover:text-lime-900"
                >
                  privacy policy
                </Link>
                .
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}
