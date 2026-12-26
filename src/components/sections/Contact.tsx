"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { motion, useInView, type Variants } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import {
  contactServices,
  projectStages,
  type ContactService,
  type ProjectStage,
} from "@/lib/contact-options";
import {
  selectContactService,
  useSelectedContactService,
} from "@/lib/contact-service";
import {
  CONTACT_LIMITS,
  EMPTY_CONTACT_VALUES,
  FLOOR_PLAN_ACCEPT,
  floorPlanError,
  formatFileSize,
  validateContactValues,
  type ContactApiResponse,
  type ContactFieldErrors,
  type ContactFieldName,
  type ContactValues,
} from "@/lib/contact-form";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LABEL_CLASS =
  "block text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-cream-muted uppercase md:text-[10px]";
const ERROR_CLASS = "mt-2 text-[12px] leading-snug text-error";
const CHIP_BASE =
  "inline-flex min-h-9 items-center justify-center border px-3 py-2 text-[9px] leading-[1.3] font-normal tracking-[0.12em] uppercase transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand md:min-h-[38px] md:px-3.5 md:text-[10px]";
const CHIP_IDLE =
  "border-border-dark text-cream-muted hover:border-cream/50 hover:text-cream";
const CHIP_ACTIVE = "border-olive bg-olive text-cream";

const FALLBACK_ERROR =
  "Your request couldn't be sent. Please try again in a moment.";

type TextField = "name" | "phone" | "city" | "property" | "details";
type SubmitStatus = { kind: "success" | "error"; message: string };

export default function Contact() {
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });
  const active = reduce || inView;

  const [values, setValues] = useState<ContactValues>(EMPTY_CONTACT_VALUES);
  const [floorPlan, setFloorPlan] = useState<File | null>(null);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const focusFileControl = useRef(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const propertyRef = useRef<HTMLInputElement>(null);
  const detailsRef = useRef<HTMLTextAreaElement>(null);
  const firstStageRef = useRef<HTMLButtonElement>(null);
  const firstServiceRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileButtonRef = useRef<HTMLButtonElement>(null);

  // A service chosen through a Pricing CTA is applied as soon as Contact is
  // mounted, and again whenever another Pricing CTA updates the shared store.
  const requestedService = useSelectedContactService();
  useEffect(() => {
    if (!requestedService) return;
    setValues((prev) =>
      prev.service === requestedService
        ? prev
        : { ...prev, service: requestedService },
    );
  }, [requestedService]);

  // When the file control switches between "Add" and "Replace" (or back after
  // removing a file), keep keyboard focus on the visible control.
  useEffect(() => {
    if (!focusFileControl.current) return;
    focusFileControl.current = false;
    fileButtonRef.current?.focus();
  });

  const clearFieldError = (field: ContactFieldName) => {
    setErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleTextChange =
    (field: TextField) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = event.target;
      setValues((prev) => ({ ...prev, [field]: value }));
      clearFieldError(field);
      if (status) setStatus(null);
    };

  const selectStage = (stage: ProjectStage) => {
    setValues((prev) => ({
      ...prev,
      stage: prev.stage === stage ? "" : stage,
    }));
    clearFieldError("stage");
    if (status) setStatus(null);
  };

  const selectService = (service: ContactService) => {
    const next = values.service === service ? null : service;
    setValues((prev) => ({ ...prev, service: next ?? "" }));
    // Keep the shared store in sync so the choice survives a reload and stays
    // consistent if Pricing is used again.
    selectContactService(next);
    clearFieldError("service");
    if (status) setStatus(null);
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0] ?? null;
    // Clear the native input so choosing the same file again still fires onChange.
    input.value = "";
    if (!file) return;

    const message = floorPlanError({
      name: file.name,
      size: file.size,
      type: file.type,
    });

    focusFileControl.current = true;
    if (message) {
      setErrors((prev) => ({ ...prev, floorPlan: message }));
      return;
    }

    setFloorPlan(file);
    clearFieldError("floorPlan");
    if (status) setStatus(null);
  };

  const removeFloorPlan = () => {
    focusFileControl.current = true;
    setFloorPlan(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    clearFieldError("floorPlan");
    if (status) setStatus(null);
  };

  const focusFirstInvalid = (fieldErrors: ContactFieldErrors) => {
    const targets: Array<[ContactFieldName, () => HTMLElement | null]> = [
      ["name", () => nameRef.current],
      ["phone", () => phoneRef.current],
      ["city", () => cityRef.current],
      ["property", () => propertyRef.current],
      ["stage", () => firstStageRef.current],
      ["service", () => firstServiceRef.current],
      ["details", () => detailsRef.current],
      ["floorPlan", () => fileButtonRef.current],
    ];

    for (const [field, getTarget] of targets) {
      if (!fieldErrors[field]) continue;
      const target = getTarget();
      if (target) {
        target.focus();
        return;
      }
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Guard against double clicks and Enter presses while a request is in flight.
    if (submittingRef.current) return;

    const nextErrors = validateContactValues(values);
    if (floorPlan) {
      const fileError = floorPlanError({
        name: floorPlan.name,
        size: floorPlan.size,
        type: floorPlan.type,
      });
      if (fileError) nextErrors.floorPlan = fileError;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus({
        kind: "error",
        message: "Please check the highlighted fields and try again.",
      });
      focusFirstInvalid(nextErrors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setErrors({});
    setStatus(null);

    try {
      const formData = new FormData();
      formData.set("name", values.name.trim());
      formData.set("phone", values.phone.trim());
      formData.set("city", values.city.trim());
      formData.set("property", values.property.trim());
      formData.set("stage", values.stage);
      formData.set("service", values.service);
      formData.set("details", values.details.trim());
      if (floorPlan) {
        formData.set("floorPlan", floorPlan, floorPlan.name);
      }

      const response = await fetch("/api/contact", {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });

      let payload: ContactApiResponse | null = null;
      try {
        payload = (await response.json()) as ContactApiResponse;
      } catch {
        payload = null;
      }

      if (response.ok && payload?.ok) {
        // Only reached when the server confirmed delivery.
        setValues(EMPTY_CONTACT_VALUES);
        selectContactService(null);
        setFloorPlan(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setErrors({});
        setStatus({
          kind: "success",
          message: "Thank you — your request has been sent.",
        });
      } else if (payload && !payload.ok) {
        if (payload.errors) {
          setErrors(payload.errors);
          focusFirstInvalid(payload.errors);
        }
        setStatus({
          kind: "error",
          message: payload.message || FALLBACK_ERROR,
        });
      } else {
        setStatus({ kind: "error", message: FALLBACK_ERROR });
      }
    } catch {
      setStatus({
        kind: "error",
        message:
          "Your request couldn't be sent. Please check your connection and try again.",
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const headerVariants: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.7, ease: EASE },
    },
  };

  const formVariants: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0 : 0.7,
        delay: reduce ? 0 : 0.12,
        ease: EASE,
      },
    },
  };

  const fieldA11y = (field: ContactFieldName) => ({
    "aria-invalid": errors[field] ? (true as const) : undefined,
    "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
  });

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-title"
      className="bg-burgundy pt-[clamp(4rem,8vw,7.5rem)] pb-[clamp(4.5rem,8.5vw,8rem)] text-cream"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-x-12 lg:gap-y-0 xl:gap-x-[6.5rem]">
          {/* Left column: introduction */}
          <motion.div
            variants={headerVariants}
            initial="hidden"
            animate={active ? "visible" : "hidden"}
            className="min-w-0 lg:sticky lg:top-28 lg:self-start"
          >
            <p className={LABEL_CLASS}>Start a Project</p>

            <h2
              id="contact-title"
              className="mt-5 font-serif text-[clamp(2.375rem,5.5vw,5.25rem)] leading-[0.98] font-light tracking-[-0.015em] text-cream md:mt-6"
            >
              <span className="block">Tell Me About</span>
              <span className="mt-1 block font-light italic text-sand">
                Your Project
              </span>
            </h2>

            <p className="mt-6 max-w-[19.5rem] text-[14px] leading-[1.75] font-light text-cream-muted md:mt-7 md:text-[15px]">
              Have a project in mind? Share a few details and {"I'll"} get back
              to you to discuss your space, your needs and the next steps.
            </p>
          </motion.div>

          {/* Right column: inquiry form */}
          <motion.form
            variants={formVariants}
            initial="hidden"
            animate={active ? "visible" : "hidden"}
            noValidate
            aria-label="Project inquiry form"
            aria-busy={submitting}
            onSubmit={handleSubmit}
            className="flex min-w-0 flex-col gap-y-7"
          >
            {/* Name + phone / messenger. The two-column split returns at xl,
                where the form column is wide enough for the long phone label. */}
            <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="contact-name" className={LABEL_CLASS}>
                  Your Name
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={CONTACT_LIMITS.name}
                  value={values.name}
                  onChange={handleTextChange("name")}
                  {...fieldA11y("name")}
                  className="contact-field"
                />
                {errors.name && (
                  <p id="contact-name-error" className={ERROR_CLASS}>
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label htmlFor="contact-phone" className={LABEL_CLASS}>
                  Phone or Telegram/WhatsApp
                </label>
                <input
                  ref={phoneRef}
                  id="contact-phone"
                  name="phone"
                  type="text"
                  autoComplete="tel"
                  required
                  maxLength={CONTACT_LIMITS.phone}
                  value={values.phone}
                  onChange={handleTextChange("phone")}
                  {...fieldA11y("phone")}
                  className="contact-field"
                />
                {errors.phone && (
                  <p id="contact-phone-error" className={ERROR_CLASS}>
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* City + property */}
            <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="contact-city" className={LABEL_CLASS}>
                  City
                </label>
                <input
                  ref={cityRef}
                  id="contact-city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  required
                  maxLength={CONTACT_LIMITS.city}
                  value={values.city}
                  onChange={handleTextChange("city")}
                  {...fieldA11y("city")}
                  className="contact-field"
                />
                {errors.city && (
                  <p id="contact-city-error" className={ERROR_CLASS}>
                    {errors.city}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label htmlFor="contact-property" className={LABEL_CLASS}>
                  Type of Property &amp; Area
                </label>
                <input
                  ref={propertyRef}
                  id="contact-property"
                  name="property"
                  type="text"
                  autoComplete="off"
                  maxLength={CONTACT_LIMITS.property}
                  placeholder="E.g. apartment, 72 m²"
                  value={values.property}
                  onChange={handleTextChange("property")}
                  {...fieldA11y("property")}
                  className="contact-field"
                />
                {errors.property && (
                  <p id="contact-property-error" className={ERROR_CLASS}>
                    {errors.property}
                  </p>
                )}
              </div>
            </div>

            {/* Project stage chips */}
            <div
              role="group"
              aria-labelledby="contact-stage-label"
              aria-describedby={
                errors.stage ? "contact-stage-error" : undefined
              }
            >
              <p id="contact-stage-label" className={LABEL_CLASS}>
                Project Stage
              </p>
              <div className="mt-3 flex flex-wrap gap-x-2 gap-y-1.5">
                {projectStages.map((stage, index) => {
                  const isSelected = values.stage === stage;
                  return (
                    <button
                      key={stage}
                      ref={index === 0 ? firstStageRef : undefined}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => selectStage(stage)}
                      className={`${CHIP_BASE} ${
                        isSelected ? CHIP_ACTIVE : CHIP_IDLE
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
              {errors.stage && (
                <p id="contact-stage-error" className={ERROR_CLASS}>
                  {errors.stage}
                </p>
              )}
            </div>

            {/* Service chips */}
            <div
              role="group"
              aria-labelledby="contact-service-label"
              aria-describedby={
                errors.service ? "contact-service-error" : undefined
              }
            >
              <p id="contact-service-label" className={LABEL_CLASS}>
                Which Service Interests You?
              </p>
              <div className="mt-3 flex flex-wrap gap-x-2 gap-y-1.5">
                {contactServices.map((service, index) => {
                  const isSelected = values.service === service;
                  return (
                    <button
                      key={service}
                      ref={index === 0 ? firstServiceRef : undefined}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => selectService(service)}
                      className={`${CHIP_BASE} ${
                        isSelected ? CHIP_ACTIVE : CHIP_IDLE
                      }`}
                    >
                      {service}
                    </button>
                  );
                })}
              </div>
              {errors.service && (
                <p id="contact-service-error" className={ERROR_CLASS}>
                  {errors.service}
                </p>
              )}
            </div>

            {/* Project details */}
            <div className="min-w-0">
              <label htmlFor="contact-details" className={LABEL_CLASS}>
                Tell Me About the Project
              </label>
              <textarea
                ref={detailsRef}
                id="contact-details"
                name="details"
                rows={3}
                maxLength={CONTACT_LIMITS.details}
                placeholder="Tell me about the project or add a floor plan"
                value={values.details}
                onChange={handleTextChange("details")}
                {...fieldA11y("details")}
                className="contact-field min-h-[88px] resize-none"
              />
              {errors.details && (
                <p id="contact-details-error" className={ERROR_CLASS}>
                  {errors.details}
                </p>
              )}
            </div>

            {/* Floor plan attachment */}
            <div className="min-w-0">
              <input
                ref={fileInputRef}
                id="contact-floor-plan"
                name="floorPlan"
                type="file"
                accept={FLOOR_PLAN_ACCEPT}
                tabIndex={-1}
                className="hidden"
                onChange={handleFileChange}
              />

              {floorPlan ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="min-w-0 max-w-full truncate text-[13px] leading-relaxed text-cream">
                    {floorPlan.name}{" "}
                    <span className="text-cream-muted">
                      ({formatFileSize(floorPlan.size)})
                    </span>
                  </span>
                  <button
                    ref={fileButtonRef}
                    type="button"
                    onClick={openFilePicker}
                    aria-describedby={
                      errors.floorPlan ? "contact-floorPlan-error" : undefined
                    }
                    className="text-[10px] leading-none font-normal tracking-[0.14em] text-sand uppercase underline decoration-sand/40 underline-offset-4 transition-colors duration-200 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sand"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={removeFloorPlan}
                    aria-label={`Remove ${floorPlan.name}`}
                    className="text-[10px] leading-none font-normal tracking-[0.14em] text-cream-muted uppercase underline decoration-cream-muted/40 underline-offset-4 transition-colors duration-200 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sand"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  ref={fileButtonRef}
                  type="button"
                  onClick={openFilePicker}
                  aria-describedby={
                    errors.floorPlan ? "contact-floorPlan-error" : undefined
                  }
                  className="inline-flex h-11 items-center justify-center border border-cream/35 px-5 text-[10px] leading-none font-normal tracking-[0.14em] text-cream-muted uppercase transition-colors duration-300 ease-out hover:border-cream hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand"
                >
                  Add a Floor Plan
                </button>
              )}

              {errors.floorPlan && (
                <p
                  id="contact-floorPlan-error"
                  role="alert"
                  className={ERROR_CLASS}
                >
                  {errors.floorPlan}
                </p>
              )}
            </div>

            {/* Submit + status */}
            <div className="flex flex-col items-start gap-4">
              <button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className="inline-flex h-[54px] min-w-[180px] items-center justify-center bg-cream px-8 text-[10px] leading-none font-normal tracking-[0.15em] text-burgundy uppercase transition-colors duration-300 ease-out hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sand disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? "Sending…" : "Send Request"}
              </button>

              {status && (
                <p
                  id="contact-status"
                  role={status.kind === "error" ? "alert" : "status"}
                  className={`max-w-[46ch] text-[13px] leading-relaxed ${
                    status.kind === "error" ? "text-error" : "text-sand"
                  }`}
                >
                  {status.message}
                </p>
              )}
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
