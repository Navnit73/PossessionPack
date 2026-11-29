"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowRight, IconCheck, IconInfo, IconLock, IconShield } from "@/components/icons";
import { Alert, Button, Card, CheckboxRow, Field, Input, Pill, Select } from "@/components/ui";
import {
  calculateRentIncrease,
  emptyRentIncreaseCase,
  type RentIncreaseCase,
} from "@/lib/legal/rent-increase";
import { formatDate, todayISO } from "@/lib/utils";
import { products } from "@/lib/products";

const steps = ["Tenancy & rent", "The increase", "Service & review"];
const STORAGE_KEY = "pp-rent-increase-draft-v1";

type Errors = Record<string, string>;

export function RentIncreaseWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [c, setC] = useState<RentIncreaseCase>(() => emptyRentIncreaseCase());
  const [errors, setErrors] = useState<Errors>({});
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { case?: RentIncreaseCase; email?: string; step?: number };
        if (parsed.case) setC({ ...emptyRentIncreaseCase(), ...parsed.case });
        if (parsed.email) setEmail(parsed.email);
        if (typeof parsed.step === "number") setStep(Math.min(2, Math.max(0, parsed.step)));
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ case: c, email, step }));
    } catch {
      // ignore
    }
  }, [c, email, step, hydrated]);

  const result = useMemo(() => calculateRentIncrease(c), [c]);
  const started = Boolean(c.tenancyStartDate && c.currentRent > 0);

  function update<K extends keyof RentIncreaseCase>(key: K, value: RentIncreaseCase[K]) {
    setC((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  }

  function validate(current: number): boolean {
    const e: Errors = {};
    if (current === 0) {
      if (c.landlordName.trim().length < 2) e.landlordName = "Enter your name.";
      if (c.landlordAddress.trim().length < 5) e.landlordAddress = "Enter your address.";
      if (c.propertyAddress.trim().length < 5) e.propertyAddress = "Enter the property address.";
      if (c.postcode.trim().length < 5) e.postcode = "Enter the postcode.";
      if (c.tenantNames.filter((name) => name.trim().length >= 2).length === 0) e.tenantNames = "Add at least one tenant.";
      if (!c.tenancyStartDate) e.tenancyStartDate = "Enter the tenancy start date.";
      if (!(c.currentRent > 0)) e.currentRent = "Enter the current rent.";
      if (!c.propertyInEngland) e.propertyInEngland = "This product is England only.";
    }
    if (current === 1) {
      if (!(c.proposedRent > 0)) e.proposedRent = "Enter the proposed rent.";
      if (c.proposedRent <= c.currentRent) e.proposedRent = "The proposed rent must be higher than the current rent.";
    }
    if (current === 2) {
      if (!c.serviceDate) e.serviceDate = "Enter the service date.";
      if (!email.includes("@") || !email.includes(".")) e.email = "Enter a valid email address.";
      if (!consent) e.consent = "You must agree to the terms and immediate download.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (!validate(step)) return;
    setStep((s) => Math.min(2, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setStep((s) => Math.max(0, s - 1));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    if (!validate(2)) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          product: "rentIncrease",
          caseData: c,
          marketingOptIn: marketing,
          consent: true,
        }),
      });
      const data = (await res.json()) as { orderId?: string; accessToken?: string; error?: string; fieldErrors?: Errors };
      if (!res.ok || !data.orderId || !data.accessToken) {
        setSubmitError(data.error || "Could not create the order. Check the form and try again.");
        if (data.fieldErrors) setErrors(data.fieldErrors);
        return;
      }
      sessionStorage.removeItem(STORAGE_KEY);
      router.push(`/checkout/${data.orderId}?t=${data.accessToken}`);
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <Card className="p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Form 4A pack</p>
            <h2 className="display mt-1 text-3xl text-ink">Build your rent increase pack</h2>
          </div>
          <Pill tone="dark">£29</Pill>
        </div>

        <div className="mt-5 flex items-center gap-1.5">
          {steps.map((label, index) => (
            <div key={label} className="flex flex-1 items-center gap-1.5">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  index <= step ? "bg-forest text-white" : "bg-paper-deep text-muted"
                }`}
              >
                {index < step ? <IconCheck className="h-3.5 w-3.5" /> : index + 1}
              </div>
              <span className={`hidden text-[11px] font-bold sm:block ${index === step ? "text-forest" : "text-muted"}`}>{label}</span>
              {index < steps.length - 1 ? <div className={`h-0.5 flex-1 ${index < step ? "bg-forest" : "bg-line"}`} /> : null}
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {step === 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name (landlord or agent)" error={errors.landlordName} htmlFor="ri-landlord">
                  <Input id="ri-landlord" value={c.landlordName} onChange={(e) => update("landlordName", e.target.value)} placeholder="e.g. Alex Morgan" />
                </Field>
                <Field label="Your correspondence address" error={errors.landlordAddress} htmlFor="ri-address">
                  <Input id="ri-address" value={c.landlordAddress} onChange={(e) => update("landlordAddress", e.target.value)} placeholder="e.g. 12 High Street, Leeds LS1 1AA" />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Phone (optional)" hint="Form 4A question 2.3." htmlFor="ri-phone">
                  <Input id="ri-phone" type="tel" value={c.landlordPhone} onChange={(e) => update("landlordPhone", e.target.value)} autoComplete="tel" />
                </Field>
                <Field label="Email on the notice (optional)" hint="The tenant and tribunal may serve documents here." htmlFor="ri-contact-email">
                  <Input id="ri-contact-email" type="email" value={c.landlordEmail} onChange={(e) => update("landlordEmail", e.target.value)} autoComplete="email" />
                </Field>
                <Field label="You are signing as" htmlFor="ri-capacity">
                  <Select id="ri-capacity" value={c.signatoryCapacity} onChange={(e) => update("signatoryCapacity", e.target.value as RentIncreaseCase["signatoryCapacity"])}>
                    <option value="landlord">Landlord</option>
                    <option value="agent">Landlord&apos;s agent</option>
                  </Select>
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-[1.6fr_0.8fr]">
                <Field label="Property address" error={errors.propertyAddress} htmlFor="ri-property">
                  <Input id="ri-property" value={c.propertyAddress} onChange={(e) => update("propertyAddress", e.target.value)} placeholder="e.g. 4 Park Road, London" />
                </Field>
                <Field label="Postcode" error={errors.postcode} htmlFor="ri-postcode">
                  <Input id="ri-postcode" value={c.postcode} onChange={(e) => update("postcode", e.target.value.toUpperCase())} placeholder="SW1A 1AA" />
                </Field>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <p className="label mb-0">Tenant(s)</p>
                  <button type="button" className="text-xs font-extrabold text-forest underline underline-offset-4" onClick={() => update("tenantNames", [...c.tenantNames, ""])}>
                    + Add tenant
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {c.tenantNames.map((name, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={name}
                        onChange={(e) => {
                          const next = [...c.tenantNames];
                          next[index] = e.target.value;
                          update("tenantNames", next);
                        }}
                        placeholder={index === 0 ? "e.g. Sam Taylor" : "e.g. Jordan Taylor"}
                        aria-label={`Tenant ${index + 1} name`}
                      />
                      {c.tenantNames.length > 1 ? (
                        <Button type="button" variant="outline" size="sm" onClick={() => update("tenantNames", c.tenantNames.filter((_, i) => i !== index))}>
                          Remove
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>
                {errors.tenantNames ? <p className="mt-1.5 text-xs font-semibold text-danger">{errors.tenantNames}</p> : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Tenancy start date" error={errors.tenancyStartDate} htmlFor="ri-start">
                  <Input id="ri-start" type="date" value={c.tenancyStartDate} max={todayISO()} onChange={(e) => update("tenancyStartDate", e.target.value)} />
                </Field>
                <Field label="Current rent (£)" error={errors.currentRent} htmlFor="ri-current">
                  <Input id="ri-current" type="number" min={0} step="0.01" value={c.currentRent || ""} onChange={(e) => update("currentRent", Number(e.target.value))} />
                </Field>
                <Field label="Frequency" htmlFor="ri-frequency">
                  <Select id="ri-frequency" value={c.rentFrequency} onChange={(e) => update("rentFrequency", e.target.value as RentIncreaseCase["rentFrequency"])}>
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="fortnightly">Fortnightly</option>
                  </Select>
                </Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <CheckboxRow label="The property is in England" checked={c.propertyInEngland} onChange={(e) => update("propertyInEngland", e.target.checked)} />
              </div>
              {errors.propertyInEngland ? <p className="text-xs font-semibold text-danger">{errors.propertyInEngland}</p> : null}
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Proposed new rent (£)" error={errors.proposedRent} htmlFor="ri-proposed">
                  <Input id="ri-proposed" type="number" min={0} step="0.01" value={c.proposedRent || ""} onChange={(e) => update("proposedRent", Number(e.target.value))} />
                </Field>
                <Field label="Date the last increase took effect (optional)" hint="Form 4A Q4.3. Leave blank if the rent has never been increased." htmlFor="ri-last">
                  <Input id="ri-last" type="date" value={c.lastIncreaseDate} max={todayISO()} onChange={(e) => update("lastIncreaseDate", e.target.value)} />
                </Field>
                <Field
                  label="First increase after 11 February 2003 (optional)"
                  hint="Form 4A Q4.4. Decides whether 52 or 53 weeks apply. Leave blank if there has been none."
                  htmlFor="ri-first2003"
                >
                  <Input id="ri-first2003" type="date" value={c.firstIncreaseAfter2003Date} max={todayISO()} onChange={(e) => update("firstIncreaseAfter2003Date", e.target.value)} />
                </Field>
              </div>
              <CheckboxRow
                label="Bills or fixed service charges are included in the rent"
                hint="Council tax, water, fuel, communications or fixed service charges (Form 4A Q4.7). Leave unticked if the tenant pays these separately."
                checked={c.billsIncludedInRent}
                onChange={(e) => update("billsIncludedInRent", e.target.checked)}
              />
              <div className="rounded-2xl bg-paper-deep p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Live date check</p>
                <div className="mt-2 grid gap-2 text-sm text-ink/85 sm:grid-cols-2">
                  <p><strong>2 months&apos; notice:</strong> {formatDate(result.earliestByNotice)}</p>
                  <p><strong>52 weeks from tenancy start:</strong> {formatDate(result.earliestByTenancy)}</p>
                  <p><strong>{result.fiftyThreeWeekRule ? "53" : "52"} weeks from last increase:</strong> {result.earliestByLastIncrease ? formatDate(result.earliestByLastIncrease) : "No previous increase"}</p>
                  <p><strong>Next rent day (start date):</strong> {formatDate(result.earliestStartDate)}</p>
                </div>
                <p className="mt-3 text-sm font-bold text-forest">
                  The new rent cannot start before {formatDate(result.earliestStartDate)}.
                </p>
              </div>
              {result.warnings.map((issue) => (
                <Alert key={issue.id} tone="warn" title={issue.title}>
                  {issue.detail}
                </Alert>
              ))}
              {result.blockers.map((issue) => (
                <Alert key={issue.id} tone="danger" title={issue.title}>
                  {issue.detail}
                </Alert>
              ))}
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Service date" error={errors.serviceDate} htmlFor="ri-service">
                  <Input id="ri-service" type="date" value={c.serviceDate} onChange={(e) => update("serviceDate", e.target.value)} />
                </Field>
                <Field label="Service method" htmlFor="ri-method">
                  <Select id="ri-method" value={c.serviceMethod} onChange={(e) => update("serviceMethod", e.target.value as RentIncreaseCase["serviceMethod"])}>
                    <option value="hand">Hand delivery</option>
                    <option value="post">Registered post</option>
                    <option value="email">Email</option>
                  </Select>
                </Field>
              </div>
              {c.serviceMethod === "email" ? (
                <CheckboxRow
                  label="The written tenancy agreement lists email as an agreed method of service"
                  checked={c.emailServiceAgreed}
                  onChange={(e) => update("emailServiceAgreed", e.target.checked)}
                />
              ) : null}
              <div className="rounded-2xl bg-paper-deep p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Review</p>
                <div className="mt-2 grid gap-2 text-sm text-ink/85 sm:grid-cols-2">
                  <p><strong>Property:</strong> {c.propertyAddress}, {c.postcode}</p>
                  <p><strong>Tenant(s):</strong> {c.tenantNames.filter(Boolean).join(", ")}</p>
                  <p><strong>Current rent:</strong> £{c.currentRent} {c.rentFrequency}</p>
                  <p><strong>Proposed rent:</strong> £{c.proposedRent} {c.rentFrequency}</p>
                  <p><strong>Earliest start:</strong> {formatDate(result.earliestStartDate)}</p>
                  <p><strong>Readiness:</strong> {result.readinessScore}/100</p>
                </div>
              </div>
              {result.blockers.length > 0 ? (
                <Alert tone="danger" title={`${result.blockers.length} blocker${result.blockers.length === 1 ? "" : "s"} to fix`}>
                  {result.blockers.map((issue) => issue.title).join(" · ")}. You can still buy the pack, but fix these
                  before serving.
                </Alert>
              ) : null}
              <Field label="Email for the receipt and download link" error={errors.email} htmlFor="ri-email">
                <Input id="ri-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </Field>
              <CheckboxRow
                label="I agree to the terms and to immediate download"
                hint="This waives the 14-day cancellation right once the download starts. See the refund policy."
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              {errors.consent ? <p className="text-xs font-semibold text-danger">{errors.consent}</p> : null}
              <CheckboxRow
                label="Email me occasional landlord updates"
                hint="Optional. No spam. Unsubscribe any time."
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
              />
              {submitError ? <Alert tone="danger" title="Could not create the order">{submitError}</Alert> : null}
            </>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          <Button variant="outline" onClick={back} disabled={step === 0 || submitting}>
            Back
          </Button>
          {step < 2 ? (
            <Button onClick={next}>
              Continue
              <IconArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={submit} variant="accent" disabled={submitting}>
              {submitting ? "Creating order…" : "Continue to secure payment"}
              <IconLock className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="mt-3 text-center text-[11px] text-muted">
          Your draft stays in this browser until you pay. No card details are collected here.
        </p>
      </Card>

      <aside className="space-y-4 lg:sticky lg:top-28">
        <Card className="overflow-hidden p-0">
          <div className="bg-forest p-5 text-white">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-lime">Live check</p>
            {started ? (
              <div className="mt-2 flex items-end justify-between">
                <p className="display text-3xl">{result.readinessScore}/100</p>
                <Pill tone={result.blockers.length ? "red" : result.warnings.length ? "amber" : "green"}>
                  {result.blockers.length ? "Fix blockers" : result.warnings.length ? "Check warnings" : "Ready"}
                </Pill>
              </div>
            ) : (
              <p className="display mt-2 text-2xl">Start with the tenancy</p>
            )}
          </div>
          <div className="space-y-3 p-5">
            {started ? (
              <>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Earliest start</span>
                  <span className="font-bold text-ink">{formatDate(result.earliestStartDate)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Increase</span>
                  <span className="font-bold text-ink">£{result.increaseAmount.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Blockers</span>
                  <span className="font-bold text-danger">{result.blockers.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Warnings</span>
                  <span className="font-bold text-[#8a5b00]">{result.warnings.length}</span>
                </div>
                <div className="rule" />
              </>
            ) : (
              <p className="text-sm leading-relaxed text-muted">
                Add the tenancy dates and current rent. The earliest lawful start date and readiness score appear here.
              </p>
            )}
            <p className="text-[11px] leading-relaxed text-muted">The live check updates as you type. Not legal advice.</p>
          </div>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-muted">What's included</p>
          <ul className="mt-3 space-y-2">
            {products.rentIncrease.includes.slice(0, 6).map((item) => (
              <li key={item} className="flex gap-2 text-sm text-ink/85">
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">One-off</p>
              <p className="display text-3xl text-forest">£29</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted">
              <IconShield className="h-4 w-4 text-forest" /> Secure
            </span>
          </div>
        </Card>
        <div className="rounded-2xl bg-surface p-5 text-sm leading-relaxed text-muted">
          <IconInfo className="mb-2 h-5 w-5 text-forest" />
          <strong className="text-ink">Not sure?</strong> Read the{" "}
          <Link href="/rent-increase-notice" className="font-bold text-forest underline">
            rent increase guide
          </Link>{" "}
          or the{" "}
          <Link href="/guides/rent-increase-rules-2026" className="font-bold text-forest underline">
            2026 rules
          </Link>
          .
        </div>
      </aside>
    </div>
  );
}
