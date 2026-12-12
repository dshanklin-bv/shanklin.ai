  document.querySelectorAll('[data-copy]').forEach(function(button){
    button.hidden = false;
    button.addEventListener('click', async function(){
      const prompt = document.getElementById(button.dataset.copy);
      const status = button.nextElementSibling;
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(prompt.textContent.trim());
        status.textContent = 'Copied';
      } catch (error) {

        const details = prompt.closest('details');
        if (details) details.open = true;
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(prompt);
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Text selected. Use your device’s Copy command.';
      }
    });
  });
