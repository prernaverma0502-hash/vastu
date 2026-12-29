export interface DemoUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferredTradition?: string;
}

export async function sendDemoOtp(
  channel: "email" | "phone",
  identifier: string
): Promise<{ sent: boolean; message: string }> {
  const trimmed = identifier.trim();
  if (channel === "email" && !trimmed.includes("@")) {
    return { sent: false, message: "Enter a valid email address." };
  }
  if (channel === "phone" && trimmed.replace(/\D/g, "").length < 8) {
    return { sent: false, message: "Enter a valid phone number." };
  }
  return {
    sent: true,
    message: `Demo OTP sent to ${trimmed}. Use code 123456.`,
  };
}

export async function verifyDemoOtp(
  channel: "email" | "phone",
  identifier: string,
  otp: string
): Promise<{ success: boolean; user?: DemoUser; message: string }> {
  if (otp.trim() !== "123456") {
    return {
      success: false,
      message: "Invalid OTP. In demo mode, please enter 123456.",
    };
  }

  const trimmed = identifier.trim();
  const email = channel === "email" ? trimmed.toLowerCase() : `guest.${trimmed.replace(/\D/g, "").slice(-4)}@soulandharmony.demo`;
  const phone = channel === "phone" ? trimmed : "";
  const nameFromEmail = email.split("@")[0]?.replace(/[._-]/g, " ") || "Harmony Guest";
  const formattedName = nameFromEmail.replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    success: true,
    user: {
      id: `user-${email}`,
      name: formattedName,
      email,
      phone,
    },
    message: "Signed in successfully.",
  };
}
