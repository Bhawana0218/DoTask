const toggleButton = document.getElementById('toggle-button');

toggleButton.addEventListener('click', () => {
  const body = document.querySelector('body');
  body.classList.toggle('dark-mode');
});