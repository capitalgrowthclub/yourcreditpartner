"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { RepType } from "@/lib/supabase/types";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import {
  CreditCard,
  MessageSquare,
  Mail,
  Copy,
  Check,
  ArrowRight,
  Lock,
  X,
} from "lucide-react";

export default function NewClientPage() {
  const router = useRouter();
  const supabase = createClient();

  // Rep type
  const [repType, setRepType] = useState<RepType>("high_ticket_sales");

  useEffect(() => {
    async function fetchRepType() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("rep_type")
        .eq("id", user.id)
        .single();
      if (data?.rep_type) setRepType(data.rep_type);
    }
    fetchRepType();
  }, [supabase]);

  const isLoanOfficer = repType === "loan_officer";

  // Client form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [creating, setCreating] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Created client state
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");

  // Payment state
  const [amount, setAmount] = useState("249.00");
  const [showCardForm, setShowCardForm] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [payingNow, setPayingNow] = useState(false);
  const [sendingText, setSendingText] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [copied, setCopied] = useState(false);

  const cardFormRef = useRef<HTMLDivElement>(null);

  function formatPhone(value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  }

  function formatCardNumber(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function formatExpiry(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!firstName.trim()) errs.firstName = "First name is required";
    if (!lastName.trim()) errs.lastName = "Last name is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = "Enter a valid email";
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (phone.replace(/\D/g, "").length < 10)
      errs.phone = "Enter a valid 10-digit phone number";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateCard() {
    const errs: Record<string, string> = {};
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 16)
      errs.cardNumber = "Enter a valid card number";
    if (!cardName.trim()) errs.cardName = "Cardholder name is required";
    const expiryDigits = cardExpiry.replace(/\D/g, "");
    if (expiryDigits.length !== 4) errs.cardExpiry = "Enter MM/YY";
    else {
      const month = parseInt(expiryDigits.slice(0, 2));
      if (month < 1 || month > 12) errs.cardExpiry = "Invalid month";
    }
    const cvcDigits = cardCvc.replace(/\D/g, "");
    if (cvcDigits.length < 3 || cvcDigits.length > 4)
      errs.cardCvc = "Enter CVC";
    setCardErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleCreateClient(e: { preventDefault: () => void }) {
    e.preventDefault();
    if (!validate()) return;

    setCreating(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast("You must be logged in", "error");
        return;
      }

      const { data, error } = await supabase
        .from("clients")
        .insert({
          sales_rep_id: user.id,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.replace(/\D/g, ""),
          status: "new_client",
          amount_charged: isLoanOfficer ? 0 : (parseFloat(amount) || 249.0),
        })
        .select()
        .single();

      if (error) throw error;

      setClientId(data.id);
      setClientName(`${data.first_name} ${data.last_name}`);
      toast("Client created successfully");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to create client",
        "error"
      );
    } finally {
      setCreating(false);
    }
  }

  function getAmountCents() {
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed < 99) return null;
    return Math.round(parsed * 100);
  }

  function handlePayNowClick() {
    if (!amountValid) {
      toast("Minimum amount is $99", "error");
      return;
    }
    setShowCardForm(true);
    setTimeout(() => {
      cardFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  }

  async function handleChargeCard() {
    if (!validateCard()) return;
    const cents = getAmountCents();
    if (!cents || !clientId) return;

    setPayingNow(true);
    try {
      const res = await fetch("/api/payments/charge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          amount: cents,
          card: {
            number: cardNumber.replace(/\D/g, ""),
            exp_month: parseInt(cardExpiry.slice(0, 2)),
            exp_year: parseInt("20" + cardExpiry.slice(3, 5)),
            cvc: cardCvc,
            name: cardName,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Payment failed");
      toast("Payment processed successfully");
      router.push(`/dashboard/clients/${clientId}`);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Payment failed",
        "error"
      );
    } finally {
      setPayingNow(false);
    }
  }

  async function handleSendLink(method: "sms" | "email") {
    const cents = getAmountCents();
    if (!cents || !clientId) {
      toast("Minimum amount is $99", "error");
      return;
    }

    const setter = method === "sms" ? setSendingText : setSendingEmail;
    setter(true);

    try {
      const linkRes = await fetch("/api/payments/create-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, amount: cents }),
      });
      const linkData = await linkRes.json();
      if (!linkRes.ok)
        throw new Error(linkData.message || "Failed to create link");

      const sendRes = await fetch(`/api/send-link/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          paymentUrl: linkData.url,
          phone: phone.replace(/\D/g, ""),
          email: email.trim().toLowerCase(),
          clientName,
        }),
      });
      const sendData = await sendRes.json();
      if (!sendRes.ok)
        throw new Error(sendData.message || "Failed to send link");

      toast(`Payment link sent via ${method === "sms" ? "text" : "email"}`);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to send link",
        "error"
      );
    } finally {
      setter(false);
    }
  }

  async function handleCopyLink() {
    const cents = getAmountCents();
    if (!cents || !clientId) {
      toast("Minimum amount is $99", "error");
      return;
    }

    try {
      const res = await fetch("/api/payments/create-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, amount: cents }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create link");

      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      toast("Payment link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to copy link",
        "error"
      );
    }
  }

  const amountValid = getAmountCents() !== null;

  return (
    <>
      <PageHeader
        title="New Client"
        subtitle={isLoanOfficer ? "Create a new client and book a consultation." : "Create a new client and collect payment."}
      />

      {/* Section 1: Client Information */}
      <Card padding="lg" className="mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Client Information
        </h2>
        <form onSubmit={handleCreateClient} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="John"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              error={errors.firstName}
              disabled={!!clientId}
            />
            <Input
              label="Last Name"
              placeholder="Doe"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              error={errors.lastName}
              disabled={!!clientId}
            />
          </div>
          <Input
            label="Email"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            disabled={!!clientId}
          />
          <Input
            label="Phone Number"
            type="tel"
            placeholder="(555) 123-4567"
            value={phone}
            onChange={(e) => setPhone(formatPhone(e.target.value))}
            error={errors.phone}
            disabled={!!clientId}
          />

          {!clientId && (
            <Button
              type="submit"
              loading={creating}
              className="w-full sm:w-auto"
            >
              Create Client
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}

          {clientId && (
            <div className="flex items-center gap-2 text-sm text-emerald">
              <Check className="h-4 w-4" />
              Client created — {clientName}
            </div>
          )}
        </form>
      </Card>

      {/* Section 2: Loan Officer — Book Consultation */}
      {isLoanOfficer && (
        <Card
          padding="lg"
          className={`transition-opacity duration-300 ${clientId ? "opacity-100" : "opacity-40 pointer-events-none"}`}
        >
          <h2 className="text-lg font-semibold text-foreground mb-2">
            Book Consultation
          </h2>
          <p className="text-sm text-muted mb-4">
            Schedule a consultation call with {clientName || "the client"}.
          </p>
          <div className="rounded-xl overflow-hidden border border-border">
            <iframe
              src={`https://api.leadconnectorhq.com/widget/booking/8Rde6zP1oi9pSi7f7Ivv?first_name=${encodeURIComponent(firstName)}&last_name=${encodeURIComponent(lastName)}&email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone.replace(/\D/g, ""))}`}
              style={{ width: "100%", height: "700px", border: "none" }}
              title="Book Consultation"
              loading="lazy"
            />
          </div>
          <div className="mt-4">
            <Button
              variant="secondary"
              onClick={() => {
                if (clientId) router.push(`/dashboard/clients/${clientId}`);
              }}
            >
              Skip & View Client
            </Button>
          </div>
        </Card>
      )}

      {/* Section 2: High Ticket Sales — Collect Payment */}
      {!isLoanOfficer && (
      <Card
        padding="lg"
        className={`transition-opacity duration-300 ${clientId ? "opacity-100" : "opacity-40 pointer-events-none"}`}
      >
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Collect Payment
        </h2>

        {/* Amount input */}
        <div className="mb-6">
          <label className="text-sm font-medium text-foreground mb-1.5 block">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted text-sm font-medium">
              $
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9.]/g, "");
                setAmount(val);
              }}
              className="h-14 w-full max-w-xs rounded-lg border border-border bg-card pl-8 pr-4 text-2xl font-semibold text-foreground placeholder:text-muted transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover"
              placeholder="249.00"
            />
          </div>
          {!amountValid && amount !== "" && (
            <p className="text-xs text-danger mt-1.5">
              Minimum amount is $99
            </p>
          )}
        </div>

        {/* Payment method cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handlePayNowClick}
            disabled={payingNow || !amountValid}
            className={`group flex items-center gap-4 rounded-xl border p-4 text-left transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
              showCardForm
                ? "border-accent bg-accent/5"
                : "border-border bg-card hover:bg-card-hover hover:border-accent/40"
            }`}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <CreditCard className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Pay Now</p>
              <p className="text-xs text-muted">Charge card directly</p>
            </div>
          </button>

          <button
            onClick={() => handleSendLink("sms")}
            disabled={sendingText || !amountValid}
            className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all duration-150 hover:bg-card-hover hover:border-accent/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald/10">
              <MessageSquare className="h-5 w-5 text-emerald" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {sendingText ? "Sending..." : "Text Payment Link"}
              </p>
              <p className="text-xs text-muted">Send link via SMS</p>
            </div>
          </button>

          <button
            onClick={() => handleSendLink("email")}
            disabled={sendingEmail || !amountValid}
            className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all duration-150 hover:bg-card-hover hover:border-accent/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <Mail className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {sendingEmail ? "Sending..." : "Email Payment Link"}
              </p>
              <p className="text-xs text-muted">Send link via email</p>
            </div>
          </button>

          <button
            onClick={handleCopyLink}
            disabled={!amountValid}
            className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all duration-150 hover:bg-card-hover hover:border-accent/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald/10">
              {copied ? (
                <Check className="h-5 w-5 text-emerald" />
              ) : (
                <Copy className="h-5 w-5 text-emerald" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {copied ? "Copied!" : "Copy Payment Link"}
              </p>
              <p className="text-xs text-muted">Copy link to clipboard</p>
            </div>
          </button>
        </div>

        {/* Inline card form — appears when Pay Now is clicked */}
        {showCardForm && (
          <div ref={cardFormRef} className="mt-6 rounded-xl border border-border bg-background p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted" />
                <h3 className="text-sm font-semibold text-foreground">
                  Card Details
                </h3>
              </div>
              <button
                onClick={() => setShowCardForm(false)}
                className="text-muted hover:text-foreground transition-colors cursor-pointer p-1 rounded-md hover:bg-card-hover"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Cardholder Name
                </label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="John Doe"
                  className="h-11 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover"
                />
                {cardErrors.cardName && (
                  <p className="text-xs text-danger mt-1">{cardErrors.cardName}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Card Number
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  className="h-11 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover font-mono tracking-wider"
                />
                {cardErrors.cardNumber && (
                  <p className="text-xs text-danger mt-1">{cardErrors.cardNumber}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    Expiry
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    placeholder="MM/YY"
                    maxLength={5}
                    className="h-11 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover font-mono"
                  />
                  {cardErrors.cardExpiry && (
                    <p className="text-xs text-danger mt-1">{cardErrors.cardExpiry}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    CVC
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="123"
                    maxLength={4}
                    className="h-11 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover font-mono"
                  />
                  {cardErrors.cardCvc && (
                    <p className="text-xs text-danger mt-1">{cardErrors.cardCvc}</p>
                  )}
                </div>
              </div>

              <Button
                onClick={handleChargeCard}
                loading={payingNow}
                className="w-full mt-2"
                size="lg"
              >
                <Lock className="h-4 w-4" />
                {payingNow
                  ? "Processing..."
                  : `Pay $${parseFloat(amount || "0").toFixed(2)}`}
              </Button>

              <p className="text-[11px] text-muted text-center">
                Payment is processed securely via Stripe
              </p>
            </div>
          </div>
        )}
      </Card>
      )}
    </>
  );
}
