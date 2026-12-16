import ToolPage, { toolMetadata } from "@/app/tools/ToolPage";

export const metadata = toolMetadata("reward");

export default function Page() {
  return <ToolPage tool="reward" />;
}
