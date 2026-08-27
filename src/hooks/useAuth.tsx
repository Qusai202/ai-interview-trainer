import { createContext, useContext, type ReactNode } from "react";

interface AuthContextType {
  user: null;
  loading: boolean;
  signUp: (..._args: string[]) => Promise<{ error: { message: string } }>;
  signIn: (..._args: string[]) => Promise<{ error: { message: string } }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const guestMessage = { error: { message: "التطبيق يعمل بوضع الضيف المحلي." } };

const guestAuth: AuthContextType = {
  user: null,
  loading: false,
  signUp: async () => guestMessage,
  signIn: async () => guestMessage,
  signOut: async () => undefined,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={guestAuth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext) ?? guestAuth;
}
