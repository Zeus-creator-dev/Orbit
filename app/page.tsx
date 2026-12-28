import Link from "next/link";
import { Button } from "@/app/components/ui/Button";
import { BrandMark } from "@/app/onboarding/components/ui";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-md flex-col items-center text-center py-8">
        <BrandMark className="h-12 w-12" />
        <h1 className="mt-4 text-3xl font-bold text-foreground">
          Welcome to Orbit
        </h1>
        <p className="mt-3 max-w-sm text-sm text-muted-foreground">
          Discover students around the world who share your interests,
          ambitions, and projects.
        </p>
        <div className="mt-6 flex w-full gap-3 justify-center">
          <Button asChild>
            <Link href="/onboarding">Get Started</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/sign-in">Sign In</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}