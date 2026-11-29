"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  IconArrowRight,
  IconCheck,
  IconInfo,
  IconLock,
  IconShield,
} from "@/components/icons";
import { Alert, Button, Card, CheckboxRow, Field, Input, Pill, Select, Textarea } from "@/components/ui";
import { grounds, type GroundId } from "@/lib/legal/grounds";
import {
  calculateSection8,
  emptySection8Case,
  formatMoney,
  type Section8Case,
} from "@/lib/legal/section8";
import { formatDate, isValidEmail, todayISO } from "@/lib/utils";
import { products } from "@/lib/products";

const steps = ["Tenancy", "Ground", "Compliance", "Service & review"];
const STORAGE_KEY = "pp-section8-draft-v1";
const commonIds: GroundId[] = ["8", "10", "11", "1", "1A", "12", "14"];
const commonGrounds = grounds.filter((ground) => commonIds.includes(ground.id));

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
  "rentAmount",
  "rentFrequency",
  "propertyInEngland",
  "tenancyType",
]);

function stepForErrorKey(key: string): number {
  if (STEP0_FIELDS.has(key) || key.startsWith("tenantNames.")) return 0;
  if (key === "grounds" || key.startsWith("ground-") || key.startsWith("grounds.") || key === "asbEvidence") return 1;
  return 3;
}

function elementIdForErrorKey(key: string): string {
  if (key === "tenantNames" || key.startsWith("tenantNames.")) return "tenant-0";
  if (key === "grounds") return "grounds-section";
  return key;
}

function computeStepErrors(
  current: number,
  c: Section8Case,
  email: string,
  consent: boolean,
): Errors {
  const e: Errors = {};
  if (current === 0) {
    if (c.landlordName.trim().length < 2) e.landlordName = "Enter your name (or the agent's name).";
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
    if (!(c.rentAmount > 0) || c.rentAmount > 1_000_000) e.rentAmount = "Enter the rent amount.";
    if (!c.propertyInEngland) e.propertyInEngland = "This product is England only.";
    if (c.tenancyType !== "assured") e.tenancyType = "Section 8 applies to assured tenancies.";
  }
  if (current === 1) {
    if (c.grounds.length === 0) e.grounds = "Choose at least one ground.";
    for (const ground of c.grounds) {
      if (ground.particulars.trim().length < 20) {
        e[`ground-${ground.id}`] = "Add at least a sentence of specific facts (20+ characters).";
      }
      if (ground.arrearsAmount !== undefined && (Number.isNaN(ground.arrearsAmount) || ground.arrearsAmount < 0)) {
        e[`ground-${ground.id}-arrears`] = "Enter a valid arrears amount.";
      }
    }
  }
  if (current === 3) {
    if (!c.serviceDate) e.serviceDate = "Enter the service date.";
    if (!isValidEmail(email)) e.email = "Enter a valid email address.";
    if (!consent) e.consent = "You must agree to the terms and immediate download.";
  }
  return e;
}

function normaliseServerErrors(raw: Errors, c: Section8Case): Errors {
  const mapped: Errors = {};
  for (const [rawKey, message] of Object.entries(raw)) {
    const key = rawKey.replace(/^caseData\./, "");
    if (key.startsWith("tenantNames.")) {
      mapped.tenantNames = message;
      continue;
    }
    const groundMatch = /^grounds\.(\d+)(?:\.(particulars|arrearsAmount))?$/.exec(key);
    if (groundMatch) {
      const idx = Number(groundMatch[1]);
      const field = groundMatch[2];
      const groundId = c.grounds[idx]?.id;
      if (groundId) {
        mapped[field === "arrearsAmount" ? `ground-${groundId}-arrears` : `ground-${groundId}`] = message;
      } else {
        mapped.grounds = message;
      }
      continue;
    }
    mapped[key] = message;
  }
  return mapped;
}

export function Section8Wizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [c, setC] = useState<Section8Case>(() => emptySection8Case());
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
          case?: Section8Case;
          email?: string;
          step?: number;
          highestStep?: number;
        };
        if (parsed.case) setC({ ...emptySection8Case(), ...parsed.case });
        if (parsed.email) setEmail(parsed.email);
        if (typeof parsed.step === "number") {
          const clamped = Math.min(3, Math.max(0, parsed.step));
          setStep(clamped);
          setHighestStep(typeof parsed.highestStep === "number" ? Math.max(clamped, Math.min(3, parsed.highestStep)) : clamped);
        }
      }
    } catch {
      // ignore corrupt draft
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ case: c, email, step, highestStep }));
    } catch {
      // storage may be full or blocked
    }
  }, [c, email, step, highestStep, hydrated]);

  const result = useMemo(() => calculateSection8(c), [c]);
  const started = Boolean(c.tenancyStartDate && c.rentAmount > 0 && c.grounds.length > 0);
  const selectedIds = c.grounds.map((ground) => ground.id);
  const selectedGrounds = grounds.filter((ground) => selectedIds.includes(ground.id));
  const selectedAdvancedGrounds = grounds.filter((ground) => !commonIds.includes(ground.id) && selectedIds.includes(ground.id));
  const visibleGrounds = [...commonGrounds, ...selectedAdvancedGrounds];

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

  function update<K extends keyof Section8Case>(key: K, value: Section8Case[K]) {
    setC((prev) => ({ ...prev, [key]: value }));
    clearErrorKeys(key as string);
  }

  function toggleGround(id: GroundId) {
    clearErrorKeys("grounds", `ground-${id}`, `ground-${id}-arrears`);
    setC((prev) => {
      const exists = prev.grounds.some((ground) => ground.id === id);
      if (exists) {
        return { ...prev, grounds: prev.grounds.filter((ground) => ground.id !== id) };
      }
      if (prev.grounds.length >= 3) return prev;
      return { ...prev, grounds: [...prev.grounds, { id, particulars: "" }] };
    });
  }

  function updateGround(id: GroundId, patch: Partial<{ particulars: string; arrearsAmount: number }>) {
    clearErrorKeys(`ground-${id}`, `ground-${id}-arrears`, "grounds");
    setC((prev) => ({
      ...prev,
      grounds: prev.grounds.map((ground) => (ground.id === id ? { ...ground, ...patch } : ground)),
    }));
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
    const nextStep = Math.min(3, step + 1);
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
      ...computeStepErrors(3, c, email, consent),
    };
    if (Object.keys(allErrors).length > 0) {
      setHighestStep(3);
      jumpToFirstError(allErrors, true);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const cleanedCase: Section8Case = {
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
          product: "section8",
          caseData: cleanedCase,
          marketingOptIn: marketing,
          consent: true,
        }),
      });
      const data = (await res.json()) as { orderId?: string; accessToken?: string; error?: string; fieldErrors?: Errors };
      if (!res.ok || !data.orderId || !data.accessToken) {
        if (data.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
          const mapped = normaliseServerErrors(data.fieldErrors, cleanedCase);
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
    step < 3 && (returnToPayment || highestStep >= 3) && currentStepValid && activeStepErrors.length === 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_310px] lg:items-start">
      <Card className="wizard-compact min-w-0 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Section 8 pack</p>
            <h2 className="display mt-0.5 text-2xl text-ink sm:text-[28px]">Build your pack</h2>
          </div>
          <Pill tone="dark">£39</Pill>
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

        {returnToPayment && step < 3 ? (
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
                <Field label="Your name (landlord or agent)" error={errors.landlordName} htmlFor="landlordName">
                  <Input
                    id="landlordName"
                    aria-invalid={Boolean(errors.landlordName)}
                    value={c.landlordName}
                    onChange={(e) => update("landlordName", e.target.value)}
                    placeholder="e.g. Alex Morgan"
                    autoComplete="name"
                  />
                </Field>
                <Field label="Your correspondence address" error={errors.landlordAddress} htmlFor="landlordAddress">
                  <Input
                    id="landlordAddress"
                    aria-invalid={Boolean(errors.landlordAddress)}
                    value={c.landlordAddress}
                    onChange={(e) => update("landlordAddress", e.target.value)}
                    placeholder="e.g. 12 High Street, Leeds LS1 1AA"
                    autoComplete="street-address"
                  />
                </Field>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-[0.9fr_1.35fr_0.75fr]">
                <Field label="Phone (optional)" hint="Form 3A question 5.6." error={errors.landlordPhone} htmlFor="landlordPhone">
                  <Input
                    id="landlordPhone"
                    type="tel"
                    aria-invalid={Boolean(errors.landlordPhone)}
                    value={c.landlordPhone}
                    onChange={(e) => update("landlordPhone", e.target.value)}
                    autoComplete="tel"
                  />
                </Field>
                <Field
                  label="Email on the notice (optional)"
                  hint="Q5.7: the tenant and court may serve documents here."
                  error={errors.landlordEmail}
                  htmlFor="landlordEmail"
                >
                  <Input
                    id="landlordEmail"
                    type="email"
                    aria-invalid={Boolean(errors.landlordEmail)}
                    value={c.landlordEmail}
                    onChange={(e) => update("landlordEmail", e.target.value)}
                    autoComplete="email"
                  />
                </Field>
                <Field
                  label="You are signing as"
                  hint="Form 3A question 5.2."
                  htmlFor="signatoryCapacity"
                  className="sm:col-span-2 md:col-span-1"
                >
                  <Select
                    id="signatoryCapacity"
                    value={c.signatoryCapacity}
                    onChange={(e) => update("signatoryCapacity", e.target.value as Section8Case["signatoryCapacity"])}
                  >
                    <option value="landlord">Landlord</option>
                    <option value="agent">Agent</option>
                  </Select>
                </Field>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-[1.65fr_0.75fr]">
                <Field label="Property address" error={errors.propertyAddress} htmlFor="propertyAddress">
                  <Input
                    id="propertyAddress"
                    aria-invalid={Boolean(errors.propertyAddress)}
                    value={c.propertyAddress}
                    onChange={(e) => update("propertyAddress", e.target.value)}
                    placeholder="e.g. 4 Park Road, London"
                    autoComplete="street-address"
                  />
                </Field>
                <Field label="Postcode" error={errors.postcode} htmlFor="postcode">
                  <Input
                    id="postcode"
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
                  <p className="text-[13px] font-bold text-ink">Tenant(s) named on the tenancy</p>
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
                          id={`tenant-${index}`}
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
                          aria-label={`Remove tenant ${index + 1}`}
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
                <Field label="Tenancy start date" error={errors.tenancyStartDate} htmlFor="tenancyStartDate">
                  <Input
                    id="tenancyStartDate"
                    type="date"
                    aria-invalid={Boolean(errors.tenancyStartDate)}
                    value={c.tenancyStartDate}
                    max={todayISO()}
                    onChange={(e) => update("tenancyStartDate", e.target.value)}
                  />
                </Field>
                <Field label="Rent amount (£)" error={errors.rentAmount} htmlFor="rentAmount">
                  <Input
                    id="rentAmount"
                    type="number"
                    min={0}
                    step="0.01"
                    aria-invalid={Boolean(errors.rentAmount)}
                    value={c.rentAmount || ""}
                    onChange={(e) => update("rentAmount", Number(e.target.value))}
                  />
                </Field>
                <Field label="Frequency" htmlFor="rentFrequency">
                  <Select
                    id="rentFrequency"
                    value={c.rentFrequency}
                    onChange={(e) => update("rentFrequency", e.target.value as Section8Case["rentFrequency"])}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="fortnightly">Fortnightly</option>
                  </Select>
                </Field>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <CheckboxRow
                  id="propertyInEngland"
                  label="The property is in England"
                  hint="This product is England only."
                  checked={c.propertyInEngland}
                  onChange={(e) => update("propertyInEngland", e.target.checked)}
                />
                <CheckboxRow
                  id="tenancyType"
                  label="The tenancy is an assured tenancy"
                  hint="Most private lets from 1 May 2026 are assured periodic tenancies."
                  checked={c.tenancyType === "assured"}
                  onChange={(e) => update("tenancyType", e.target.checked ? "assured" : "other")}
                />
              </div>
              {errors.propertyInEngland ? <p className="text-xs font-semibold text-danger" role="alert">{errors.propertyInEngland}</p> : null}
              {errors.tenancyType ? <p className="text-xs font-semibold text-danger" role="alert">{errors.tenancyType}</p> : null}
            </>
          ) : null}

          {step === 1 ? (
            <>
              <p id="grounds-section" className="text-sm leading-relaxed text-muted">
                Choose up to three grounds. If you are not sure, start with the ground that matches the facts, not the
                outcome you want. The pack flags eligibility and the longest notice period.
              </p>
              {errors.grounds ? <p className="text-xs font-semibold text-danger" role="alert">{errors.grounds}</p> : null}
              <div className="grid gap-2.5 md:grid-cols-2">
                {visibleGrounds.map((ground) => {
                  const selected = selectedIds.includes(ground.id);
                  const isArrears = ["8", "10", "11"].includes(ground.id);
                  const isAdvanced = !commonIds.includes(ground.id);
                  return (
                    <div
                      key={ground.id}
                      className={`rounded-2xl border p-3.5 transition ${
                        selected
                          ? "border-forest/35 bg-[#e5f0df] md:col-span-2"
                          : "border-line bg-paper/45 hover:bg-paper-deep"
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleGround(ground.id)}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[#143d2e]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-extrabold text-ink">{ground.name}</span>
                            <Pill tone={ground.type === "mandatory" ? "green" : "amber"}>{ground.type}</Pill>
                            <Pill>{ground.notice.label}</Pill>
                            {isAdvanced ? <Pill tone="dark">Advanced</Pill> : null}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-[13px]">{ground.plain}</span>
                        </span>
                      </label>
                      {selected ? (
                        <div className="mt-3 space-y-3 border-t border-line pt-3">
                          <div className={isArrears ? "grid gap-3 xl:grid-cols-[1.6fr_0.9fr] xl:items-start" : ""}>
                            <Field
                              label="Facts supporting this ground"
                              error={errors[`ground-${ground.id}`]}
                              hint="Specific dates, amounts, incidents and evidence. This goes into the particulars."
                              htmlFor={`ground-${ground.id}`}
                            >
                              <Textarea
                                id={`ground-${ground.id}`}
                                aria-invalid={Boolean(errors[`ground-${ground.id}`])}
                                value={c.grounds.find((item) => item.id === ground.id)?.particulars ?? ""}
                                onChange={(e) => updateGround(ground.id, { particulars: e.target.value })}
                                placeholder={ground.prompts[0]}
                              />
                            </Field>
                            {isArrears ? (
                              <Field
                                label="Arrears at the date of service (£)"
                                error={errors[`ground-${ground.id}-arrears`]}
                                hint={
                                  ground.id === "8"
                                    ? `Ground 8 threshold: ${formatMoney(result.arrears?.required ?? 0)}. Leave out Universal Credit housing payments the tenant has not yet received.`
                                    : "The total rent lawfully due and unpaid on the date you serve."
                                }
                                htmlFor={`ground-${ground.id}-arrears`}
                              >
                                <Input
                                  id={`ground-${ground.id}-arrears`}
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  aria-invalid={Boolean(errors[`ground-${ground.id}-arrears`])}
                                  value={c.grounds.find((item) => item.id === ground.id)?.arrearsAmount ?? ""}
                                  onChange={(e) => updateGround(ground.id, { arrearsAmount: Number(e.target.value) })}
                                />
                              </Field>
                            ) : null}
                          </div>
                          {ground.id === "4A" ? (
                            <div className="grid gap-2.5 sm:grid-cols-2">
                              <CheckboxRow
                                label="HMO let only to full-time students"
                                checked={c.studentHmo}
                                onChange={(e) => update("studentHmo", e.target.checked)}
                              />
                              <CheckboxRow
                                label="Written Ground 4A statement given before the tenancy"
                                checked={c.studentNoticeGiven}
                                onChange={(e) => update("studentNoticeGiven", e.target.checked)}
                              />
                            </div>
                          ) : null}
                          {["7A", "14"].includes(ground.id) ? (
                            <Field
                              label="Antisocial behaviour evidence"
                              hint="A dated incident log, witnesses, police or council references."
                              htmlFor="asbEvidence"
                            >
                              <Textarea
                                id="asbEvidence"
                                value={c.asbEvidence}
                                onChange={(e) => update("asbEvidence", e.target.value)}
                                placeholder="e.g. 3 incidents in October 2026, reported to the council; neighbour statements attached."
                              />
                            </Field>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <details className="rounded-2xl border border-line bg-paper/45 p-3.5" open={selectedAdvancedGrounds.length > 0}>
                <summary className="text-sm font-bold text-ink">Other grounds (advanced)</summary>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Grounds 2, 4A, 6, 6B, 7, 7A, 9, 13, 15 and 17 are less common and fact-specific. Take advice before
                  using them. Selected grounds appear above so you can add supporting facts.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {grounds
                    .filter((ground) => !commonIds.includes(ground.id))
                    .map((ground) => (
                      <button
                        key={ground.id}
                        type="button"
                        onClick={() => toggleGround(ground.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          selectedIds.includes(ground.id)
                            ? "bg-forest text-white"
                            : "bg-paper-deep text-ink hover:bg-[#e7dcc8]"
                        }`}
                      >
                        {ground.id} — {ground.type}
                      </button>
                    ))}
                </div>
              </details>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <Alert tone="info" title="These are the checks that invalidate notices">
                Answer honestly. If something is missing, the pack will flag it and tell you what to fix. You can still
                buy the pack, but fix blockers before serving.
              </Alert>
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                <CheckboxRow label="A deposit was taken" checked={c.depositTaken} onChange={(e) => update("depositTaken", e.target.checked)} />
                <CheckboxRow label="Deposit protected in a scheme" checked={c.depositProtected} onChange={(e) => update("depositProtected", e.target.checked)} />
                <CheckboxRow label="Prescribed information given" checked={c.prescribedInfoGiven} onChange={(e) => update("prescribedInfoGiven", e.target.checked)} />
                <CheckboxRow label="EPC given to the tenant" checked={c.epcGiven} onChange={(e) => update("epcGiven", e.target.checked)} />
                <CheckboxRow label="Gas safety record given" checked={c.gasSafetyGiven} onChange={(e) => update("gasSafetyGiven", e.target.checked)} />
                <CheckboxRow label="EICR given to the tenant" checked={c.eicrGiven} onChange={(e) => update("eicrGiven", e.target.checked)} />
                <CheckboxRow label="Property needs a licence" checked={c.licensingRequired} onChange={(e) => update("licensingRequired", e.target.checked)} />
                <CheckboxRow label="Licence is in place" checked={c.licensingConfirmed} onChange={(e) => update("licensingConfirmed", e.target.checked)} />
                <CheckboxRow label="Information Sheet 2026 given" checked={c.informationSheetGiven} onChange={(e) => update("informationSheetGiven", e.target.checked)} />
                <CheckboxRow label="Written statement given (new tenancies)" checked={c.writtenStatementGiven} onChange={(e) => update("writtenStatementGiven", e.target.checked)} />
                <CheckboxRow
                  className="sm:col-span-2 xl:col-span-2"
                  label="I have been notified the tenant is in a Breathing Space"
                  hint="Debt Respite Scheme. Blocks notices on rent arrears grounds."
                  checked={c.breathingSpace}
                  onChange={(e) => update("breathingSpace", e.target.checked)}
                />
              </div>
              {c.licensingRequired && !c.licensingConfirmed ? (
                <Alert tone="warn" title="Licensing gap">
                  A missing property licence can block possession and lead to a penalty. Confirm the licence before
                  serving.
                </Alert>
              ) : null}
            </>
          ) : null}

          {step === 3 ? (
            <>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Service date" error={errors.serviceDate} htmlFor="serviceDate">
                  <Input
                    id="serviceDate"
                    type="date"
                    aria-invalid={Boolean(errors.serviceDate)}
                    value={c.serviceDate}
                    onChange={(e) => update("serviceDate", e.target.value)}
                  />
                </Field>
                <Field label="Service method" htmlFor="serviceMethod">
                  <Select
                    id="serviceMethod"
                    value={c.serviceMethod}
                    onChange={(e) => update("serviceMethod", e.target.value as Section8Case["serviceMethod"])}
                  >
                    <option value="hand">Hand delivery</option>
                    <option value="post">Registered post</option>
                    <option value="email">Email</option>
                  </Select>
                </Field>
              </div>
              <p className="-mt-1 text-xs leading-relaxed text-muted">
                {c.serviceMethod === "post"
                  ? "Enter the posting date. We count service from two business days later so the date on the form is not too early."
                  : "Enter the date the tenant receives the notice. If your tenancy agreement sets a service method, use that method."}
              </p>
              <div className={`grid gap-2.5 ${c.serviceMethod === "email" ? "md:grid-cols-2" : ""}`}>
                {c.serviceMethod === "email" ? (
                  <CheckboxRow
                    label="The written tenancy agreement says email is an agreed method of service"
                    checked={c.emailServiceAgreed}
                    onChange={(e) => update("emailServiceAgreed", e.target.checked)}
                  />
                ) : null}
                <CheckboxRow
                  label="There has been a relevant repair complaint or council notice"
                  hint="This can raise a retaliatory eviction issue."
                  checked={c.retaliatoryComplaint}
                  onChange={(e) => update("retaliatoryComplaint", e.target.checked)}
                />
              </div>
              <Field label="Anything else the pack should know?" hint="Optional. Extra context for the case summary." htmlFor="additionalFacts">
                <Textarea
                  id="additionalFacts"
                  value={c.additionalFacts}
                  onChange={(e) => update("additionalFacts", e.target.value)}
                  placeholder="e.g. payment plan history, previous warnings, key dates"
                />
              </Field>

              <div className="rounded-2xl bg-paper-deep p-3.5 sm:p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Review</p>
                <div className="mt-2 grid gap-x-4 gap-y-1.5 text-sm text-ink/85 sm:grid-cols-2 xl:grid-cols-3">
                  <p className="break-words"><strong>Property:</strong> {c.propertyAddress}, {c.postcode}</p>
                  <p className="break-words"><strong>Tenant(s):</strong> {c.tenantNames.filter(Boolean).join(", ")}</p>
                  <p><strong>Ground(s):</strong> {selectedGrounds.map((g) => g.id).join(", ") || "None"}</p>
                  <p><strong>Notice:</strong> {result.noticeLabel}</p>
                  <p><strong>Earliest court:</strong> {formatDate(result.earliestCourtDate)}</p>
                  <p><strong>Readiness:</strong> {result.readinessScore}/100</p>
                </div>
              </div>

              {result.blockers.length > 0 ? (
                <Alert tone="danger" title={`${result.blockers.length} blocker${result.blockers.length === 1 ? "" : "s"} to fix`}>
                  {result.blockers.map((issue) => issue.title).join(" · ")}. You can still buy the pack, but fix these
                  before serving.
                </Alert>
              ) : null}

              <Field label="Email for the receipt and download link" error={errors.email} htmlFor="email">
                <Input
                  id="email"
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
                  id="consent"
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
            ) : step < 3 ? (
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
                  <span className="text-muted">Notice period</span>
                  <span className="font-bold text-ink">{result.noticeLabel}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-muted">Earliest court</span>
                  <span className="font-bold text-ink">{formatDate(result.earliestCourtDate)}</span>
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
                Add the tenancy dates, rent and at least one ground. The score, notice period and earliest court date
                appear here as you type.
              </p>
            )}
            <p className="text-[11px] leading-relaxed text-muted">
              The live check updates as you type. It is a preparation aid, not legal advice.
            </p>
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">What&apos;s included</p>
          <ul className="mt-2.5 space-y-1.5">
            {products.section8.includes.slice(0, 6).map((item) => (
              <li key={item} className="flex gap-2 text-[13px] leading-snug text-ink/85">
                <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3.5 flex items-end justify-between border-t border-line pt-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">One-off</p>
              <p className="display text-2xl text-forest">£39</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted">
              <IconShield className="h-4 w-4 text-forest" /> Secure
            </span>
          </div>
        </Card>

        <div className="flex items-start gap-2.5 rounded-2xl bg-surface p-4 text-[13px] leading-relaxed text-muted">
          <IconInfo className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
          <p>
            <strong className="text-ink">Not sure?</strong> Run the{" "}
            <Link href="/section-8-notice/validity" className="font-bold text-forest underline">
              free checker
            </Link>{" "}
            first. It uses the same rules and takes two minutes.
          </p>
        </div>
      </aside>
    </div>
  );
}
