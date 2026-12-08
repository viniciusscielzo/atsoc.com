import { Footer } from "../components";
import NetworkBackground from "../network-background";
import s from "./chapters.module.css";

const links = [
  ["Home", "inicio"], ["Serviços", "solucoes"], ["Como funciona", "operacao"],
  ["Diferenciais", "atendimentos"], ["Sobre", "sobre"], ["Contato", "contato"],
];

export default function InstitutionalFooter({ product = false }: { product?: boolean }) {
  const navigation = links.map(([label, id]) => [label, (product ? "/" : "") + "#" + id]);
  return (
    <div className={s.footerFrame}>
      <NetworkBackground contained />
      <Footer navigation={navigation} />
    </div>
  );
}
