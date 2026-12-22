const form = document.querySelector("#contact-form");
const statusMessage = document.querySelector("#contact-status");

if (form instanceof HTMLFormElement && statusMessage instanceof HTMLElement) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    statusMessage.textContent = "Sending your inquiry…";
    statusMessage.dataset.state = "";
    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = true;
    }

    try {
      const response = await fetch("https://api.murmurbox.online/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Inquiry request failed with status ${response.status}`);
      }

      form.reset();
      statusMessage.textContent = "Thank you. Your inquiry was saved.";
      statusMessage.dataset.state = "success";
    } catch (error) {
      console.error("Could not save inquiry", error);
      statusMessage.textContent = "We couldn’t send your inquiry. Please try again later.";
      statusMessage.dataset.state = "error";
    } finally {
      if (submitButton instanceof HTMLButtonElement) {
        submitButton.disabled = false;
      }
    }
  });
}
