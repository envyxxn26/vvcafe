/* Shared header and footer, injected into every page. */
(function () {
  const page = location.pathname.split('/').pop();
  const current = (file) => (page === file ? ' aria-current="page"' : '');

  const templates = {
    header: `
      <header class="site-header">
        <a class="brand" href="index.html#top" aria-label="V&amp;V Cafe home">
          <img class="logo" src="../assets/logo.png" alt="V&amp;V Cafe logo" width="104" height="64">
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="nav">Menu</button>
        <nav id="nav" class="nav">
          <a href="index.html#top">Home</a>
          <a href="about.html"${current('about.html')}>About</a>
          <a href="menu.html"${current('menu.html')}>Menu</a>
          <a href="booking.html"${current('booking.html')}>Book an Event</a>
          <a class="btn btn-small nav-cta" href="ordernow.html"${current('ordernow.html')}>Order Now</a>
          <div class="auth" id="auth"></div>
        </nav>
      </header>`,
    footer: `
      <footer class="site-footer">
        <div class="footer-grid">
          <section class="footer-col footer-brand" aria-label="V&amp;V Cafe">
            <a href="index.html#top" aria-label="V&amp;V Cafe home">
              <img class="footer-logo" src="../assets/logo.png" alt="V&amp;V Cafe logo" width="180" height="180">
            </a>
            <p>A cafe &amp; bar experience, tailored to you. Mobile cafe and bar services for weddings,
              birthdays, corporate events and more.</p>
            <nav class="footer-social" aria-label="Social media">
              <a href="https://www.facebook.com/VVCafeCoffeeandcocktails/" target="_blank"
                rel="noopener noreferrer" aria-label="V&amp;V Cafe on Facebook">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H8.08V12h2.36V9.8c0-2.33 1.39-3.62 3.52-3.62 1.02 0 2.08.18 2.08.18v2.29h-1.17c-1.15 0-1.51.71-1.51 1.44V12h2.57l-.41 2.89h-2.16v6.99A10 10 0 0 0 22 12Z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/vvcafe.ph/" target="_blank"
                rel="noopener noreferrer" aria-label="V&amp;V Cafe on Instagram">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" fill="none"
                    stroke="currentColor" stroke-width="2"/>
                  <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/>
                  <circle cx="18" cy="6" r="1" fill="currentColor"/>
                </svg>
              </a>
            </nav>
          </section>
          <nav class="footer-col" aria-label="Footer">
            <h2 class="footer-title">Navigation</h2>
            <ul class="footer-links">
              <li><a href="index.html#top">Home</a></li>
              <li><a href="about.html">About</a></li>
              <li><a href="menu.html">Menu</a></li>
              <li><a href="about.html#visit">Contact &amp; Hours</a></li>
            </ul>
          </nav>
          <section class="footer-col" aria-labelledby="contact-title">
            <h2 class="footer-title" id="contact-title">Contact</h2>
            <address class="footer-contact">
              <p>24th Floor, PSE Tower, 5th Avenue corner 28th Street,<br>
                BGC 1634, Taguig</p>
              <a href="tel:+639496481165">+63 949 648 1165</a>
              <a href="mailto:vvcafeph@gmail.com">vvcafeph@gmail.com</a>
            </address>
          </section>
          <section class="footer-col" aria-labelledby="inquiry-title">
            <h2 class="footer-title" id="inquiry-title">Inquiry</h2>
            <form class="inquiry-form" id="inquiry-form" novalidate>
              <label class="sr-only" for="inquiry-email">Your email</label>
              <input type="email" id="inquiry-email" name="email" placeholder="Your email"
                autocomplete="email" required aria-describedby="inquiry-status">
              <label class="sr-only" for="inquiry-message">Your message</label>
              <textarea id="inquiry-message" name="message" rows="4" placeholder="Your message"
                required aria-describedby="inquiry-status"></textarea>
              <button class="btn btn-small" type="submit">Send inquiry</button>
              <p class="inquiry-status" id="inquiry-status" role="status" aria-live="polite"></p>
            </form>
          </section>
        </div>
        <p class="footer-legal">&copy; ${new Date().getFullYear()} V&amp;V Cafe. Please drink responsibly.
          Must be of legal drinking age to order alcohol.</p>
      </footer>`
  };

  // Swap each placeholder for the real element so the sticky header keeps working.
  document.querySelectorAll('[data-include]').forEach((slot) => {
    slot.insertAdjacentHTML('beforebegin', templates[slot.dataset.include].trim());
    slot.remove();
  });
})();
