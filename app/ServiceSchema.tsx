import { origin } from "./site";

export default function ServiceSchema({ name, path, description }: {
  name: string;
  path: "/" | "/conecta-base";
  description: string;
}) {
  const org = origin + "/#organization";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization", "@id": org, name: "ATSOC", url: origin + "/",
        logo: origin + "/logo-transparent.png",
        telephone: "+5511916060157", email: "comercial@atsoc.com.br",
      },
      {
        "@type": "Service", name, description, url: origin + path,
        provider: { "@id": org },
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
  }} />;
}
