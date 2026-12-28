import { createClient } from "@/lib/supabase/server";

// For server actions: the caller must be signed in and have a profile whose
// role is not "viewer", the same rule the admin dashboard layout applies.
export async function requireAdmin(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; userId: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized: Please sign in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role === "viewer") {
    throw new Error("Unauthorized: Your account does not have admin access");
  }

  return { supabase, userId: user.id };
}

export function sanitizeError(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message;
    if (message.includes("duplicate key") || message.includes("unique constraint")) {
      return "This item already exists.";
    }
    if (message.includes("foreign key") || message.includes("not found")) {
      return "Referenced item not found.";
    }
    if (message.includes("permission denied") || message.includes("policy")) {
      return "You don't have permission to perform this action.";
    }
  }
  console.error("Server action error:", error);
  return "An error occurred. Please try again.";
}