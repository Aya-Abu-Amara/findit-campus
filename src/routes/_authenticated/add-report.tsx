import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { ChevronDown, Upload, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { fieldInput, primaryButton } from "@/components/styles";
import { useAuth } from "@/hooks/use-auth";
import { prepareItemImage } from "@/services/imageUpload";
import { addReport, reportsQueryOptions } from "@/services/reportStore";
import { validateReport, type ReportErrors } from "@/services/validation";

export const Route = createFileRoute("/_authenticated/add-report")({
  head: () => ({
    meta: [
      { title: "Add Report — FindIt Campus" },
      {
        name: "description",
        content: "Report an item you lost on campus so other students can help you find it.",
      },
      { property: "og:title", content: "Add Report — FindIt Campus" },
      {
        property: "og:description",
        content: "Report an item you lost on campus so other students can help you find it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AddReportPage,
});

const emptyForm = { itemName: "", description: "", location: "", lostDate: "" };

function Row({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-4">
      <label htmlFor={htmlFor} className="text-base font-medium text-foreground sm:pt-2.5">
        {label}
        {required && (
          <span className="ml-1 text-destructive" aria-hidden>
            *
          </span>
        )}
        {hint && <span className="font-normal sm:block"> {hint}</span>}
      </label>
      <div className="min-w-0">
        {children}
        {error && (
          <p id={`${htmlFor}-error`} role="alert" className="mt-1 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

function AddReportPage() {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const queryClient = useQueryClient();
  const [image, setImage] = useState<{ blob: Blob; preview: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<ReportErrors>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const today = format(new Date(), "yyyy-MM-dd");

  // Release the preview when the photo is replaced or the page closes.
  useEffect(() => {
    const preview = image?.preview;
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [image]);

  function update(field: keyof typeof emptyForm, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      const blob = await prepareItemImage(file);
      setImage({ blob, preview: URL.createObjectURL(blob) });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "This image could not be used.");
    }
    if (fileInput.current) fileInput.current.value = "";
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!user || saving) return;
    const next = validateReport(form, today);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSaving(true);
    try {
      await addReport(form, image?.blob ?? null, user.id);
      await queryClient.invalidateQueries({ queryKey: reportsQueryOptions.queryKey });
    } catch {
      toast.error("The report could not be saved. Check your connection and try again.");
      return;
    } finally {
      setSaving(false);
    }
    toast.success("Report added", { description: "It now appears in All Items and My Reports." });
    setForm(emptyForm);
    setImage(null);
  }

  const invalid = (field: keyof ReportErrors) =>
    errors[field] ? { "aria-invalid": true, "aria-describedby": `${field}-error` } : {};

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="sr-only">Add Report</h1>
      <form
        onSubmit={(e) => void submit(e)}
        noValidate
        className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-panel ring-1 ring-border/50 sm:p-7"
      >
        <Row label="Item Type" htmlFor="itemType">
          <div className="relative">
            <input
              id="itemType"
              value="Lost"
              readOnly
              aria-readonly
              aria-describedby="itemType-note"
              tabIndex={-1}
              className={`${fieldInput} h-11 cursor-not-allowed bg-muted focus:border-input focus:ring-0`}
            />
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-foreground"
              aria-hidden
            />
          </div>
          <p id="itemType-note" className="mt-1 text-xs text-muted-foreground">
            New reports are always published as Lost.
          </p>
        </Row>

        <Row label="Item Name" htmlFor="itemName" required error={errors.itemName}>
          <input
            id="itemName"
            value={form.itemName}
            maxLength={60}
            onChange={(e) => update("itemName", e.target.value)}
            className={`${fieldInput} h-11`}
            {...invalid("itemName")}
          />
        </Row>

        <Row label="Description" htmlFor="description" required error={errors.description}>
          <textarea
            id="description"
            rows={3}
            value={form.description}
            maxLength={300}
            onChange={(e) => update("description", e.target.value)}
            className={`${fieldInput} block py-2`}
            {...invalid("description")}
          />
        </Row>

        <Row label="Location" htmlFor="location" required error={errors.location}>
          <input
            id="location"
            value={form.location}
            maxLength={80}
            onChange={(e) => update("location", e.target.value)}
            className={`${fieldInput} h-11`}
            {...invalid("location")}
          />
        </Row>

        <Row label="Lost Date" htmlFor="lostDate" required error={errors.lostDate}>
          <input
            id="lostDate"
            type="date"
            max={today}
            value={form.lostDate}
            onChange={(e) => update("lostDate", e.target.value)}
            className={`${fieldInput} h-11`}
            {...invalid("lostDate")}
          />
        </Row>

        <Row label="Item Image" htmlFor="itemImage" hint="(Optional)">
          <input
            ref={fileInput}
            id="itemImage"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
          {image ? (
            <div className="flex items-center gap-4 rounded-lg border border-input p-3">
              <img
                src={image.preview}
                alt="Selected item preview"
                className="aspect-[5/4] w-32 rounded-md object-cover"
              />
              <div className="flex min-w-0 flex-col items-start gap-2">
                <button
                  type="button"
                  className="text-sm font-medium text-primary underline underline-offset-4"
                  onClick={() => fileInput.current?.click()}
                >
                  Change image
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground transition duration-150 hover:text-destructive"
                  onClick={() => setImage(null)}
                >
                  <X className="size-4" aria-hidden />
                  Remove image
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="itemImage"
              className="flex h-[72px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-primary/60 bg-accent/60 text-base text-foreground transition duration-150 hover:bg-accent"
            >
              <Upload className="size-5" strokeWidth={1.75} aria-hidden />
              Upload Image
            </label>
          )}
        </Row>

        <button type="submit" disabled={saving} className={`${primaryButton} mt-2`}>
          {saving ? "Saving…" : "Add Report"}
        </button>
      </form>
    </div>
  );
}
