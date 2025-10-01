import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { User, getAuth, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebaseConfig"; // Adjust this path
import Api from "@/services/ApiServices";
import { useGlobal } from "./gloabl-context";
import { sendSyncMessage, MessageType } from "@/utils/broadcastChannel";

// Define the shape of the context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  userInfo: any; // Add userInfo to the context
  reloadUser: () => Promise<void>; // Add reloadUser function to the context
}

// Create a context
const AuthContext = createContext<AuthContextType | null>(null);

// Provider Component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null); // State to store userInfo
  const { resetGlobalState } = useGlobal();

  const reloadUser = async () => {
    const authInstance = getAuth();
    if (authInstance.currentUser) {
      await authInstance.currentUser.reload();

      setUser(authInstance.currentUser); // Update state with the latest user data
    }
  };
  useEffect(() => {
    // Listen for Firebase auth changes
    setLoading(true);

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setLoading(true);

      setUser(currentUser);

      if (!currentUser) {
        resetGlobalState();
      }

      setLoading(false);
    });
    return () => unsubscribe();
  }, []);
  return (
    <AuthContext.Provider value={{ user, loading, userInfo, reloadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to access the AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
