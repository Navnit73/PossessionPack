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
import { formatDate, isValidEmail, todayISO } from "@/lib/utils";
import { products } from "@/lib/products";

const steps = ["Tenancy & rent", "The increase", "Service & review"];
const STORAGE_KEY = "pp-rent-increase-draft-v1";

type Errors = Record<string, string>;

const STEP0_FIELDS = new Set([
  "landlordName",
  "landlordAddress",
  "landlordPhone",
  "landlordEmail",
  "signatoryCapacity",
  "propertyAddress",
  "postcode",
  "tenantNames",
  "tenancyStartDate",
  "currentRent",
  "rentFrequency",
  "propertyInEngland",
]);

const STEP1_FIELDS = new Set(["proposedRent", "lastIncreaseDate", "firstIncreaseAfter2003Date", "billsIncludedInRent"]);

function stepForErrorKey(key: string): number {
  if (STEP0_FIELDS.has(key) || key.startsWith("tenantNames.")) return 0;
  if (STEP1_FIELDS.has(key)) return 1;
  return 2;
}

const ELEMENT_ID_MAP: Record<string, string> = {
  landlordName: "ri-landlord",
  landlordAddress: "ri-address",
  landlordPhone: "ri-phone",
  landlordEmail: "ri-contact-email",
  signatoryCapacity: "ri-capacity",
  propertyAddress: "ri-property",
  postcode: "ri-postcode",
  tenantNames: "ri-tenant-0",
  tenancyStartDate: "ri-start",
  currentRent: "ri-current",
  rentFrequency: "ri-frequency",
  propertyInEngland: "ri-england",
  proposedRent: "ri-proposed",
  lastIncreaseDate: "ri-last",
  firstIncreaseAfter2003Date: "ri-first2003",
  serviceDate: "ri-service",
  serviceMethod: "ri-method",
  email: "ri-email",
  consent: "ri-consent",
};

function elementIdForErrorKey(key: string): string {
  if (key.startsWith("tenantNames.")) return "ri-tenant-0";
  return ELEMENT_ID_MAP[key] ?? key;
}

function computeStepErrors(
  current: number,
  c: RentIncreaseCase,
  email: string,
  consent: boolean,
): Errors {
  const e: Errors = {};
  if (current === 0) {
    if (c.landlordName.trim().length < 2) e.landlordName = "Enter your name.";
    if (c.landlordAddress.trim().length < 5) e.landlordAddress = "Enter your correspondence address.";
    if (c.landlordEmail.trim() && !isValidEmail(c.landlordEmail)) {
      e.landlordEmail = "Enter a valid email address, or leave blank.";
    }
    if (c.propertyAddress.trim().length < 5) e.propertyAddress = "Enter the property address.";
    const pc = c.postcode.trim();
    if (pc.length < 5 || pc.length > 12) e.postcode = "Enter a valid UK postcode (5–12 characters).";
    const validTenants = c.tenantNames.filter((name) => name.trim().length >= 2);
    const shortTenant = c.tenantNames.some((name) => name.trim().length === 1);
    if (validTenants.length === 0) {
      e.tenantNames = "Add at least one tenant (full name, 2+ characters).";
    } else if (shortTenant) {
      e.tenantNames = "Each tenant name must be at least 2 characters (or remove the blank row).";
    }
    if (!c.tenancyStartDate) e.tenancyStartDate = "Enter the tenancy start date.";
    if (!(c.currentRent > 0) || c.currentRent > 1_000_000) e.currentRent = "Enter the current rent.";
    if (!c.propertyInEngland) e.propertyInEngland = "This product is England only.";
  }
  if (current === 1) {
    if (!(c.proposedRent > 0) || c.proposedRent > 1_000_000) {
      e.proposedRent = "Enter the proposed rent.";
    } else if (c.proposedRent <= c.currentRent) {
      e.proposedRent = "The proposed rent must be higher than the current rent.";
    }
  }
  if (current === 2) {
    if (!c.serviceDate) e.serviceDate = "Enter the service date.";
    if (!isValidEmail(email)) e.email = "Enter a valid email address.";
    if (!consent) e.consent = "You must agree to the terms and immediate download.";
  }
  return e;
}

function normaliseServerErrors(raw: Errors): Errors {
  const mapped: Errors = {};
  for (const [rawKey, message] of Object.entries(raw)) {
    const key = rawKey.replace(/^caseData\./, "");
    if (key.startsWith("tenantNames.")) {
      mapped.tenantNames = message;
      continue;
    }
    mapped[key] = message;
  }
  return mapped;
}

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
  const [returnToPayment, setReturnToPayment] = useState(false);
  const [highestStep, setHighestStep] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          case?: RentIncreaseCase;
          email?: string;
          step?: number;
          highestStep?: number;
        };
        if (parsed.case) setC({ ...emptyRentIncreaseCase(), ...parsed.case });
        if (parsed.email) setEmail(parsed.email);
        if (typeof parsed.step === "number") {
          const clamped = Math.min(2, Math.max(0, parsed.step));
          setStep(clamped);
          setHighestStep(typeof parsed.highestStep === "number" ? Math.max(clamped, Math.min(2, parsed.highestStep)) : clamped);
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ case: c, email, step, highestStep }));
    } catch {
      // ignore
    }
  }, [c, email, step, highestStep, hydrated]);

  const result = useMemo(() => calculateRentIncrease(c), [c]);
  const started = Boolean(c.tenancyStartDate && c.currentRent > 0);
  const liveStepErrors = useMemo(() => computeStepErrors(step, c, email, consent), [step, c, email, consent]);
  const currentStepValid = Object.keys(liveStepErrors).length === 0;
  const activeStepErrors = Object.entries(errors).filter(([key]) => stepForErrorKey(key) === step);

  function focusErrorField(key: string) {
    const id = elementIdForErrorKey(key);
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          if ("focus" in el && typeof (el as HTMLElement).focus === "function") {
            (el as HTMLElement).focus({ preventScroll: true });
          }
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 40);
    });
  }

  function clearErrorKeys(...keys: string[]) {
    setSubmitError(null);
    setErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const k of keys) {
        if (k in next) {
          delete next[k];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }

  function update<K extends keyof RentIncreaseCase>(key: K, value: RentIncreaseCase[K]) {
    setC((prev) => ({ ...prev, [key]: value }));
    clearErrorKeys(key as string);
  }

  function validateStep(current: number): boolean {
    const e = computeStepErrors(current, c, email, consent);
    setErrors(e);
    const firstKey = Object.keys(e)[0];
    if (firstKey) {
      focusErrorField(firstKey);
      return false;
    }
    return true;
  }

  function jumpToFirstError(allErrors: Errors, enterReturnMode: boolean) {
    setErrors(allErrors);
    if (enterReturnMode) setReturnToPayment(true);
    const orderedKeys = Object.keys(allErrors).sort((a, b) => stepForErrorKey(a) - stepForErrorKey(b));
    const firstKey = orderedKeys[0];
    if (!firstKey) return;
    const targetStep = stepForErrorKey(firstKey);
    setStep(targetStep);
    focusErrorField(firstKey);
  }

  function next() {
    if (!validateStep(step)) return;
    const nextStep = Math.min(2, step + 1);
    setStep(nextStep);
    setHighestStep((prev) => Math.max(prev, nextStep));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setStep((s) => Math.max(0, s - 1));
    setSubmitError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToStep(target: number) {
    setStep(target);
    setSubmitError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    const allErrors: Errors = {
      ...computeStepErrors(0, c, email, consent),
      ...computeStepErrors(1, c, email, consent),
      ...computeStepErrors(2, c, email, consent),
    };
    if (Object.keys(allErrors).length > 0) {
      setHighestStep(2);
      jumpToFirstError(allErrors, true);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const cleanedCase: RentIncreaseCase = {
      ...c,
      landlordName: c.landlordName.trim(),
      landlordAddress: c.landlordAddress.trim(),
      landlordPhone: c.landlordPhone.trim(),
      landlordEmail: c.landlordEmail.trim(),
      propertyAddress: c.propertyAddress.trim(),
      postcode: c.postcode.trim().toUpperCase(),
      tenantNames: c.tenantNames.map((n) => n.trim()).filter((n) => n.length > 0),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          product: "rentIncrease",
          caseData: cleanedCase,
          marketingOptIn: marketing,
          consent: true,
        }),
      });
      const data = (await res.json()) as { orderId?: string; accessToken?: string; error?: string; fieldErrors?: Errors };
      if (!res.ok || !data.orderId || !data.accessToken) {
        if (data.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
          const mapped = normaliseServerErrors(data.fieldErrors);
          setSubmitError(data.error || "Please fix the highlighted field below to continue to payment.");
          jumpToFirstError(mapped, true);
          return;
        }
        setSubmitError(data.error || "Could not create the order. Check the form and try again.");
        return;
      }
      setReturnToPayment(false);
      router.push(`/checkout/${data.orderId}?t=${data.accessToken}`);
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const showDirectPayButton =
    step < 2 && (returnToPayment || highestStep >= 2) && currentStepValid && activeStepErrors.length === 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_310px] lg:items-start">
      <Card className="wizard-compact min-w-0 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Form 4A pack</p>
            <h2 className="display mt-0.5 text-2xl text-ink sm:text-[28px]">Build your rent increase pack</h2>
          </div>
          <Pill tone="dark">£29</Pill>
        </div>

        <div className="mt-4 flex items-center gap-1.5 sm:gap-2">
          {steps.map((label, index) => {
            const isCompleted = index < step;
            const isCurrent = index === step;
            const canJump = index !== step && (index < step || index <= highestStep);
            const hasStepError = Object.keys(errors).some((k) => stepForErrorKey(k) === index);
            const badge = (
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  hasStepError
                    ? "bg-danger text-white"
                    : index <= step
                      ? "bg-forest text-white"
                      : index <= highestStep
                        ? "bg-forest/20 text-forest"
                        : "bg-paper-deep text-muted"
                }`}
              >
                {hasStepError ? "!" : isCompleted ? <IconCheck className="h-3.5 w-3.5" /> : index + 1}
              </span>
            );
            return (
              <div
                key={label}
                className={`flex items-center gap-1.5 sm:gap-2 ${index < steps.length - 1 ? "flex-1" : "shrink-0"}`}
              >
                {canJump ? (
                  <button
                    type="button"
                    onClick={() => goToStep(index)}
                    className="flex items-center gap-1.5 rounded-full text-left transition hover:opacity-85"
                  >
                    {badge}
                    <span
                      className={`hidden whitespace-nowrap text-xs font-bold sm:block ${
                        hasStepError ? "text-danger" : "text-muted"
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    {badge}
                    <span
                      className={`hidden whitespace-nowrap text-xs font-bold sm:block ${
                        hasStepError ? "text-danger" : isCurrent ? "text-forest" : "text-muted"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                )}
                {index < steps.length - 1 ? (
                  <div className={`h-0.5 flex-1 ${isCompleted ? "bg-forest" : "bg-line"}`} />
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs font-bold text-forest sm:hidden">
          Step {step + 1} of {steps.length} · {steps[step]}
        </p>

        {returnToPayment && step < 2 ? (
          activeStepErrors.length > 0 || !currentStepValid ? (
            <Alert tone="danger" title="Fix the highlighted field to continue to payment" className="mt-4">
              Update the field(s) marked below. Once fixed, the payment button will appear right below so you can
              continue straight to checkout.
            </Alert>
          ) : (
            <Alert tone="success" title="Field fixed — ready for payment" className="mt-4">
              Your details on this step look good. Click <strong>Continue to secure payment</strong> below to proceed.
            </Alert>
          )
        ) : null}

        <div className="mt-4 space-y-3.5 sm:mt-5">
          {step === 0 ? (
            <>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Your name (landlord or agent)" error={errors.landlordName} htmlFor="ri-landlord">
                  <Input
                    id="ri-landlord"
                    aria-invalid={Boolean(errors.landlordName)}
                    value={c.landlordName}
                    onChange={(e) => update("landlordName", e.target.value)}
                    placeholder="e.g. Alex Morgan"
                    autoComplete="name"
                  />
                </Field>
                <Field label="Your correspondence address" error={errors.landlordAddress} htmlFor="ri-address">
                  <Input
                    id="ri-address"
                    aria-invalid={Boolean(errors.landlordAddress)}
                    value={c.landlordAddress}
                    onChange={(e) => update("landlordAddress", e.target.value)}
                    placeholder="e.g. 12 High Street, Leeds LS1 1AA"
                    autoComplete="street-address"
                  />
                </Field>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-[0.9fr_1.35fr_0.75fr]">
                <Field label="Phone (optional)" hint="Form 4A question 2.3." error={errors.landlordPhone} htmlFor="ri-phone">
                  <Input
                    id="ri-phone"
                    type="tel"
                    aria-invalid={Boolean(errors.landlordPhone)}
                    value={c.landlordPhone}
                    onChange={(e) => update("landlordPhone", e.target.value)}
                    autoComplete="tel"
                  />
                </Field>
                <Field
                  label="Email on the notice (optional)"
                  hint="The tenant and tribunal may serve documents here."
                  error={errors.landlordEmail}
                  htmlFor="ri-contact-email"
                >
                  <Input
                    id="ri-contact-email"
                    type="email"
                    aria-invalid={Boolean(errors.landlordEmail)}
                    value={c.landlordEmail}
                    onChange={(e) => update("landlordEmail", e.target.value)}
                    autoComplete="email"
                  />
                </Field>
                <Field label="You are signing as" htmlFor="ri-capacity" className="sm:col-span-2 md:col-span-1">
                  <Select
                    id="ri-capacity"
                    value={c.signatoryCapacity}
                    onChange={(e) => update("signatoryCapacity", e.target.value as RentIncreaseCase["signatoryCapacity"])}
                  >
                    <option value="landlord">Landlord</option>
                    <option value="agent">Landlord&apos;s agent</option>
                  </Select>
                </Field>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-[1.65fr_0.75fr]">
                <Field label="Property address" error={errors.propertyAddress} htmlFor="ri-property">
                  <Input
                    id="ri-property"
                    aria-invalid={Boolean(errors.propertyAddress)}
                    value={c.propertyAddress}
                    onChange={(e) => update("propertyAddress", e.target.value)}
                    placeholder="e.g. 4 Park Road, London"
                    autoComplete="street-address"
                  />
                </Field>
                <Field label="Postcode" error={errors.postcode} htmlFor="ri-postcode">
                  <Input
                    id="ri-postcode"
                    aria-invalid={Boolean(errors.postcode)}
                    maxLength={12}
                    value={c.postcode}
                    onChange={(e) => update("postcode", e.target.value.toUpperCase())}
                    placeholder="SW1A 1AA"
                    autoComplete="postal-code"
                  />
                </Field>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-bold text-ink">Tenant(s)</p>
                  <button
                    type="button"
                    className="shrink-0 text-xs font-extrabold text-forest underline underline-offset-4"
                    onClick={() => update("tenantNames", [...c.tenantNames, ""])}
                  >
                    + Add tenant
                  </button>
                </div>
                <div className={`mt-1.5 grid gap-2 ${c.tenantNames.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {c.tenantNames.map((name, index) => (
                    <div key={index} className="flex min-w-0 items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <Input
                          id={`ri-tenant-${index}`}
                          aria-invalid={Boolean(errors.tenantNames)}
                          value={name}
                          onChange={(e) => {
                            const nextTenants = [...c.tenantNames];
                            nextTenants[index] = e.target.value;
                            update("tenantNames", nextTenants);
                          }}
                          placeholder={index === 0 ? "e.g. Sam Taylor" : "e.g. Jordan Taylor"}
                          aria-label={`Tenant ${index + 1} name`}
                        />
                      </div>
                      {c.tenantNames.length > 1 ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="shrink-0"
                          onClick={() => update("tenantNames", c.tenantNames.filter((_, i) => i !== index))}
                        >
                          Remove
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>
                {errors.tenantNames ? <p className="mt-1.5 text-xs font-semibold text-danger" role="alert">{errors.tenantNames}</p> : null}
              </div>
              <div className="grid gap-3.5 sm:grid-cols-3">
                <Field label="Tenancy start date" error={errors.tenancyStartDate} htmlFor="ri-start">
                  <Input
                    id="ri-start"
                    type="date"
                    aria-invalid={Boolean(errors.tenancyStartDate)}
                    value={c.tenancyStartDate}
                    max={todayISO()}
                    onChange={(e) => update("tenancyStartDate", e.target.value)}
                  />
                </Field>
                <Field label="Current rent (£)" error={errors.currentRent} htmlFor="ri-current">
                  <Input
                    id="ri-current"
                    type="number"
                    min={0}
                    step="0.01"
                    aria-invalid={Boolean(errors.currentRent)}
                    value={c.currentRent || ""}
                    onChange={(e) => update("currentRent", Number(e.target.value))}
                  />
                </Field>
                <Field label="Frequency" htmlFor="ri-frequency">
                  <Select
                    id="ri-frequency"
                    value={c.rentFrequency}
                    onChange={(e) => update("rentFrequency", e.target.value as RentIncreaseCase["rentFrequency"])}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="fortnightly">Fortnightly</option>
                  </Select>
                </Field>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <CheckboxRow
                  id="ri-england"
                  label="The property is in England"
                  checked={c.propertyInEngland}
                  onChange={(e) => update("propertyInEngland", e.target.checked)}
                />
              </div>
              {errors.propertyInEngland ? <p className="text-xs font-semibold text-danger" role="alert">{errors.propertyInEngland}</p> : null}
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                <Field label="Proposed new rent (£)" error={errors.proposedRent} htmlFor="ri-proposed">
                  <Input
                    id="ri-proposed"
                    type="number"
                    min={0}
                    step="0.01"
                    aria-invalid={Boolean(errors.proposedRent)}
                    value={c.proposedRent || ""}
                    onChange={(e) => update("proposedRent", Number(e.target.value))}
                  />
                </Field>
                <Field
                  label="Date the last increase took effect (optional)"
                  hint="Form 4A Q4.3. Leave blank if never increased."
                  error={errors.lastIncreaseDate}
                  htmlFor="ri-last"
                >
                  <Input
                    id="ri-last"
                    type="date"
                    aria-invalid={Boolean(errors.lastIncreaseDate)}
                    value={c.lastIncreaseDate}
                    max={todayISO()}
                    onChange={(e) => update("lastIncreaseDate", e.target.value)}
                  />
                </Field>
                <Field
                  label="First increase after 11 Feb 2003 (optional)"
                  hint="Form 4A Q4.4 (52 vs 53 weeks). Leave blank if none."
                  error={errors.firstIncreaseAfter2003Date}
                  htmlFor="ri-first2003"
                  className="sm:col-span-2 xl:col-span-1"
                >
                  <Input
                    id="ri-first2003"
                    type="date"
                    aria-invalid={Boolean(errors.firstIncreaseAfter2003Date)}
                    value={c.firstIncreaseAfter2003Date}
                    max={todayISO()}
                    onChange={(e) => update("firstIncreaseAfter2003Date", e.target.value)}
                  />
                </Field>
              </div>
              <CheckboxRow
                label="Bills or fixed service charges are included in the rent"
                hint="Council tax, water, fuel, communications or fixed service charges (Form 4A Q4.7). Leave unticked if the tenant pays these separately."
                checked={c.billsIncludedInRent}
                onChange={(e) => update("billsIncludedInRent", e.target.checked)}
              />
              <div className="rounded-2xl bg-paper-deep p-3.5 sm:p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Live date check</p>
                <div className="mt-2 grid gap-2 text-sm text-ink/85 sm:grid-cols-2">
                  <p><strong>2 months&apos; notice:</strong> {formatDate(result.earliestByNotice)}</p>
                  <p><strong>52 weeks from tenancy start:</strong> {formatDate(result.earliestByTenancy)}</p>
                  <p><strong>{result.fiftyThreeWeekRule ? "53" : "52"} weeks from last increase:</strong> {result.earliestByLastIncrease ? formatDate(result.earliestByLastIncrease) : "No previous increase"}</p>
                  <p><strong>Next rent day (start date):</strong> {formatDate(result.earliestStartDate)}</p>
                </div>
                <p className="mt-2.5 text-sm font-bold text-forest">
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
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Service date" error={errors.serviceDate} htmlFor="ri-service">
                  <Input
                    id="ri-service"
                    type="date"
                    aria-invalid={Boolean(errors.serviceDate)}
                    value={c.serviceDate}
                    onChange={(e) => update("serviceDate", e.target.value)}
                  />
                </Field>
                <Field label="Service method" htmlFor="ri-method">
                  <Select
                    id="ri-method"
                    value={c.serviceMethod}
                    onChange={(e) => update("serviceMethod", e.target.value as RentIncreaseCase["serviceMethod"])}
                  >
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
              <div className="rounded-2xl bg-paper-deep p-3.5 sm:p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Review</p>
                <div className="mt-2 grid gap-x-4 gap-y-1.5 text-sm text-ink/85 sm:grid-cols-2 xl:grid-cols-3">
                  <p className="break-words"><strong>Property:</strong> {c.propertyAddress}, {c.postcode}</p>
                  <p className="break-words"><strong>Tenant(s):</strong> {c.tenantNames.filter(Boolean).join(", ")}</p>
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
                <Input
                  id="ri-email"
                  type="email"
                  aria-invalid={Boolean(errors.email)}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearErrorKeys("email");
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Field>
              <div className="grid gap-2.5 md:grid-cols-2">
                <CheckboxRow
                  id="ri-consent"
                  label="I agree to the terms and to immediate download"
                  hint="This waives the 14-day cancellation right once the download starts. See the refund policy."
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    clearErrorKeys("consent");
                  }}
                />
                <CheckboxRow
                  label="Email me occasional landlord updates"
                  hint="Optional. No spam. Unsubscribe any time."
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                />
              </div>
              {errors.consent ? <p className="text-xs font-semibold text-danger" role="alert">{errors.consent}</p> : null}
            </>
          ) : null}

          {submitError ? <Alert tone="danger" title="Could not start payment">{submitError}</Alert> : null}
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" className="w-full sm:w-auto" onClick={back} disabled={step === 0 || submitting}>
            Back
          </Button>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {showDirectPayButton ? (
              <>
                <Button variant="outline" className="w-full sm:w-auto" onClick={next} disabled={submitting}>
                  Next step
                  <IconArrowRight className="h-4 w-4" />
                </Button>
                <Button className="w-full sm:w-auto" onClick={submit} variant="accent" disabled={submitting}>
                  {submitting ? "Creating order…" : "Continue to secure payment"}
                  <IconLock className="h-4 w-4" />
                </Button>
              </>
            ) : step < 2 ? (
              <Button className="w-full sm:w-auto" onClick={next}>
                Continue
                <IconArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button className="w-full sm:w-auto" onClick={submit} variant="accent" disabled={submitting}>
                {submitting ? "Creating order…" : "Continue to secure payment"}
                <IconLock className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        <p className="mt-2.5 text-center text-[11px] text-muted">
          Your draft stays in this browser until you pay. No card details are collected here.
        </p>
      </Card>

      <aside className="grid min-w-0 gap-3.5 sm:grid-cols-2 lg:sticky lg:top-24 lg:grid-cols-1">
        <Card className="overflow-hidden p-0 sm:col-span-2 lg:col-span-1">
          <div className="bg-forest p-4 text-white">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-lime">Live check</p>
            {started ? (
              <div className="mt-1.5 flex items-end justify-between gap-2">
                <p className="display text-3xl">{result.readinessScore}/100</p>
                <Pill tone={result.blockers.length ? "red" : result.warnings.length ? "amber" : "green"}>
                  {result.blockers.length ? "Fix blockers" : result.warnings.length ? "Check warnings" : "Ready"}
                </Pill>
              </div>
            ) : (
              <p className="display mt-1.5 text-2xl">Start with the tenancy</p>
            )}
          </div>
          <div className="space-y-2.5 p-4">
            {started ? (
              <>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-muted">Earliest start</span>
                  <span className="font-bold text-ink">{formatDate(result.earliestStartDate)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-muted">Increase</span>
                  <span className="font-bold text-ink">£{result.increaseAmount.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-muted">Blockers</span>
                  <span className="font-bold text-danger">{result.blockers.length}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-muted">Warnings</span>
                  <span className="font-bold text-[#8a5b00]">{result.warnings.length}</span>
                </div>
                <div className="rule" />
              </>
            ) : (
              <p className="text-[13px] leading-relaxed text-muted">
                Add the tenancy dates and current rent. The earliest lawful start date and readiness score appear here.
              </p>
            )}
            <p className="text-[11px] leading-relaxed text-muted">The live check updates as you type. Not legal advice.</p>
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">What&apos;s included</p>
          <ul className="mt-2.5 space-y-1.5">
            {products.rentIncrease.includes.slice(0, 6).map((item) => (
              <li key={item} className="flex gap-2 text-[13px] leading-snug text-ink/85">
                <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3.5 flex items-end justify-between border-t border-line pt-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">One-off</p>
              <p className="display text-2xl text-forest">£29</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted">
              <IconShield className="h-4 w-4 text-forest" /> Secure
            </span>
          </div>
        </Card>
        <div className="flex items-start gap-2.5 rounded-2xl bg-surface p-4 text-[13px] leading-relaxed text-muted">
          <IconInfo className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
          <p>
            <strong className="text-ink">Not sure?</strong> Read the{" "}
            <Link href="/rent-increase-notice" className="font-bold text-forest underline">
              rent increase guide
            </Link>{" "}
            or the{" "}
            <Link href="/guides/rent-increase-rules-2026" className="font-bold text-forest underline">
              2026 rules
            </Link>
            .
          </p>
        </div>
      </aside>
    </div>
  );
}
