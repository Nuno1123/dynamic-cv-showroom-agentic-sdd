import { cvData } from "@/data";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";

export default function Home() {
  return <PortfolioShell cvData={cvData} />;
}
