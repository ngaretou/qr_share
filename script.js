// No need to edit this file
let currentIndex = 0;
let startX = 0;
let endX = 0;
let isLink = false;

function showSlide(index) {
  const slides = document.querySelectorAll(".carousel-cards img");
  if (index >= slides.length) {
    currentIndex = 0;
  } else if (index < 0) {
    currentIndex = slides.length - 1;
  } else {
    currentIndex = index;
  }
  const offset = -currentIndex * 320; // 300 is the width of each image + 20 padding
  document.querySelector(".carousel-cards").style.transform =
    `translateX(${offset}px)`;
}

function nextSlide() {
  showSlide(currentIndex + 1);
}

function prevSlide() {
  showSlide(currentIndex - 1);
}

function handleTouchStart(event) {
  startX = event.touches[0].clientX;
  endX = startX;
  isLink = event.target.tagName.toLowerCase() === "a";
}

function handleTouchMove(event) {
  endX = event.touches[0].clientX;
}

function handleTouchEnd() {
  if (!isLink) {
    if (startX - endX > 50) {
      nextSlide();
    } else if (endX - startX > 50) {
      prevSlide();
    }
  }
}

function handleMouseDown(event) {
  startX = event.clientX;
  endX = startX;
  isLink = event.target.tagName.toLowerCase() === "a";
}

function handleMouseMove(event) {
  endX = event.clientX;
}

function handleMouseUp() {
  if (!isLink) {
    if (startX - endX > 50) {
      nextSlide();
    } else if (endX - startX > 50) {
      prevSlide();
    }
  }
}

function preventImageDrag(event) {
  event.preventDefault();
}

let isDark = false;
let initialized = false;

// Initialize theme
const storedTheme = window.localStorage.getItem("active-theme");
if (storedTheme != null) {
  isDark = storedTheme === "theme-dark";
} else {
  isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
}
initialized = true;

// Apply initial state
const themeIcon = document.getElementById("theme-icon");
// Wait for DOM to be ready if script is loaded in head, but here it is at end of body so element should exist.
// However, standard practice is safe. script.js is at end of body in index.html.
if (themeIcon) {
  if (isDark) {
    document.documentElement.classList.remove("theme-light");
    document.documentElement.classList.add("theme-dark");
    themeIcon.innerText = "mode_night";
    themeIcon.classList.remove("light-icon");
    themeIcon.classList.add("dark-icon");
  } else {
    document.documentElement.classList.remove("theme-dark");
    document.documentElement.classList.add("theme-light");
    themeIcon.innerText = "light_mode";
    themeIcon.classList.remove("dark-icon");
    themeIcon.classList.add("light-icon");
  }
}

function switchTheme() {
  isDark = !isDark;
  const themeClass = isDark ? "theme-dark" : "theme-light";
  document.documentElement.classList.remove("theme-light", "theme-dark");
  document.documentElement.classList.add(themeClass);
  window.localStorage.setItem("active-theme", themeClass);

  const icon = document.getElementById("theme-icon");
  if (icon) {
    if (isDark) {
      icon.innerText = "mode_night";
      icon.classList.remove("light-icon");
      icon.classList.add("dark-icon");
    } else {
      icon.innerText = "light_mode";
      icon.classList.remove("dark-icon");
      icon.classList.add("light-icon");
    }
  }
}

function shareCard(index) {
  const card = cards[index];
  if (navigator.share) {
    navigator
      .share({
        title: card.title,
        text: card.description || card.title,
        url: card.link,
      })
      .catch((error) => console.log("Error sharing", error));
  } else {
    alert("Sharing is not supported on this browser.");
  }
}

function renderCards() {
  const container = document.querySelector(".carousel-cards");

  container.innerHTML = cards
    .map((card, index) => {
      const displayLink =
        card.link.length > 25 ? card.link.slice(0, 25) + "..." : card.link;

      return `
    <div class="card card-spacing">
      <div class="card-image">
        <figure class="image is-square qr-code">
          <img alt="${card.title}" src="${card.image}" />
        </figure>
      </div>
      <div class="card-content">
        <p style="font-size: 16pt;"><a href="${card.link}" target="_blank">${card.title}</a></p>
        <p style="font-size: 12pt;"><a href="${card.link}" target="_blank">${displayLink}</a></p>
      </div>
      <footer class="card-footer">
        <button class="card-footer-item navbutton prev" onClick="prevSlide()">
          <span class="material-icons">navigate_before</span>
        </button>
        <a class="card-footer-item" href="${card.link}" target="_blank">
          <span class="material-icons">launch</span>
        </a>
        <button class="card-footer-item navbutton" onClick="shareCard(${index})">
          <span class="material-icons">share</span>
        </button>
        <button class="card-footer-item navbutton next" onClick="nextSlide()">
          <span class="material-icons">navigate_next</span>
        </button>
      </footer>
    </div>
  `;
    })
    .join("");
}

// App Drawer Menu Logic

function showAbout() {
  hideMenu();

  // is version defined and not 0.0.0?
  const hasVersion = typeof version !== "undefined" && version !== "0.0.0";

  // if so, add it to the version text
  const versionText = hasVersion ? version + "&nbsp;&nbsp;|&nbsp;&nbsp;" : "";

  const aboutContent = `<article class="media">
            <figure class="media-left">
              <span class="material-icons" style="font-size: 48px">
                qr_code
              </span>
            </figure>
            <div class="media-content">
            <strong id="modal-title" class="title is-6">${pageTitle}</strong>
              <div class="content">
                <span class="version">${versionText}
                  <a href="https://github.com/ngaretou/qr_share" target="_blank">Source</a> 
                  <span class="material-icons" style="font-size: 16px">launch</span>
                </span>
              </div>
            </div>
            <div class="media-right">
              <button class="delete" onclick="hideAbout()"></button>
            </div>
          </article>`;

  const modalBody = document.getElementById("about-modal-card-body");
  modalBody.innerHTML = aboutContent;

  const modal = document.getElementById("about-modal");
  modal.classList.add("is-active");
}

function hideAbout() {
  const modal = document.getElementById("about-modal");
  modal.classList.remove("is-active");
}

function showMenu() {
  const drawer = document.getElementById("app-drawer");
  drawer.style.display = "flex";
  // Force reflow to enable transition
  void drawer.offsetWidth;
  drawer.classList.add("is-active");
}

function hideMenu(event) {
  if (event && event.target.id !== "app-drawer") return;
  const drawer = document.getElementById("app-drawer");
  drawer.classList.remove("is-active");
  setTimeout(() => {
    drawer.style.display = "none";
  }, 300); // 300ms matches CSS transition duration
}

function initMenu() {
  const list = document.getElementById("drawer-list");
  if (!list) return;

  list.innerHTML = `
  <li class="app-drawer-icon">
  <span class="material-icons">qr_code</span>
  </li>
  <hr>
  `;

  list.innerHTML += cards
    .map(
      (card, index) => `
    <li>
      <button onclick="showSlide(${index}); hideMenu();">
        ${card.title}
      </button>
    </li>
  `
    )
    .join("");
}

// Initialize Menu
initMenu();

// Initialize the carousel
if (typeof pageTitle !== "undefined") {
  document.title = pageTitle;
}
renderCards();
showSlide(currentIndex);

// Add about button
if (includeAboutButton) {
  const aboutButton = document.createElement("button");
  aboutButton.onclick = showAbout;
  aboutButton.innerHTML = `<span class="material-icons">help</span>`;
  const drawerFooter = document.querySelector(".drawer-footer");
  drawerFooter.appendChild(aboutButton);
}

// Add touch event listeners
const carousel = document.querySelector(".carousel-cards");
carousel.addEventListener("touchstart", handleTouchStart);
carousel.addEventListener("touchmove", handleTouchMove);
carousel.addEventListener("touchend", handleTouchEnd);

// Add mouse event listeners
carousel.addEventListener("mousedown", handleMouseDown);
carousel.addEventListener("mousemove", handleMouseMove);
carousel.addEventListener("mouseup", handleMouseUp);

// Prevent image drag
const images = document.querySelectorAll(".carousel-cards img");
images.forEach((img) => img.addEventListener("dragstart", preventImageDrag));

const modalBackground = document.querySelector(".modal-background");
modalBackground.addEventListener("click", (event) => {
  hideAbout();
});

// Add a keyboard event to close all modals
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideMenu();
    hideAbout();
  }
});

// Prevent flash of unstyled content
function waitForImages() {
  const imgs = Array.from(document.querySelectorAll(".carousel-cards img"));
  return Promise.all(
    imgs.map((img) => {
      if (img.complete) {
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    })
  );
}

function waitForFonts() {
  if (!document.fonts) {
    return Promise.resolve();
  }
  return Promise.allSettled([
    document.fonts.load('24px "Material Icons"'),
    document.fonts.load('16px "Poppins"'),
  ]).then(() => document.fonts.ready);
}

function revealApp() {
  document.documentElement.classList.add("app-ready");
  const loader = document.getElementById("app-loader");
  if (loader) {
    setTimeout(() => loader.remove(), 400);
  }
}

const assetsReady = Promise.resolve(window.__cssReady).then(() =>
  Promise.all([waitForFonts(), waitForImages()])
);

const safetyTimeout = new Promise((resolve) => setTimeout(resolve, 8000));

Promise.race([assetsReady, safetyTimeout]).then(revealApp);
