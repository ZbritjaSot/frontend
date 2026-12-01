import type { Metadata } from "next";
import { Band } from "@/features/public/Frame";
import { PRIVACY_LEGAL_LAST_UPDATED, legalUpdatedText } from "@/features/public/legal";
import { kicker } from "@/features/public/tone";
import { publicPageMetadata } from "@/lib/metadata";
import { SITE_EMAIL } from "@/lib/site";
import { BackButton } from "@/components/ui/BackButton";

export const metadata: Metadata = publicPageMetadata({
  title: "Privatësia",
  description: "Çfarë ruan ZbritjaSot kur shikon një ofertë, abonohesh, ose hyn në panel.",
  path: "/privatesia",
});

const points = [
  {
    title: "Kush e mban faqen",
    body: "ZbritjaSot e mban këtë faqe. Ajo tregon zbritjet e dyqaneve lokale në Kosovë. Nuk shet produkte dhe nuk merr porosi.",
  },
  {
    title: "Pa llogari për vizitorin",
    body: "Një vizitor nuk ka llogari. Nuk kërkohet emër, email ose regjistrim për të parë ofertat, fletushkat ose dyqanet.",
  },
  {
    title: "Hapja e një oferte",
    body: "Kur hap një ofertë, numërohet ajo hapje, për dyqanin dhe për faqen. Nuk ruhet adresa e pajisjes dhe nuk lidhet me një person.",
  },
  {
    title: "Buletini",
    body: "Nëse shkruan email-in te buletini, ruhet vetëm ajo adresë, që të dërgohen njoftime për oferta. Çdo letër ka një lidhje për t’u çregjistruar. Pas çregjistrimit nuk dërgohen letra të reja.",
  },
  {
    title: "Harta",
    body: "Kur hap vendndodhjen e një dyqani, shfletuesi ngarkon hartën nga Esri. Nëse shtyp «Shiko lokacionin», del nga kjo faqe te një aplikacion ose faqe hartash. ZbritjaSot nuk ruan një gjurmë të asaj hapjeje.",
  },
  {
    title: "Cookie e hyrjes",
    body: "Cookie përdoret vetëm kur hyn në panelin e dyqanit ose të administratorit, që të mbahet hyrja. Faqet publike nuk e kërkojnë. Nuk ka cookie reklamash ose analitike.",
  },
  {
    title: "Në shfletues",
    body: "Në shfletues ruhen lokalisht: zgjedhja e temës (e çelët / e errët), lista e të preferuarave (oferta dhe fletushka), dhe, në panelin e dyqanit, dyqani i zgjedhur. Këto nuk dërgohen te serveri si gjurmim dhe nuk sinkronizohen mes pajisjeve.",
  },
  {
    title: "Formulare publike",
    body: "Nëse dërgon formularin e kontaktit ose të partneritetit, ruhen të dhënat që shkruan aty, që ekipi të mund të përgjigjet. Nuk krijohen llogari vizitori nga këto forma.",
  },
  {
    title: "Llogaritë e dyqanit",
    body: "Llogarinë e dyqanit e hap ZbritjaSot, jo vetë dyqani. Ruhen emri, email-i, fjalëkalimi i fshehur, adresa dhe ofertat që publikon. Abonimi është një periudhë e shënuar nga administratori. Faqja nuk merr pagesë me kartë.",
  },
  {
    title: "Nuk shitet",
    body: "Adresat e buletinit dhe llogaritë e dyqaneve nuk shiten dhe nuk jepen për reklama të palëve të treta.",
  },
];

const body = "mt-2 mb-0 text-base leading-7 text-ink/85";

export default function PrivacyPage() {
  const updated = legalUpdatedText(PRIVACY_LEGAL_LAST_UPDATED);
  return (
    <Band pad="page">
      <div className="max-w-prose">
        <BackButton fallbackHref="/" />
        <p className={`${kicker} mt-4`}>ZbritjaSot</p>
        <h1 className="m-0 mt-2 text-title-1">Privatësia</h1>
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
