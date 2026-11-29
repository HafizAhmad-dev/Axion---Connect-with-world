import type { ProfileField, ProfileUpdateRequests } from "../Types/ProfileApi.types";
import { apiFetch } from "../utils/api";

const API_URL = import.meta.env.VITE_API_URL;

const PROFILE_ENDPOINTS: Record<ProfileField, string> = {
  displayName: "/profile/displayname",
  username: "/profile/username",
  password: "/profile/password",
  email: "/profile/email",
};

export const updateProfile = async <T extends ProfileField>(
  field: T,
  body: ProfileUpdateRequests[T]
) => {
  try {
    console.log(`Updating profile field: ${field} with body:`, body);
    const response = await apiFetch(`${API_URL}${PROFILE_ENDPOINTS[field]}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });

    return response;
  } catch (error) {
    // Handle or normalize API er
    // rors here.
    console.log("Error updating profile field:", error);
    throw error;
  }
};