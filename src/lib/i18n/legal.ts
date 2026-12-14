import { CONTACT, DEPOT, DOMAINE, EDITEUR } from "@/lib/site";
import type { Langue } from "./langues";

export type IdLegal = "mentions-legales" | "cgv" | "confidentialite";
export const PAGES_LEGALES: IdLegal[] = ["mentions-legales", "cgv", "confidentialite"];

export interface DocumentLegal {
  titre: string;
  court: string;
  intro: string;
  sections: { titre: string; texte: string[] }[];
}

/**
 * Textes légaux. Rédigés pour un service sans compte, où les données restent dans le navigateur.
 * Références : loi n° 2010/021 du 21 décembre 2010 (commerce électronique) et
 * loi n° 2024/017 du 23 décembre 2024 (données personnelles). À faire relire par un juriste.
 */
const fr = (prix: string): Record<IdLegal, DocumentLegal> => ({
  "mentions-legales": {
    titre: "Mentions légales",
    court: "Mentions légales",
    intro: `Informations sur l'éditeur et l'hébergeur du site ${DOMAINE}.`,
    sections: [
      { titre: "Éditeur", texte: [`Le site ${DOMAINE} (« Bulletin de Paie ») est édité par ${EDITEUR}, particulier basé au Cameroun (pas de société immatriculée).`, `Contact : ${CONTACT.libelle}.`] },
      { titre: "Hébergement", texte: ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com)."] },
      { titre: "Paiement", texte: ["Les paiements des modèles premium sont traités par Notch Pay (notchpay.co). Bulletin de Paie ne reçoit ni ne conserve aucune donnée de carte ou de compte Mobile Money."] },
      { titre: "Code source et licence", texte: [`Le code du site est public, sous licence MIT : ${DEPOT}. La mascotte Bulli, le logo et les textes du site restent la propriété de l'éditeur.`] },
      { titre: "Responsabilité", texte: ["Les calculs (CNPS, IRPP, CAC, CFC, RAV, TDL) appliquent les barèmes 2026 tels que publiés par des sources secondaires. Ils sont fournis à titre d'aide : l'employeur reste responsable des bulletins qu'il émet et doit les vérifier avant tout usage officiel."] },
    ],
  },
  cgv: {
    titre: "Conditions générales de vente",
    court: "CGV",
    intro: `Ces conditions s'appliquent à l'achat des modèles premium sur ${DOMAINE}. Payer un modèle vaut acceptation de ces conditions.`,
    sections: [
      { titre: "Ce qui est gratuit", texte: ["Le calcul de paie, les modèles Classique, Épuré, Compact et Administratif, les palettes de couleurs, l'export PDF, l'impression et le mode simulation sont gratuits, sans compte ni abonnement."] },
      { titre: "Ce qui est payant", texte: [`Les modèles premium (Moderne, Prestige, Élégance, Graphique) s'achètent un par un. Chaque modèle coûte ${prix} TTC, payé une seule fois, et s'utilise ensuite sans limite de bulletins. Le prix affiché au moment du paiement fait foi.`] },
      { titre: "Commande et paiement", texte: ["Le paiement se fait par MTN Mobile Money, Orange Money ou carte bancaire, sur la page sécurisée de Notch Pay. Le modèle est débloqué dès que Notch Pay confirme le paiement."] },
      { titre: "Livraison et code de licence", texte: ["Après le paiement, un code de licence s'affiche dans l'éditeur. Il débloque le modèle sur n'importe quel appareil ou navigateur : garde-le. La référence du paiement (bp-…) figurant sur le reçu Notch Pay permet aussi de récupérer la licence.", "La licence est personnelle et n'expire pas. Elle est liée au modèle acheté, pas à un compte."] },
      { titre: "Droit de rétractation et remboursement", texte: ["Un modèle premium est un contenu numérique fourni immédiatement : une fois débloqué, il n'est pas remboursable.", `Si tu as été débité sans que le modèle soit débloqué, ou en cas de double paiement, écris à ${CONTACT.libelle} avec la référence du paiement : nous débloquons le modèle ou te remboursons.`] },
      { titre: "Usage autorisé", texte: ["Le service sert à établir de vrais bulletins de paie pour de vrais salariés, ou à faire des simulations. Il est interdit de l'utiliser pour fabriquer de faux documents (par exemple pour un dossier de visa, de crédit ou de location). Les simulations portent la mention « sans valeur » et ne peuvent pas servir de bulletin."] },
      { titre: "Responsabilité", texte: ["Les calculs sont fournis à titre d'aide. L'employeur vérifie les montants avant de remettre un bulletin. La responsabilité de l'éditeur est limitée au montant payé pour le modèle concerné."] },
      { titre: "Droit applicable", texte: ["Ces conditions relèvent du droit camerounais, notamment la loi n° 2010/021 du 21 décembre 2010 régissant le commerce électronique. En cas de litige, une solution amiable est recherchée d'abord."] },
    ],
  },
  confidentialite: {
    titre: "Politique de confidentialité",
    court: "Confidentialité",
    intro: "En bref : nous ne collectons pas les données de tes bulletins. Elles restent sur ton appareil.",
    sections: [
      { titre: "Données de paie", texte: ["Les informations saisies (entreprise, salariés, salaires) sont enregistrées uniquement dans le stockage local de ton navigateur. Elles ne sont envoyées à aucun serveur. Le PDF est fabriqué sur ton appareil.", "Tu peux les exporter (sauvegarde JSON), les réimporter ou les effacer à tout moment avec « Réinitialiser toutes les données »."] },
      { titre: "Paiement", texte: ["Pour un achat, le numéro Mobile Money ou l'adresse e-mail que tu saisis est transmis à Notch Pay, qui traite le paiement. Notre serveur ne garde ni ce contact ni le détail du paiement : il vérifie seulement auprès de Notch Pay que le paiement est confirmé."] },
      { titre: "Cookies et stockage local", texte: ["Un seul cookie : « langue », qui retient la langue choisie. Le stockage local du navigateur garde tes données de paie, tes licences premium et ton choix de thème. Aucun cookie publicitaire ni de mesure d'audience."] },
      { titre: "Hébergement", texte: ["Le site est servi par Vercel, qui peut journaliser techniquement les visites (adresse IP, page demandée) pour la sécurité et le bon fonctionnement du service."] },
      { titre: "Tes droits", texte: ["Conformément à la loi n° 2024/017 du 23 décembre 2024 relative à la protection des données à caractère personnel au Cameroun, tu peux demander l'accès, la rectification ou l'effacement des données te concernant.", `Comme nous ne conservons pas de données personnelles sur nos serveurs, la plupart de ces droits s'exercent directement dans ton navigateur. Pour toute question : ${CONTACT.libelle}.`] },
    ],
  },
});

const en = (prix: string): Record<IdLegal, DocumentLegal> => ({
  "mentions-legales": {
    titre: "Legal notice",
    court: "Legal notice",
    intro: `Information about the publisher and host of ${DOMAINE}.`,
    sections: [
      { titre: "Publisher", texte: [`${DOMAINE} ("Bulletin de Paie") is published by ${EDITEUR}, an individual based in Cameroon (no registered company).`, `Contact: ${CONTACT.libelle}.`] },
      { titre: "Hosting", texte: ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States (vercel.com)."] },
      { titre: "Payment", texte: ["Payments for premium templates are processed by Notch Pay (notchpay.co). Bulletin de Paie neither receives nor stores any card or Mobile Money account details."] },
      { titre: "Source code and licence", texte: [`The site's code is public under the MIT licence: ${DEPOT}. The Bulli mascot, the logo and the site's texts remain the publisher's property.`] },
      { titre: "Liability", texte: ["Calculations (CNPS, IRPP, CAC, CFC, RAV, TDL) apply the 2026 rates as published by secondary sources. They are provided as an aid: the employer remains responsible for the payslips it issues and must check them before any official use."] },
    ],
  },
  cgv: {
    titre: "Terms of sale",
    court: "Terms of sale",
    intro: `These terms apply to buying premium templates on ${DOMAINE}. Paying for a template means you accept them.`,
    sections: [
      { titre: "What is free", texte: ["Payroll calculation, the Classic, Minimal, Compact and Formal templates, colour palettes, PDF export, printing and simulation mode are free, with no account and no subscription."] },
      { titre: "What is paid", texte: [`Premium templates (Modern, Prestige, Elegance, Graphic) are bought one at a time. Each template costs ${prix}, taxes included, paid once, then used for unlimited payslips. The price shown at payment time applies.`] },
      { titre: "Order and payment", texte: ["Payment is made with MTN Mobile Money, Orange Money or card, on Notch Pay's secure page. The template is unlocked as soon as Notch Pay confirms the payment."] },
      { titre: "Delivery and licence code", texte: ["After payment, a licence code is shown in the editor. It unlocks the template on any device or browser: keep it. The payment reference (bp-…) on the Notch Pay receipt can also recover the licence.", "The licence is personal and does not expire. It is tied to the template bought, not to an account."] },
      { titre: "Withdrawal and refunds", texte: ["A premium template is digital content delivered immediately: once unlocked, it cannot be refunded.", `If you were charged and the template was not unlocked, or charged twice, email ${CONTACT.libelle} with the payment reference: we will unlock it or refund you.`] },
      { titre: "Permitted use", texte: ["The service is for real payslips for real employees, or for simulations. Using it to make false documents (for example for a visa, loan or rental application) is forbidden. Simulations carry a \"sans valeur\" (no value) mark and cannot be used as payslips."] },
      { titre: "Liability", texte: ["Calculations are provided as an aid. The employer checks the amounts before handing over a payslip. The publisher's liability is limited to the amount paid for the template concerned."] },
      { titre: "Governing law", texte: ["These terms are governed by Cameroonian law, including Law No. 2010/021 of 21 December 2010 on electronic commerce. In case of dispute, an amicable solution is sought first."] },
    ],
  },
  confidentialite: {
    titre: "Privacy policy",
    court: "Privacy",
    intro: "In short: we do not collect your payslip data. It stays on your device.",
    sections: [
      { titre: "Payroll data", texte: ["What you enter (company, employees, salaries) is saved only in your browser's local storage. It is never sent to a server. The PDF is generated on your device.", "You can export it (JSON backup), import it again or erase it at any time with \"Reset all data\"."] },
      { titre: "Payment", texte: ["When you buy, the Mobile Money number or email you enter is sent to Notch Pay, which processes the payment. Our server keeps neither that contact nor the payment details: it only checks with Notch Pay that the payment is confirmed."] },
      { titre: "Cookies and local storage", texte: ["One cookie only: \"langue\", which remembers your language. Your browser's local storage keeps your payroll data, premium licences and theme choice. No advertising or analytics cookies."] },
      { titre: "Hosting", texte: ["The site is served by Vercel, which may keep technical logs of visits (IP address, page requested) for security and reliability."] },
      { titre: "Your rights", texte: ["Under Cameroon's Law No. 2024/017 of 23 December 2024 on personal data protection, you can ask to access, correct or erase data about you.", `As we keep no personal data on our servers, most of these rights are exercised directly in your browser. For any question: ${CONTACT.libelle}.`] },
    ],
  },
});

export const documentsLegaux = (langue: Langue, prix: string) => (langue === "en" ? en(prix) : fr(prix));
