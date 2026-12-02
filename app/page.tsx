import { Bike } from "lucide-react";
import { LinkButton } from "@/components/common/link-button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Bike className="size-7" />
      </div>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Cycle Bank</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Bicycle-sharing management for village schools — register students and bicycles, issue
          and return via QR scan, and track your programme&apos;s impact.
        </p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-2">
        <LinkButton href="/signup">Create your school&apos;s account</LinkButton>
        <LinkButton href="/login" variant="outline">
          Log in
        </LinkButton>
      </div>
    </div>
  );
}
