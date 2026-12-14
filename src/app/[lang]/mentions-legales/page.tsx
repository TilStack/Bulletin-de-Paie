import { PageLegale, metadataLegale } from "@/components/PageLegale";

export const generateMetadata = ({ params }: PageProps<"/[lang]/mentions-legales">) => metadataLegale(params, "mentions-legales");

export default function Page({ params }: PageProps<"/[lang]/mentions-legales">) {
  return <PageLegale params={params} id="mentions-legales" />;
}
