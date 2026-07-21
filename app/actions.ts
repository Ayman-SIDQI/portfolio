"use server";

export async function sendEmailAction(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const message = formData.get("message") as string;

  if (!name || !email || !message) {
    return { error: "Missing required fields" };
  }

  // Ensure you add RESEND_API_KEY to your .env.local file
  const resendApiKey = process.env.RESEND_API_KEY;
  
  if (!resendApiKey) {
    console.warn("RESEND_API_KEY is not set. Mocking email submission.");
    console.log(`[MOCK EMAIL] From: ${name} <${email}>\nMessage: ${message}`);
    return { success: true, mocked: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "Portfolio Contact <contact@aymansidqi.org>", // Change to verified domain
        to: ["sidqi.ayman.96@gmail.com"],
        subject: `New Contact Form Submission from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.error(errorData);
      return { error: errorData.message || "Failed to send email" };
    }

    return { success: true };
  } catch (err: any) {
    console.error(err);
    return { error: err.message || "Failed to send email" };
  }
}
