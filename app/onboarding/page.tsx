export default function OnboardingPage() {
  return (
    <div className="w-full max-w-md mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">Join Orbit</h1>
      <p className="text-muted-foreground mb-8">
        Let's get to know you. You can skip any step and return later.
      </p>
      {/* Wizard placeholder - will be fully implemented in Stage 4 */}
      <div className="text-center py-12">
        <p className="text-muted-foreground">Onboarding wizard coming soon...</p>
        <a href="/" className="mt-4 inline-block text-primary hover:underline">
          ← Back to home
        </a>
      </div>
    </div>
  );
}