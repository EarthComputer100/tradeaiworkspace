import ToolPage, { toolMetadata } from "@/app/tools/ToolPage";

export const metadata = toolMetadata("pip");

export default function Page() {
  return <ToolPage tool="pip" />;
}
