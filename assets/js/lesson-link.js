// Use the fixed example path only. Ignore the query string, fragment and draft.
document.querySelectorAll('[data-share]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const link = document.getElementById('public-example');
    const status = button.nextElementSibling;
    const url = new URL(link.pathname, location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Lesson link copied';
    } catch {
      status.textContent = url;
      const range = document.createRange();
      range.selectNodeContents(status);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  });
});
