"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import {
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { Button } from "../../components/ui/button";
import { Eyebrow } from "../../components/marketing/common";
import { products } from "../../components/marketing/section";

/* =========================================================
   VALIDATION SCHEMA
========================================================= */

const schema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100, "Name cannot exceed 100 characters")
    .required("Please enter your full name"),

  company: yup
    .string()
    .trim()
    .min(2, "Please enter your organization")
    .max(120, "Organization name cannot exceed 120 characters")
    .required("Please enter your organization"),

  email: yup
    .string()
    .trim()
    .email("Enter a valid work email")
    .max(255, "Email cannot exceed 255 characters")
    .required("Please enter your work email"),

  phone: yup
    .string()
    .trim()
    .min(6, "Enter a valid phone number")
    .max(30, "Phone number cannot exceed 30 characters")
    .required("Please enter your phone number"),

  country: yup
    .string()
    .trim()
    .min(2, "Please enter your country")
    .max(60, "Country cannot exceed 60 characters")
    .required("Please enter your country"),

  orgType: yup
    .string()
    .required("Select an organization type"),

  product: yup
    .string()
    .required("Select a product"),

  message: yup
    .string()
    .trim()
    .max(1000, "Message cannot exceed 1000 characters")
    .optional(),
});

/* =========================================================
   OPTIONS
========================================================= */

const orgTypes = [
  "Hospital",
  "Healthcare Group",
  "Medical Center",
  "Clinic",
  "Diagnostic Center",
  "Government Healthcare",
  "Multi-Hospital Network",
];

/* =========================================================
   FORM FIELD CONFIG
========================================================= */

const fields = [
  {
    name: "name",
    label: "Full Name",
    type: "text",
    placeholder: "Dr. Sara Al Harbi",
    fullWidth: true,
  },
  {
    name: "company",
    label: "Company / Hospital Name",
    type: "text",
    placeholder: "Riyadh Medical Group",
    fullWidth: true,
  },
  {
    name: "email",
    label: "Work Email",
    type: "email",
    placeholder: "you@hospital.com",
  },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    placeholder: "+966 5X XXX XXXX",
  },
  {
    name: "country",
    label: "Country",
    type: "text",
    placeholder: "Saudi Arabia",
  },
];

/* =========================================================
   PAGE
========================================================= */

export default function BookDemoPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
    reset,
  } = useForm({
    resolver: yupResolver(schema),

    defaultValues: {
      name: "",
      company: "",
      email: "",
      phone: "",
      country: "",
      orgType: "",
      product: "",
      message: "",
    },

    mode: "onSubmit",
  });

  /* =======================================================
     SUBMIT
  ======================================================= */

  const onSubmit = async (data) => {
    console.log("Form Data:", data);

    // Replace this with your API call later.
    await new Promise((resolve) => {
      setTimeout(resolve, 1100);
    });

    setSubmitted(true);
    reset();
  };

  return (
    <section className="surface-dark relative overflow-hidden pt-32 pb-24 lg:pt-40">
      {/* Background Grid */}
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />

      <div className="container-x relative grid gap-14 lg:grid-cols-[1fr_1.1fr]">

        {/* =================================================
            LEFT CONTENT
        ================================================= */}

        <div
          id="expert"
          className="scroll-mt-28"
        >
          <Eyebrow tone="dark">
            Book a demo
          </Eyebrow>

          <h1 className="mt-6 text-4xl leading-[1.05] font-semibold text-white text-balance lg:text-5xl">
            See FAIMA mapped to your hospital&apos;s workflows
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/60">
            Tell us about your organization and our team
            will walk you through the platform — HIS, Call
            Agent CRM, IPD, AI diagnostics and analytics —
            using scenarios from your own operations.
          </p>

          <div className="mt-8 space-y-3 text-sm text-white/70">
            <a
              href="mailto:saleh.alsayari@focuscoltd.com"
              className="block transition-colors hover:text-white"
            >
              saleh.alsayari@focuscoltd.com
            </a>

            <a
              href="tel:+966549801399"
              className="block transition-colors hover:text-white"
            >
              +966 54 980 1399
            </a>
          </div>
        </div>

        {/* =================================================
            RIGHT FORM CARD
        ================================================= */}

        <div className="rounded-3xl border border-white/12 bg-white/5 p-6 backdrop-blur-xl lg:p-8">

          {submitted ? (
            <SuccessState
              onBack={() => setSubmitted(false)}
            />
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="grid gap-4 sm:grid-cols-2"
            >

              {/* =================================================
                  TEXT INPUTS
              ================================================= */}

              {fields.map((field) => {
                const error = errors[field.name];

                return (
                  <div
                    key={field.name}
                    className={
                      field.fullWidth
                        ? "sm:col-span-2"
                        : ""
                    }
                  >
                    {/* Native label */}
                    <label
                      htmlFor={field.name}
                      className="text-sm font-medium leading-none text-white/70"
                    >
                      {field.label}
                    </label>

                    {/* Native input */}
                    <input
                      id={field.name}
                      type={field.type}
                      placeholder={field.placeholder}
                      aria-invalid={Boolean(error)}
                      {...register(field.name)}
                      className="mt-2 flex h-9 w-full rounded-md border border-white/15 bg-white/8 px-3 py-2 text-sm text-white shadow-sm outline-none transition-colors placeholder:text-white/35 focus:border-cyan/50 focus:ring-1 focus:ring-cyan/30 disabled:cursor-not-allowed disabled:opacity-50"
                    />

                    {error && (
                      <p className="mt-1.5 text-xs text-destructive">
                        {error.message}
                      </p>
                    )}
                  </div>
                );
              })}

              {/* =================================================
                  ORGANIZATION TYPE
              ================================================= */}

              <div>
                <label
                  htmlFor="orgType"
                  className="text-sm font-medium leading-none text-white/70"
                >
                  Organization Type
                </label>

                <select
                  id="orgType"
                  {...register("orgType")}
                  aria-invalid={Boolean(errors.orgType)}
                  className="mt-2 h-9 w-full rounded-md border border-white/15 bg-white/8 px-3 text-sm text-white outline-none transition-colors focus:border-cyan/50 focus:ring-1 focus:ring-cyan/30"
                >
                  <option
                    value=""
                    className="text-foreground"
                  >
                    Select…
                  </option>

                  {orgTypes.map((type) => (
                    <option
                      key={type}
                      value={type}
                      className="text-foreground"
                    >
                      {type}
                    </option>
                  ))}
                </select>

                {errors.orgType && (
                  <p className="mt-1.5 text-xs text-destructive">
                    {errors.orgType.message}
                  </p>
                )}
              </div>

              {/* =================================================
                  PRODUCT
              ================================================= */}

              <div>
                <label
                  htmlFor="product"
                  className="text-sm font-medium leading-none text-white/70"
                >
                  Interested Product
                </label>

                <select
                  id="product"
                  {...register("product")}
                  aria-invalid={Boolean(errors.product)}
                  className="mt-2 h-9 w-full rounded-md border border-white/15 bg-white/8 px-3 text-sm text-white outline-none transition-colors focus:border-cyan/50 focus:ring-1 focus:ring-cyan/30"
                >
                  <option
                    value=""
                    className="text-foreground"
                  >
                    Select…
                  </option>

                  {products.map((product) => (
                    <option
                      key={product.id}
                      value={product.name}
                      className="text-foreground"
                    >
                      {product.name}
                    </option>
                  ))}

                  <option
                    value="Full Platform"
                    className="text-foreground"
                  >
                    Full Platform
                  </option>
                </select>

                {errors.product && (
                  <p className="mt-1.5 text-xs text-destructive">
                    {errors.product.message}
                  </p>
                )}
              </div>

              {/* =================================================
                  MESSAGE
              ================================================= */}

              <div className="sm:col-span-2">
                <label
                  htmlFor="message"
                  className="text-sm font-medium leading-none text-white/70"
                >
                  Message
                </label>

                {/* Native textarea */}
                <textarea
                  id="message"
                  rows={4}
                  placeholder="Tell us about your current systems and priorities…"
                  {...register("message")}
                  aria-invalid={Boolean(errors.message)}
                  className="mt-2 flex min-h-24 w-full resize-y rounded-md border border-white/15 bg-white/8 px-3 py-2 text-sm text-white shadow-sm outline-none transition-colors placeholder:text-white/35 focus:border-cyan/50 focus:ring-1 focus:ring-cyan/30 disabled:cursor-not-allowed disabled:opacity-50"
                />

                {errors.message && (
                  <p className="mt-1.5 text-xs text-destructive">
                    {errors.message.message}
                  </p>
                )}
              </div>

              {/* =================================================
                  SUBMIT BUTTON
              ================================================= */}

              <Button
                type="submit"
                variant="hero"
                size="xl"
                disabled={isSubmitting}
                className="sm:col-span-2"
              >
                {isSubmitting && (
                  <Loader2 className="size-4 animate-spin" />
                )}

                {isSubmitting
                  ? "Submitting…"
                  : "Request Demo"}
              </Button>

              {/* =================================================
                  DISCLAIMER
              ================================================= */}

              <p className="text-xs text-white/40 sm:col-span-2">
                Submissions are handled by the FAIMA team.
                No data is stored until a backend is connected.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   SUCCESS STATE
========================================================= */

function SuccessState({ onBack }) {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center text-center">
      <CheckCircle2 className="size-12 text-mint" />

      <h2 className="mt-6 text-2xl font-semibold text-white">
        Thank you.
      </h2>

      <p className="mt-3 max-w-sm text-sm text-white/60">
        Our team will be in touch shortly to schedule your
        FAIMA platform walkthrough.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button
          asChild
          variant="glass"
          size="xl"
        >
          <Link href="/platform">
            Explore the platform
          </Link>
        </Button>

        <Button
          type="button"
          variant="hero"
          size="xl"
          onClick={onBack}
        >
          Submit another request
        </Button>
      </div>
    </div>
  );
}