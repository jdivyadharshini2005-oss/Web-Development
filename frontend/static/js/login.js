// Login Page JS — CAPTCHA refresh + form handling

document.addEventListener('DOMContentLoaded', function () {

    // Visitor type toggle
    const typeOptions = document.querySelectorAll('.type-option');
    typeOptions.forEach(opt => {
        opt.addEventListener('click', function () {
            typeOptions.forEach(o => o.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Refresh CAPTCHA
    const refreshBtn = document.getElementById('refreshCaptcha');
    const captchaDisplay = document.getElementById('captchaQuestion');

    if (refreshBtn) {
        refreshBtn.addEventListener('click', async function () {
            refreshBtn.classList.add('spinning');
            try {
                const res = await fetch('/api/captcha');
                const data = await res.json();
                captchaDisplay.textContent = data.question;

                // Flash animation
                captchaDisplay.style.transform = 'scale(0.9)';
                captchaDisplay.style.opacity = '0.5';
                setTimeout(() => {
                    captchaDisplay.style.transform = 'scale(1)';
                    captchaDisplay.style.opacity = '1';
                }, 150);

                // Clear the answer field
                document.getElementById('captcha_answer').value = '';
                document.getElementById('captcha_answer').focus();
            } catch (err) {
                console.error('Failed to refresh CAPTCHA');
            } finally {
                setTimeout(() => refreshBtn.classList.remove('spinning'), 600);
            }
        });
    }

    // Form submission — loading state
    const form = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    if (form) {
        form.addEventListener('submit', function () {
            const btnText = loginBtn.querySelector('.btn-text');
            const btnLoader = loginBtn.querySelector('.btn-loader');
            if (btnText && btnLoader) {
                btnText.classList.add('d-none');
                btnLoader.classList.remove('d-none');
            }
            loginBtn.disabled = true;
        });
    }

    // Name field — auto capitalize
    const nameField = document.getElementById('name');
    if (nameField) {
        nameField.addEventListener('input', function () {
            const val = this.value;
            // Capitalize first letter of each word
            this.value = val.replace(/\b\w/g, c => c.toUpperCase());
        });
    }

    // Add transition to captcha display
    if (captchaDisplay) {
        captchaDisplay.style.transition = 'transform 0.15s ease, opacity 0.15s ease';
    }
});
