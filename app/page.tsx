export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-12 px-4">
      <h1 className="text-4xl font-bold text-center mb-6">
        Welcome to Orbit
      </h1>
      <p className="text-lg text-center text-muted-foreground mb-8 max-w-md">
        Discover students beyond your immediate surroundings. Find peers with shared interests, ambitions, and projects.
      </p>
      <div className="flex gap-4">
        <a href="/onboarding" className="rounded-md bg-primary px-5 py-3 text-sm font-medium text-background shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          Get Started
        </a>
        <a href="/sign-in" className="rounded-md border px-5 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          Sign In
        </a>
      </div>
    </div>
  );
}