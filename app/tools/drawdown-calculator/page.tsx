import ToolPage, { toolMetadata } from "@/app/tools/ToolPage";

export const metadata = toolMetadata("drawdown");

export default function Page() {
  return <ToolPage tool="drawdown" />;
}
