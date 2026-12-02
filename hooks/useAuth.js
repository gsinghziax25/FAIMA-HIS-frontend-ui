import { useSelector, useDispatch } from "react-redux";
import { logout } from "@/features/slices/authSlice";
import { getCurrentUser } from "@/utils/buildPayloadMeta";

export const useAuth = () => {
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth);

  const handleLogout = async () => {
    dispatch(logout()); // Clears redux + localStorage
  };

  return {
    ...authState,
    logout: handleLogout,
  };
};

export const getAuthContext = () => {
  try {
    const user = getCurrentUser();
    const raw =
      typeof window !== "undefined" ? localStorage.getItem("hisuser") : null;
    const parsed = raw ? JSON.parse(raw) : null;
    const token = parsed
      ? parsed?.userData?.access ||
        parsed?.access ||
        parsed?.userData?.token ||
        parsed?.token
      : null;

    return {
      userId: user?.id,
      tenantId: user?.tenantId || null,
      entityId: user?.selectedEntityId || null,
      accessToken: token,
      role: user?.role,
      providerMasterId: user?.providerMasterId || null
    };
  } catch (error) {
    console.error("Failed to parse hisuser:", error);
    return {};
  }
};
