
document.addEventListener('DOMContentLoaded', function() {
  // Create animated stars
  createStars();
  
  function createStars() {
    const starsContainer = document.getElementById('stars');
    const numberOfStars = 200;
    
    // Create regular stars
    for (let i = 0; i < numberOfStars; i++) {
      const star = document.createElement('div');
      star.className = `star ${['small', 'medium', 'large'][Math.floor(Math.random() * 3)]}`;
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 100 + '%';
      star.style.animationDelay = Math.random() * 3 + 's';
      star.style.animationDuration = (Math.random() * 3 + 2) + 's';
      starsContainer.appendChild(star);
    }
    
    // Create shooting stars
    setInterval(() => {
      if (Math.random() < 0.3) {
        const shootingStar = document.createElement('div');
        shootingStar.className = 'shooting-star';
        shootingStar.style.left = Math.random() * 50 + '%';
        shootingStar.style.top = Math.random() * 50 + '%';
        shootingStar.style.width = (Math.random() * 100 + 50) + 'px';
        shootingStar.style.animationDuration = (Math.random() * 2 + 1) + 's';
        starsContainer.appendChild(shootingStar);
        
        setTimeout(() => {
          if (shootingStar.parentNode) {
            shootingStar.parentNode.removeChild(shootingStar);
          }
        }, 3000);
      }
    }, 2000);
  }
  const proxyForm = document.getElementById('proxyForm');
  const urlInput = document.getElementById('urlInput');
  const proxyFrame = document.getElementById('proxyFrame');
