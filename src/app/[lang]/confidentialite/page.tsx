import { PageLegale, metadataLegale } from "@/components/PageLegale";

export const generateMetadata = ({ params }: PageProps<"/[lang]/confidentialite">) => metadataLegale(params, "confidentialite");

export default function Page({ params }: PageProps<"/[lang]/confidentialite">) {
  return <PageLegale params={params} id="confidentialite" />;
}
