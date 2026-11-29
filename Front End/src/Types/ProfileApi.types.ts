export type ProfileUpdateRequests = {
  displayName: {
    displayName: string;
  };
  username: {
    username: string;
  };
  password: {
    currentPassword: string;
    newPassword: string;
  };
  email: {
    email: string;
  };
};

export type ProfileField = keyof ProfileUpdateRequests;