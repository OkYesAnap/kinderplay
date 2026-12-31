import React from "react";
import { LogIn } from "lucide-react";
import { useAuth } from "./AuthProvider";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function LoginButton() {
  const { session, signIn, signOut } = useAuth();
  const user = session?.user;
  // Derive display name from user_metadata (full_name or name) or fall back to email
  const displayName = (user?.user_metadata?.full_name as string)
    ?? (user?.user_metadata?.name as string)
    ?? user?.email
    ?? "User";

  const handleClick = () => {
    if (user) {
      signOut();
    } else {
      signIn();
    }
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium hover:bg-white/30 transition-all active:scale-95 cursor-pointer text-shadow-[0_0_5px_rgb(0_0_0/1),0_0_15px_rgb(0_0_0/1)]"
      title={user ? `Signed in as ${displayName}` : "Login"}
    >
      {user ? (
        <>
          {/* Avatar circle with initials */}
          <span
            className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 text-white text-xs font-bold shadow-inner"
            title={displayName}
          >
            {getInitials(displayName)}
          </span>
          <span className="hidden sm:inline">{displayName}</span>
          <span className="hidden sm:inline text-xs opacity-70">Logout</span>
        </>
      ) : (
        <>
          <LogIn className="w-5 h-5 drop-shadow-[0_0_5px_rgb(0_0_0/1),0_0_15px_rgb(0_0_0/1)]" />
          <span className="hidden sm:inline">Login</span>
        </>
      )}
    </button>
  );
}
