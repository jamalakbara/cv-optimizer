"use client";

import { useState } from "react";
import Script from "next/script";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Crown, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

declare global {
  interface Window {
    snap: {
      pay: (token: string, options: {
        onSuccess: (result: unknown) => void;
        onPending: (result: unknown) => void;
        onError: (result: unknown) => void;
        onClose: () => void;
      }) => void;
    };
  }
}

const plans = {
  free: {
    name: "Free",
    price: "Rp0",
    period: "/month",
    features: [
      "3 resume audits",
      "Basic ATS score",
      "Gap analysis",
      "Email support",
    ],
    current: true,
  },
  pro: {
    name: "Pro",
    price: "Rp150,000",
    period: "/month",
    features: [
      "Unlimited audits",
      "Advanced AI rewrites",
      "PDF template export",
      "Job application tracker",
      "Priority support",
      "Custom templates",
    ],
    current: false,
  },
};

export default function SubscriptionPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: "pro",
          amount: 150000,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create payment");
      }

      const { token } = await response.json();

      // Open Midtrans Snap popup
      window.snap.pay(token, {
        onSuccess: (result) => {
          console.log("Payment success:", result);
          toast.success("Payment successful! Welcome to Pro!");
          // TODO: Update user subscription status
        },
        onPending: (result) => {
          console.log("Payment pending:", result);
          toast.info("Payment pending. Please complete your payment.");
        },
        onError: (result) => {
          console.error("Payment error:", result);
          toast.error("Payment failed. Please try again.");
        },
        onClose: () => {
          console.log("Payment popup closed");
        },
      });
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Failed to initiate payment");
    } finally {
      setIsLoading(false);
    }
  };

  const midtransClientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
  const snapUrl = process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

  return (
    <>
      <Script
        src={snapUrl}
        data-client-key={midtransClientKey}
        strategy="lazyOnload"
      />

      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Subscription</h1>
          <p className="text-muted-foreground mt-1">
            Choose the plan that&apos;s right for you
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Free Plan */}
          <Card className={plans.free.current ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plans.free.name}</CardTitle>
                {plans.free.current && (
                  <Badge variant="outline" className="border-primary text-primary">
                    Current Plan
                  </Badge>
                )}
              </div>
              <CardDescription>
                <span className="text-3xl font-bold text-foreground">{plans.free.price}</span>
                <span className="text-muted-foreground">{plans.free.period}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plans.free.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="w-full" disabled>
                Current Plan
              </Button>
            </CardContent>
          </Card>

          {/* Pro Plan */}
          <Card className="border-primary bg-primary/5 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500">
                <Crown className="w-3 h-3 mr-1" />
                Recommended
              </Badge>
            </div>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  {plans.pro.name}
                </CardTitle>
              </div>
              <CardDescription>
                <span className="text-3xl font-bold text-foreground">{plans.pro.price}</span>
                <span className="text-muted-foreground">{plans.pro.period}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plans.pro.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full" onClick={handleSubscribe} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade to Pro
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-muted/30">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <h4 className="font-medium">Secure Payment via Midtrans</h4>
              <p className="text-sm text-muted-foreground">
                We accept bank transfer, credit card, GoPay, OVO, DANA, and more.
              </p>
              <Separator className="my-4" />
              <p className="text-xs text-muted-foreground">
                Cancel anytime. No questions asked. Your data is always yours.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
