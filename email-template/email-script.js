document.addEventListener("DOMContentLoaded", () => {
  // 1. Click-to-Copy OTP / Verification / Admin Invite Code
  const codeBoxes = document.querySelectorAll(
    ".otp-code, .verification-code, .code-box, .invite-code-value"
  );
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
        alert(`Code: ${codeText}`);
      }
    });
  });

  // 2. Accept Admin Invitation Button (Saves invite code before opening Admin Login)
  const acceptInviteBtn = document.querySelector(".email-cta-btn");
  if (acceptInviteBtn) {
    acceptInviteBtn.addEventListener("click", () => {
      const inviteCodeEl = document.querySelector(".invite-code-value");
      if (inviteCodeEl) {
        localStorage.setItem("examprep_admin_invite_code", inviteCodeEl.textContent.trim());
      }
    });
  }

  // 3. Interactive CTA Buttons inside Other Email Templates (Browser Preview)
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

  // 4. Footer Social Icons Preview Notice
  document.querySelectorAll(".email-footer a, .social-icon").forEach((icon) => {
    icon.addEventListener("click", (e) => {
      const href = icon.getAttribute("href");
      if (href && href.startsWith("#")) {
        e.preventDefault();
        const platform = icon.getAttribute("aria-label") || "Social";
        alert(`Opening ExamPrep NG on ${platform}`);
      }
    });
  });
});