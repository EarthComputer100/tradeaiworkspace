import ToolPage, { toolMetadata } from "@/app/tools/ToolPage";

export const metadata = toolMetadata("position");

export default function Page() {
  return <ToolPage tool="position" />;
}
