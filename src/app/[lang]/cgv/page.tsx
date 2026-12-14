import { PageLegale, metadataLegale } from "@/components/PageLegale";

export const generateMetadata = ({ params }: PageProps<"/[lang]/cgv">) => metadataLegale(params, "cgv");

export default function Page({ params }: PageProps<"/[lang]/cgv">) {
  return <PageLegale params={params} id="cgv" />;
}
