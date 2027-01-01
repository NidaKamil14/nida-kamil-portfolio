const emailField = document.querySelector('#professional-email');
const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
const email = emailField.textContent.trim();
let copyTimeout;

if (email) {
  copyButton.disabled = false;
  copyButton.addEventListener('click', async () => {
    window.clearTimeout(copyTimeout);
    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = 'Email copied.';
      copyTimeout = window.setTimeout(() => { copyStatus.textContent = ''; }, 3000);
    } catch {
      // Clipboard permissions can be restricted in some embedded previews.
      const range = document.createRange();
      range.selectNodeContents(emailField);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copyStatus.textContent = 'Email selected for manual copying.';
    }
  });
}
