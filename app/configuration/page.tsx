import type { Metadata } from "next";
import { Editor } from "@/components/admin/editor";
import { PasscodeGate } from "@/components/admin/passcode-gate";
import { configurationError, isAuthenticated } from "@/lib/admin/auth";
import { defaultContent } from "@/lib/content/defaults";
import { loadLiveContent } from "@/lib/content/store";

export const metadata: Metadata = {
  title: "Site editor",
  robots: { index: false, follow: false, nocache: true },
};

// Always reflects the latest saved content and session state.
export const dynamic = "force-dynamic";

export default async function ConfigurationPage() {
  if (!(await isAuthenticated())) {
    return <PasscodeGate setupError={configurationError()} />;
  }
  const { content, status } = await loadLiveContent();
  return <Editor initialContent={content} defaults={defaultContent} storage={status} />;
}
