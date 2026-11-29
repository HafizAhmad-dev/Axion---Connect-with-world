import type {
  ProfileField,
  ProfileUpdateRequests,
} from "../Types/ProfileApi.types";
import { useState } from "react";

import { updateProfile } from "../services/profile.service";
import { isAxiosError } from "axios";
import { useDispatch } from "react-redux";
import { updateUser } from "../Store/Slices/UserSlice";

export type ProfileUpdateResponse =
  | {
      success: boolean;
      message: string;
      token: string;
    }
  | {
      success: boolean;
      message: string;
      user: {
        displayName?: string;
        username?: string;
        email?: string;
      };
    };

const useUpdateProfile = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const dispatch = useDispatch();

  const updateField = async <T extends ProfileField>(
    field: T,
    body: ProfileUpdateRequests[T],
  ): Promise<ProfileUpdateResponse> => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccessMessage(null);

      const response = await updateProfile(field, body);
      const data = response.data as ProfileUpdateResponse;

      if (
        "user" in data &&
        (field === "displayName" || field === "username" || field === "email")
      ) {
        const key = field as keyof typeof data.user;
        const value = data.user[key];

        if (value !== undefined) {
          dispatch(updateUser({ [key]: value }));
        }
      }

      if (field === "password" && "token" in data) {
        localStorage.setItem("token", data.token);
      }

      setSuccessMessage(data.message || "Profile updated successfully.");

      return data;
    } catch (error) {
      const errorMessage = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
          ? error.message
          : "Unable to update profile. Please try again.";

      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    updateField,
    isLoading,
    error,
    successMessage,
    clearError: () => setError(null),
    clearSuccess: () => setSuccessMessage(null),
  };
};

export default useUpdateProfile;
