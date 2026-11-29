"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  IconAlert,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconInfo,
  IconShield,
} from "@/components/icons";
import { Alert, Button, ButtonLink, Card, CheckboxRow, Field, Input, Pill, Select } from "@/components/ui";
import { grounds, type GroundId } from "@/lib/legal/grounds";
import {
  calculateSection8,
  emptySection8Case,
  formatMoney,
  type Issue,
  type Section8Case,
  type Section8Result,
} from "@/lib/legal/section8";
import { formatDate, todayISO } from "@/lib/utils";

const steps = ["Tenancy", "Ground", "Compliance", "Service"];

const commonIds: GroundId[] = ["8", "10", "11", "1", "1A", "12", "14"];
const common = grounds.filter((ground) => commonIds.includes(ground.id));

function issueTone(issue: Issue): "danger" | "warn" | "success" | "info" {
  return issue.severity === "blocker" ? "danger" : issue.severity === "warning" ? "warn" : "success";
}

export function Section8Checker() {
  const [step, setStep] = useState(0);
  const [c, setC] = useState<Section8Case>(() => ({
    ...emptySection8Case(),
    propertyAddress: "Property address (checker preview)",
    postcode: "SW1A 1AA",
    tenancyStartDate: "2024-04-01",
    rentAmount: 1200,
    grounds: [{ id: "8", particulars: "Checker preview — the full wizard collects the particulars.", arrearsAmount: 3600 }],
    tenantNames: ["Tenant one"],
  }));
  const [result, setResult] = useState<Section8Result | null>(null);
  const [email, setEmail] = useState("");
  const [leadState, setLeadState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const selected = c.grounds[0];
  const selectedGround = useMemo(() => grounds.find((ground) => ground.id === selected?.id), [selected?.id]);

  function update<K extends keyof Section8Case>(key: K, value: Section8Case[K]) {
    setC((prev) => ({ ...prev, [key]: value }));
  }

  function updateGround(id: GroundId) {
    setC((prev) => ({
      ...prev,
      grounds: [{ id, particulars: prev.grounds[0]?.particulars ?? "Checker preview", arrearsAmount: prev.grounds[0]?.arrearsAmount }],
    }));
  }

  function run() {
    const computed = calculateSection8(c);
    setResult(computed);
    if (typeof window !== "undefined") {
      window.setTimeout(() => document.getElementById("checker-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  }

  async function saveLead() {
    if (!email.trim()) return;
    setLeadState("saving");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "checker",
          readinessScore: result?.readinessScore,
          blockerCount: result?.blockers.length,
          marketingOptIn: false,
        }),
      });
      setLeadState(res.ok ? "saved" : "error");
    } catch {
      setLeadState("error");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
      <Card className="p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Free validity checker</p>
            <h2 className="display mt-1 text-3xl text-ink">Is the notice ready?</h2>
          </div>
          <Pill tone="green">No signup</Pill>
        </div>

        <div className="mt-5 flex items-center gap-1.5">
          {steps.map((label, index) => (
            <div key={label} className="flex flex-1 items-center gap-1.5">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  index <= step ? "bg-forest text-white" : "bg-paper-deep text-muted"
                }`}
              >
                {index + 1}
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
                <Field label="Tenancy start date" htmlFor="start">
                  <Input
                    id="start"
                    type="date"
                    value={c.tenancyStartDate}
                    max={todayISO()}
                    onChange={(e) => update("tenancyStartDate", e.target.value)}
                  />
                </Field>
                <Field label="Rent amount (£)" htmlFor="rent">
                  <Input
                    id="rent"
                    type="number"
                    min={0}
                    step="0.01"
                    value={c.rentAmount || ""}
                    onChange={(e) => update("rentAmount", Number(e.target.value))}
                  />
                </Field>
              </div>
              <Field label="Rent frequency" htmlFor="frequency">
                <Select
                  id="frequency"
                  value={c.rentFrequency}
                  onChange={(e) => update("rentFrequency", e.target.value as Section8Case["rentFrequency"])}
                >
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                  <option value="fortnightly">Fortnightly</option>
                </Select>
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <CheckboxRow
                  label="The property is in England"
                  hint="This product is England only."
                  checked={c.propertyInEngland}
                  onChange={(e) => update("propertyInEngland", e.target.checked)}
                />
                <CheckboxRow
                  label="The tenancy is an assured tenancy"
                  hint="Most private lets after 1 May 2026 are assured periodic tenancies."
                  checked={c.tenancyType === "assured"}
                  onChange={(e) => update("tenancyType", e.target.checked ? "assured" : "other")}
                />
              </div>
              <Field label="Number of tenants named on the tenancy" htmlFor="tenantCount">
                <Select
                  id="tenantCount"
                  value={c.tenantNames.length}
                  onChange={(e) => {
                    const count = Number(e.target.value);
                    update("tenantNames", Array.from({ length: count }, (_, i) => `Tenant ${i + 1}`));
                  }}
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} tenant{n === 1 ? "" : "s"}
                    </option>
                  ))}
                </Select>
              </Field>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <Field label="Which ground are you relying on?" htmlFor="ground">
                <Select id="ground" value={selected?.id ?? "8"} onChange={(e) => updateGround(e.target.value as GroundId)}>
                  {common.map((ground) => (
                    <option key={ground.id} value={ground.id}>
                      Ground {ground.id} — {ground.plain.slice(0, 86)}…
                    </option>
                  ))}
                </Select>
              </Field>
              {selectedGround ? (
                <div className="rounded-2xl bg-paper-deep p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone={selectedGround.type === "mandatory" ? "green" : "amber"}>{selectedGround.type}</Pill>
                    <Pill>{selectedGround.notice.label}</Pill>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink/80">{selectedGround.plain}</p>
                </div>
              ) : null}
              {["8", "10", "11"].includes(selected?.id ?? "") ? (
                <Field
                  label="Arrears at the date you will serve (£)"
                  hint={
                    selected?.id === "8"
                      ? `Ground 8 threshold: ${formatMoney(calculateSection8(c).arrears?.required ?? 0)}.`
                      : "Use the total unpaid rent at the date of service."
                  }
                  htmlFor="arrears"
                >
                  <Input
                    id="arrears"
                    type="number"
                    min={0}
                    step="0.01"
                    value={selected?.arrearsAmount ?? ""}
                    onChange={(e) =>
                      setC((prev) => ({
                        ...prev,
                        grounds: [{ ...prev.grounds[0], id: prev.grounds[0]?.id ?? "8", arrearsAmount: Number(e.target.value) }],
                      }))
                    }
                  />
                </Field>
              ) : null}
              <Alert tone="info" title="Why this matters">
                The notice period and the evidence differ by ground. If you use more than one, the longest period applies.
              </Alert>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <CheckboxRow
                  label="A deposit was taken"
                  checked={c.depositTaken}
                  onChange={(e) => update("depositTaken", e.target.checked)}
                />
                <CheckboxRow
                  label="The deposit is protected"
                  checked={c.depositProtected}
                  onChange={(e) => update("depositProtected", e.target.checked)}
                />
                <CheckboxRow
                  label="Prescribed information was given"
                  checked={c.prescribedInfoGiven}
                  onChange={(e) => update("prescribedInfoGiven", e.target.checked)}
                />
                <CheckboxRow
                  label="EPC was given to the tenant"
                  checked={c.epcGiven}
                  onChange={(e) => update("epcGiven", e.target.checked)}
                />
                <CheckboxRow
                  label="Gas safety record was given"
                  checked={c.gasSafetyGiven}
                  onChange={(e) => update("gasSafetyGiven", e.target.checked)}
                />
                <CheckboxRow
                  label="EICR was given to the tenant"
                  checked={c.eicrGiven}
                  onChange={(e) => update("eicrGiven", e.target.checked)}
                />
                <CheckboxRow
                  label="The property needs a licence"
                  checked={c.licensingRequired}
                  onChange={(e) => update("licensingRequired", e.target.checked)}
                />
                <CheckboxRow
                  label="The licence is in place"
                  checked={c.licensingConfirmed}
                  onChange={(e) => update("licensingConfirmed", e.target.checked)}
                />
                <CheckboxRow
                  label="Information Sheet 2026 was given"
                  checked={c.informationSheetGiven}
                  onChange={(e) => update("informationSheetGiven", e.target.checked)}
                />
                <CheckboxRow
                  label="Written statement given (new tenancies)"
                  checked={c.writtenStatementGiven}
                  onChange={(e) => update("writtenStatementGiven", e.target.checked)}
                />
              </div>
              <Alert tone="warn" title="This is a check, not a legal opinion">
                The checker flags the answers you give. It does not review your documents or guarantee a court outcome.
              </Alert>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <Field label="Date you served, or will serve, the notice" htmlFor="service">
                <Input id="service" type="date" value={c.serviceDate} onChange={(e) => update("serviceDate", e.target.value)} />
              </Field>
              <Field label="Service method" htmlFor="method">
                <Select
                  id="method"
                  value={c.serviceMethod}
                  onChange={(e) => update("serviceMethod", e.target.value as Section8Case["serviceMethod"])}
                >
                  <option value="hand">Hand delivery</option>
                  <option value="post">First-class post</option>
                  <option value="email">Email</option>
                </Select>
              </Field>
              {c.serviceMethod === "email" ? (
                <CheckboxRow
                  label="The tenancy allows email service, or the tenant agreed in writing"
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
            </>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Back
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep((s) => Math.min(3, s + 1))}>
              Continue
              <IconArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={run} variant="accent">
              Check my notice
              <IconShield className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="mt-3 text-center text-[11px] text-muted">
          No account. No card. We do not store your answers unless you ask us to email the checklist.
        </p>
      </Card>

      <div id="checker-result" className="space-y-4">
        {!result ? (
          <Card className="p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted">What you get</p>
            <h3 className="display mt-1 text-2xl text-ink">A straight answer in two minutes.</h3>
            <div className="mt-4 space-y-3">
              {[
                "A readiness score, not a vague template.",
                "Blockers that can invalidate the notice.",
                "Warnings to check before serving.",
                "The earliest court date from the longest ground.",
                "A clear next step if the case is not ready.",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2 text-sm text-ink/85">
                  <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  {item}
                </p>
              ))}
            </div>
            <div className="mt-5 rounded-xl bg-paper p-3 text-xs leading-relaxed text-muted">
              <IconInfo className="mr-1 inline h-3.5 w-3.5" />
              This is a preparation aid, not legal advice. England only.
            </div>
          </Card>
        ) : (
          <>
            <Card className="overflow-hidden p-0">
              <div className="bg-forest p-5 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-lime">Result</p>
                    <p className="display mt-1 text-2xl">{result.readinessScore >= 85 ? "Looks ready" : result.blockers.length ? "Fix before serving" : "Check the warnings"}</p>
                  </div>
                  <div className="grid h-16 w-16 place-items-center rounded-full border-4 border-lime/30 text-xl font-extrabold text-lime">
                    {result.readinessScore}
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/10 p-2">
                    <p className="text-lg font-extrabold">{result.blockers.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/65">Blockers</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-2">
                    <p className="text-lg font-extrabold">{result.warnings.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/65">Warnings</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-2">
                    <p className="text-lg font-extrabold">{result.noticeLabel}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/65">Notice</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3 p-5">
                <div className="rounded-xl bg-paper-deep p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Earliest court application</p>
                  <p className="display mt-1 text-2xl text-forest">{formatDate(result.earliestCourtDate)}</p>
                  <p className="mt-1 text-xs text-muted">Notice valid until {formatDate(result.noticeValidUntil)}</p>
                </div>
                {result.issues
                  .filter((issue) => issue.severity !== "pass")
                  .slice(0, 4)
                  .map((issue) => (
                    <Alert key={issue.id} tone={issueTone(issue)} title={issue.title}>
                      {issue.detail}
                    </Alert>
                  ))}
                {result.issues.filter((issue) => issue.severity !== "pass").length === 0 ? (
                  <Alert tone="success" title="No blockers or warnings on your answers">
                    Keep the supporting documents and check the current Form 3A before serving.
                  </Alert>
                ) : null}
                <div className="flex flex-col gap-2 pt-1">
                  <ButtonLink href="/build/section-8" variant="primary" className="w-full">
                    Build the full pack — £39
                    <IconArrowRight className="h-4 w-4" />
                  </ButtonLink>
                  <button className="text-xs font-semibold text-muted underline underline-offset-4" onClick={() => setResult(null)}>
                    Change answers
                  </button>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <p className="text-sm font-extrabold text-ink">Email me the checklist</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Get a copy of the 12-point checklist. No spam, unsubscribe any time.
              </p>
              {leadState === "saved" ? (
                <div className="mt-3">
                  <Alert tone="success" title="Saved">
                    If email delivery is configured, the checklist will arrive. You can also read it now.
                  </Alert>
                  <Link href="/guides/section-8-validity-checklist" className="mt-2 inline-block text-xs font-bold text-forest underline">
                    Read the 12-point checklist →
                  </Link>
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="Email address"
                  />
                  <Button variant="outline" onClick={saveLead} disabled={leadState === "saving" || !email.trim()}>
                    {leadState === "saving" ? "Saving…" : "Send the checklist"}
                  </Button>
                  {leadState === "error" ? <p className="text-xs text-danger">Could not save. Try again.</p> : null}
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
