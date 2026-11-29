import { useState } from "react";
import { UserRound, AtSign, Mail, LockKeyhole, Pencil, X, CheckCircle2 } from "lucide-react";

import useUpdateProfile from "../hooks/useProfileHook";
import type { ProfileField } from "../Types/ProfileApi.types";

type ProfileData = {
  displayName: string;
  username: string;
  email: string;
};

type EditableField = ProfileField | "email";

type Props = {
  data: ProfileData;
};

const fields = [
  {
    name: "displayName",
    label: "Display Name",
    icon: UserRound,
    editable: true,
  },
  {
    name: "username",
    label: "Username",
    icon: AtSign,
    editable: true,
  },
  {
    name: "email",
    label: "Email Address",
    icon: Mail,
    editable: false,
  },
  {
    name: "password",
    label: "Password",
    icon: LockKeyhole,
    editable: true,
  },
] as const;

const ProfileEditFields = ({ data }: Props) => {
  const [selectedField, setSelectedField] = useState<EditableField | null>(
    null,
  );

  const [value, setValue] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  const {
    updateField,
    isLoading,
    error,
    successMessage,
    clearError,
    clearSuccess,
  } = useUpdateProfile();

  const isPasswordField = selectedField === "password";

  const selectedLabel = fields.find(
    (field) => field.name === selectedField,
  )?.label;

  const displayError = validationError || error;

  const resetForm = () => {
    setValue("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setValidationError("");
    clearError();
  };

  const openEditor = (field: EditableField) => {
    if (field === "email") return;

    resetForm();

    setSelectedField(field);
    setValue(field === "password" ? "" : data[field]);
  };

  const closeEditor = () => {
    if (isLoading) return;

    setSelectedField(null);
    resetForm();
  };

  const validateForm = (): boolean => {
    if (isPasswordField) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        setValidationError("All password fields are required.");
        return false;
      }

      if (newPassword !== confirmPassword) {
        setValidationError("New passwords do not match.");
        return false;
      }

      if (newPassword.length < 8) {
        setValidationError("Password must contain at least 8 characters.");
        return false;
      }

      return true;
    }

    if (!value.trim()) {
      setValidationError("This field cannot be empty.");
      return false;
    }

    if (
      (selectedField === "displayName" || selectedField === "username") &&
      value.trim() === data[selectedField]
    ) {
      setValidationError("No changes detected.");
      return false;
    }

    return true;
  };

  const saveActions = {
    displayName: () =>
      updateField("displayName", {
        displayName: value.trim(),
      }),

    username: () =>
      updateField("username", {
        username: value.trim(),
      }),

    password: () =>
      updateField("password", {
        currentPassword,
        newPassword,
      }),
  };

  const handleSave = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedField) return;

    setValidationError("");
    clearError();

    if (!validateForm()) return;

    if (selectedField === "email") return;

    try {
      await saveActions[selectedField]();
      setSelectedField(null);
      resetForm();
    } catch {
      // The hook already handles and exposes API errors.
    }
  };

  return (
    <>
      {successMessage && (
        <div
          role="status"
          className="fixed right-5 top-5 z-100 flex items-center gap-3 rounded-xl border border-green-200 bg-white px-5 py-4 shadow-lg"
        >
          <div className="flex size-9 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="size-5 text-green-600" />
          </div>

          <div className="flex-1">
            <p className="font-semibold text-gray-900">Success</p>
            <p className="text-sm text-gray-600">{successMessage}</p>
          </div>

          <button
            type="button"
            onClick={clearSuccess}
            aria-label="Dismiss notification"
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>
      )}
      {/* Profile fields */}
      <div className="divide-y divide-gray-200 rounded-2xl border border-gray-400/50">
        {fields.map(({ name, label, icon: Icon, editable }) => (
          <div key={name} className="flex items-center gap-4 p-4">
            <Icon size={22} className="shrink-0 text-gray-500" />

            <div className="min-w-0 flex-1">
              <label className="mb-1 block text-sm text-gray-500">
                {label}
              </label>

              <p className="font-medium wrap-break">
                {name === "password" ? "••••••••••••" : data[name]}
              </p>
            </div>

            <button
              type="button"
              disabled={!editable}
              onClick={() => openEditor(name)}
              className="flex items-center gap-1.5 text-sm font-semibold text-indigo-500 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Pencil size={15} />
              {name === "password" ? "Change" : "Edit"}
            </button>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {selectedField && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeEditor();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2
                id="profile-modal-title"
                className="text-xl font-bold text-gray-900"
              >
                {isPasswordField ? "Change Password" : `Edit ${selectedLabel}`}
              </h2>

              <button
                type="button"
                onClick={closeEditor}
                disabled={isLoading}
                aria-label="Close modal"
                className="text-gray-500 hover:text-gray-900"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {isPasswordField ? (
                <>
                  <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="profile-input"
                  />

                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="profile-input"
                  />

                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="profile-input"
                  />
                </>
              ) : (
                <input
                  type="text"
                  autoComplete="off"
                  autoFocus
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={`Enter new ${selectedLabel}`}
                  className="profile-input"
                />
              )}

              {displayError && (
                <p role="alert" className="text-sm text-red-500">
                  {displayError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={isLoading}
                  className="rounded-xl border border-gray-300 px-4 py-2.5 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfileEditFields;
