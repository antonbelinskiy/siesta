import Link from "next/link";
import { site } from "@/config/site";
import { Reveal } from "@/components/Reveal";

const [mainPhone] = site.phones;

type Props = {
  title?: string;
  text?: string;
};

/** Closing call to action for the inner pages. */
export function CtaBand({
  title = "Плануєте відпустку?",
  text = "Знайдіть тур онлайн або зателефонуйте — підберемо варіанти під ваші дати та бюджет.",
}: Props) {
  return (
    <section className="bg-cream-100">
      <Reveal className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-display text-4xl font-semibold text-navy-800">
            {title}
          </h2>
          <p className="mt-2 max-w-xl text-slate-600">{text}</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/#search"
            className="btn btn-secondary"
          >
            Підібрати тур
          </Link>
          <a
            href={mainPhone.href}
            className="btn btn-outline"
          >
            {mainPhone.label}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
