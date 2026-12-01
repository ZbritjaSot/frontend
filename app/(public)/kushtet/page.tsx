import type { Metadata } from "next";
import { Band } from "@/features/public/Frame";
import { TERMS_LEGAL_LAST_UPDATED, legalUpdatedText } from "@/features/public/legal";
import { kicker } from "@/features/public/tone";
import { publicPageMetadata } from "@/lib/metadata";
import { SITE_EMAIL } from "@/lib/site";
import { BackButton } from "@/components/ui/BackButton";

export const metadata: Metadata = publicPageMetadata({
  title: "Kushtet",
  description: "Si përdoret ZbritjaSot kur shikon një ofertë ose publikon një fletushkë.",
  path: "/kushtet",
});

const points = [
  {
    title: "Çfarë liston faqja",
    body: "ZbritjaSot liston zbritjet që i vendosin dyqanet: oferta, fletushka dhe adresat e tyre. Nuk shet produkte, nuk mban stok dhe nuk merr porosi.",
  },
  {
    title: "Çmimi te dyqani",
    body: "Çmimet janë në euro. Çmimi në faqe mund të ndryshojë te dyqani. Çmimi që vlen është ai që e jep dyqani kur blen.",
  },
  {
    title: "Kush përgjigjet për ofertën",
    body: "Dyqani përgjigjet për ofertën e vet: për produktin, çmimin, sasinë dhe afatin. ZbritjaSot e shfaq atë që dyqani e ka dërguar dhe administratori e ka lënë publike.",
  },
  {
    title: "Kur hiqet një ofertë",
    body: "Oferta hiqet vetë kur skadon afati. Administratori mund ta heqë edhe më herët. Ajo që nuk është publike nuk del te vizitorët.",
  },
  {
    title: "Pa llogari për vizitorin",
    body: "Një vizitor nuk ka nevojë për llogari që të shohë ofertat. Të preferuarat ruhen vetëm në shfletuesin e tij dhe nuk janë llogari. Buletini është zgjedhje: shkruan email-in vetëm nëse do njoftime, dhe mund të ndalosh kur të duash.",
  },
  {
    title: "Llogaritë e panelit",
    body: "Paneli i dyqanit dhe paneli i administratorit nuk hapen me regjistrim të lirë. Llogarinë e jep ZbritjaSot. Kush hyn aty përgjigjet për ofertat dhe të dhënat që vendos nën atë llogari.",
  },
  {
    title: "Përdorimi i faqes",
    body: "Faqja përdoret për të parë zbritje dhe, për dyqanet, për të dërguar oferta të vërteta. Nuk përdoret për të vendosur oferta të rreme ose për të ngarkuar materiale që nuk të përkasin.",
  },
];

const body = "mt-2 mb-0 text-base leading-7 text-ink/85";

export default function TermsPage() {
  const updated = legalUpdatedText(TERMS_LEGAL_LAST_UPDATED);
  return (
    <Band pad="page">
      <div className="max-w-prose">
        <BackButton fallbackHref="/" />
        <p className={`${kicker} mt-4`}>ZbritjaSot</p>
        <h1 className="m-0 mt-2 text-title-1">Kushtet</h1>
        {updated ? <p className="mt-3 mb-0 text-sm text-muted">{updated}</p> : null}
        <p className="mt-4 mb-0 text-base leading-7 text-ink/85">
          Pyetje për këto rregulla:{" "}
          <a href={`mailto:${SITE_EMAIL}`} className="font-semibold text-ink underline-offset-4 hover:underline">
            {SITE_EMAIL}
          </a>
        </p>
        <div className="mt-10 space-y-8">
          {points.map((point) => (
            <section key={point.title}>
              <h2 className="m-0 text-xl font-extrabold tracking-tight">{point.title}</h2>
              <p className={body}>{point.body}</p>
            </section>
          ))}
        </div>
      </div>
    </Band>
  );
}
