document.addEventListener("DOMContentLoaded", () => {
  // 1. Click-to-Copy OTP / Verification Code in Registration Email
  const codeBoxes = document.querySelectorAll(".otp-code, .verification-code, .code-box");
  codeBoxes.forEach((box) => {
    box.style.cursor = "pointer";
    box.title = "Click to copy code";
    box.addEventListener("click", async () => {
      const codeText = box.textContent.trim();
      try {
        await navigator.clipboard.writeText(codeText);
        const original = box.textContent;
        box.textContent = "Copied!";
        setTimeout(() => {
          box.textContent = original;
        }, 1500);
      } catch {
        alert(`Verification Code: ${codeText}`);
      }
    });
  });

  // 2. Interactive CTA Buttons inside Email Templates (Browser Preview)
  document.querySelectorAll(".email-btn, .cta-btn, a[href='#']").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const href = btn.getAttribute("href");
      if (!href || href === "#") {
        e.preventDefault();
        const label = btn.textContent.trim().toLowerCase();
        if (label.includes("reset")) {
          window.location.href = "../forgot-password.html";
        } else if (label.includes("login") || label.includes("sign in")) {
          window.location.href = "../login.html";
        } else {
          window.location.href = "../index.html";
        }
      }
    });
  });
});