import { useState, useEffect, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import axios from "axios";
import { setUser } from "../Store/Slices/UserSlice";
import { apiFetch } from "../utils/api";
import type {
  FormState,
  PasswordValidation,
  FieldErrors,
  GeneralError,
  RegisterApiResponse,
} from "../Types/Register.types";
import type { UserType } from "../Types/User.type";

const API_URL = import.meta.env.VITE_API_URL;

export const useRegister = () => {
  const [form, setForm] = useState<FormState>({
    username: "",
    displayName: "",
    emailLocal: "",
    emailDomain: "gmail.com",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<GeneralError | null>(null);
  const [passwordValidation, setPasswordValidation] = useState<PasswordValidation>({
    minLength: false,
    hasNumber: false,
    hasSymbol: false,
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const p = form.password;
    setPasswordValidation({
      minLength: p.length >= 8,
      hasNumber: /\d/.test(p),
      hasSymbol: /[!@#$%^&*(),.?":{}|<>]/.test(p),
    });
  }, [form.password]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (fieldErrors[name as keyof FieldErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setFieldErrors({});
    setGeneralError(null);

    const { minLength, hasNumber, hasSymbol } = passwordValidation;
    if (!minLength || !hasNumber || !hasSymbol) {
      setFieldErrors({ password: "Password does not meet requirements" });
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        username: form.username,
        displayName: form.displayName || form.username,
        email: `${form.emailLocal}@${form.emailDomain}`,
        password: form.password,
    };

      const res = await apiFetch<RegisterApiResponse>(`${API_URL}/auth/register`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
     
      localStorage.setItem("token", res.data.token);
      const userRes = await apiFetch<UserType>(`${API_URL}/auth/me`);
      dispatch(setUser(userRes.data));
      navigate("/");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const { status, data } = error.response;
        if (status === 404) {
          setGeneralError({ code: 404, message: data?.message || "Service unavailable." });
        } else if (status === 400 && data.errors) {
          setFieldErrors(data.errors);
        } else {
          setGeneralError({ code: status, message: data?.message || "Registration failed." });
        }
      } else if (axios.isAxiosError(error) && error.request) {
        setGeneralError({ code: null, message: "Cannot connect to server. Check your connection." });
      } else {
        setGeneralError({ code: null, message: "Something went wrong. Please try again." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    form,
    showPassword,
    isLoading,
    focusedField,
    passwordValidation,
    fieldErrors,
    generalError,
    setShowPassword,
    setFocusedField,
    handleChange,
    handleSubmit,
  };
};