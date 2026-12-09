import JsonLd from "@/components/JsonLd";
import { profileSchema } from "@/lib/seo";
import Site from "@/components/Site";

export default function Page() {
  return <>
    <JsonLd data={profileSchema} />
    <Site />
  </>;
}
