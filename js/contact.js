const contactForm = document.querySelector(".contact-form");

if (contactForm instanceof HTMLFormElement) {
    const feedback = document.querySelector("#contact-form-feedback");
    const nameField = document.querySelector("#contact-name");
    const detailsField = document.querySelector("#contact-details");
    const projectTypeField = document.querySelector("#contact-project-type");

    const messages = {
        en: {
            invalid: "Please review the highlighted fields and complete all required information.",
            name: "Please enter your full name.",
            details: "Please provide at least 10 characters about your project.",
            emailDraft: "Your email application should open with a pre-filled draft. Review it and press Send there; this website has not sent your message."
        },
        id: {
            invalid: "Periksa kembali kolom yang ditandai dan lengkapi semua informasi wajib.",
            name: "Silakan masukkan nama lengkap Anda.",
            details: "Jelaskan proyek Anda setidaknya dalam 10 karakter.",
            emailDraft: "Aplikasi email Anda seharusnya terbuka dengan draf yang sudah terisi. Periksa lalu tekan Kirim di aplikasi tersebut; pesan belum dikirim oleh situs ini."
        }
    };

    function currentMessages() {
        return messages[document.documentElement.lang] || messages.en;
    }

    function validateName() {
        nameField.setCustomValidity(nameField.value.trim().length < 2 ? currentMessages().name : "");
    }

    function validateDetails() {
        detailsField.setCustomValidity(detailsField.value.trim().length < 10 ? currentMessages().details : "");
    }

    nameField.addEventListener("input", validateName);
    detailsField.addEventListener("input", validateDetails);

    contactForm.addEventListener("input", () => {
        feedback.textContent = "";
    });

    contactForm.addEventListener("invalid", () => {
        feedback.textContent = currentMessages().invalid;
    }, true);

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        validateName();
        validateDetails();

        if (!contactForm.reportValidity()) {
            feedback.textContent = currentMessages().invalid;
            return;
        }

        const formData = new FormData(contactForm);
        const name = String(formData.get("name")).trim();
        const email = String(formData.get("email")).trim();
        const projectType = String(formData.get("projectType"));
        const projectDetails = String(formData.get("projectDetails")).trim();
        const subject = `Project inquiry: ${projectType}`;
        const body = [
            `Name: ${name}`,
            `Email: ${email}`,
            `Project type: ${projectType}`,
            "",
            "Project details:",
            projectDetails
        ].join("\n");
        const mailto = `mailto:aarvnbrian04@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        feedback.textContent = currentMessages().emailDraft;
        window.location.href = mailto;
    });
}
