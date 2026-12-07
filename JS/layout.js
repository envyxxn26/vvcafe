/* Shared header and footer, injected into every page. */
(function () {
  const page = location.pathname.split('/').pop();
  const current = (file) => (page === file ? ' aria-current="page"' : '');

  const templates = {
    header: `
      <header class="site-header">
        <a class="brand" href="index.html#top" aria-label="V&amp;V Cafe home">
          <img class="logo" src="../assets/logo.png" alt="V&amp;V Cafe logo" width="44" height="44">
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="nav">Menu</button>
        <nav id="nav" class="nav">
          <a href="index.html#top">Home</a>
          <a href="about.html"${current('about.html')}>About</a>
          <a href="menu.html"${current('menu.html')}>Menu</a>
          <a href="testimonials.html"${current('testimonials.html')}>Testimonials</a>
          <a href="booking.html"${current('booking.html')}>Book an Event</a>
          <div class="auth" id="auth"></div>
          <a class="btn btn-small" href="ordernow.html"${current('ordernow.html')}>Order Now</a>
        </nav>
      </header>`,
    footer: `
      <footer class="site-footer">
        <div class="footer-grid">
          <section class="footer-col footer-brand" aria-label="V&amp;V Cafe">
            <a href="index.html#top" aria-label="V&amp;V Cafe home">
              <img class="footer-logo" src="../assets/logo.png" alt="V&amp;V Cafe logo" width="180" height="180">
            </a>
            <p>A cafe &amp; bar experience, tailored to you. Mobile cafe and bar services for weddings, birthdays, corporate events and more.</p>
          </section>
          <nav class="footer-col" aria-label="Footer">
            <h2 class="footer-title">Navigation</h2>
            <ul class="footer-links">
              <li><a href="index.html#top">Home</a></li>
              <li><a href="about.html">About</a></li>
              <li><a href="menu.html">Menu</a></li>
              <li><a href="testimonials.html">Testimonials</a></li>
              <li><a href="ordernow.html">Order Now</a></li>
              <li><a href="booking.html">Book an Event</a></li>
              <li><a href="about.html#visit">Contact &amp; Hours</a></li>
            </ul>
          </nav>
          <section class="footer-col" aria-labelledby="inquiry-title">
            <h2 class="footer-title" id="inquiry-title">Inquiry</h2>
            <form class="inquiry-form" id="inquiry-form" novalidate>
              <label class="sr-only" for="inquiry-email">Your email</label>
              <input type="email" id="inquiry-email" name="email" placeholder="Your email" autocomplete="email" required aria-describedby="inquiry-status">
              <label class="sr-only" for="inquiry-message">Your message</label>
              <textarea id="inquiry-message" name="message" rows="4" placeholder="Your message" required aria-describedby="inquiry-status"></textarea>
              <button class="btn btn-small" type="submit">Send inquiry</button>
              <p class="inquiry-status" id="inquiry-status" role="status" aria-live="polite"></p>
            </form>
          </section>
        </div>
        <p class="footer-legal">&copy; ${new Date().getFullYear()} V&amp;V Cafe. Please drink responsibly. Must be of legal drinking age to order alcohol.</p>
      </footer>`
  };

  // Swap each placeholder for the real element so the sticky header keeps working.
  document.querySelectorAll('[data-include]').forEach((slot) => {
    slot.insertAdjacentHTML('beforebegin', templates[slot.dataset.include].trim());
    slot.remove();
  });
})();
