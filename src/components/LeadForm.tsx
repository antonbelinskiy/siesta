"use client";

import { usePathname } from "next/navigation";
import { useActionState, useEffect, useId, useRef } from "react";
import { submitLead, type LeadState } from "@/leads/actions";

const field =
  "mt-2 block min-h-12 w-full rounded-button border border-slate-400 bg-white px-4 py-3 text-base text-ink placeholder:text-slate-500 focus-visible:border-navy-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy-500";
const label = "font-label text-sm font-bold text-navy-800";

/**
 * "Підібрати тур" request: name and phone are required, the rest helps the
 * manager prepare. Sent by the server action in src/leads/actions.ts.
 */
type Props = {
  /** Page path → destination to fill in on that page, e.g. "/countries/mauritius" → "Маврикій". */
  destinations: Record<string, string>;
};

export function LeadForm({ destinations }: Props) {
  // The form lives in the layout: the path changes under it on every page change.
  const pathname = usePathname();
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { status: "idle" });
  // The form sits in the layout and stays mounted across page changes, so the
  // page it was sent from is read at send time.
  const send = (form: FormData) => {
    form.set("page", window.location.pathname);
    action(form);
  };
  const id = useId();
  // When the form appeared on screen; a form sent sooner than MIN_FILL_MS is
  // treated as spam. Written straight into the hidden field (no re-render), and
  // into its default too, so React's reset after a failed send keeps it.
  const shownAt = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = shownAt.current;
    if (input) input.defaultValue = input.value = String(Date.now());
  }, []);

  if (state.status === "sent")
    return (
      <div role="status" className="card p-8 text-center">
        <p className="font-display text-3xl font-semibold text-navy-800">Дякуємо!</p>
        <p className="mt-3 text-lg text-slate-700">
          {state.dryRun
            ? "Це тестова версія сайту, тож заявку не надіслано. На справжньому сайті вона прийде менеджеру."
            : "Заявку отримано. Менеджер зателефонує вам найближчим часом."}
        </p>
      </div>
    );

  const errors = state.status === "invalid" ? state.errors : {};
  const values = state.status === "invalid" || state.status === "error" ? state.values : undefined;
  return (
    <form action={send} className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8" noValidate>
      {/* No value prop: React would put it back on every render. */}
      <input type="hidden" name="shown_at" ref={shownAt} />
      {/* People never see this field; scripts that fill every input do. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Сайт</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor={`${id}-name`} className={label}>
          Ваше ім&rsquo;я
        </label>
        <input
          id={`${id}-name`}
          name="name"
          defaultValue={values?.name}
          required
          maxLength={80}
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${id}-name-error` : undefined}
          className={field}
        />
        {errors.name && (
          <p id={`${id}-name-error`} className="mt-1.5 text-sm text-coral">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-phone`} className={label}>
          Телефон
        </label>
        <input
          id={`${id}-phone`}
          name="phone"
          defaultValue={values?.phone}
          type="tel"
          required
          inputMode="tel"
          autoComplete="tel"
          placeholder="067 123 45 67"
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? `${id}-phone-error` : undefined}
          className={field}
        />
        {errors.phone && (
          <p id={`${id}-phone-error`} className="mt-1.5 text-sm text-coral">
            {errors.phone}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-destination`} className={label}>
          Куди хочете поїхати
        </label>
        <input id={`${id}-destination`} name="destination" defaultValue={values?.destination ?? destinations[pathname] ?? ""} maxLength={120} placeholder="Наприклад, Єгипет" className={field} />
      </div>

      <div>
        <label htmlFor={`${id}-when`} className={label}>
          Коли
        </label>
        <input id={`${id}-when`} name="when" defaultValue={values?.when} maxLength={120} placeholder="Наприклад, кінець лютого, 7 ночей" className={field} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-comment`} className={label}>
          Побажання
        </label>
        <textarea
          id={`${id}-comment`}
          name="comment"
          defaultValue={values?.comment}
          rows={3}
          maxLength={1000}
          placeholder="Скільки дорослих і дітей, бюджет, готель"
          className={`${field} resize-y`}
        />
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">Ваші дані потрібні лише для того, щоб ми зв&rsquo;язалися з вами щодо туру.</p>
        <button type="submit" disabled={pending} className="btn btn-primary shrink-0 disabled:opacity-60">
          {pending ? "Надсилаємо…" : "Надіслати заявку"}
        </button>
      </div>

      {state.status === "error" && (
        <p role="alert" className="text-coral sm:col-span-2">
          {state.message}
        </p>
      )}
    </form>
  );
}
