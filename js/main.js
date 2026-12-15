// =========================================
// Hazel Zhang Portfolio - main.js
// 1. Sidebar: the section you are reading turns black
// 2. Sections fade in when they scroll into view
// 3. Click an image to see it bigger (lightbox)
// =========================================

// ---------- 1. Highlight the current section in the sidebar ----------
const sidebarLinks = document.querySelectorAll(".sidebar a[href^='#']");
const sections = document.querySelectorAll(".content section");

if (sidebarLinks.length > 0) {
  function updateSidebar() {
    let current = sections[0].id;
    // the last section whose top has passed 1/3 of the screen is the current one
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top < window.innerHeight / 3) {
        current = section.id;
      }
    });
    sidebarLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", updateSidebar);
  updateSidebar();
}

// ---------- 2. Fade in sections ----------
const revealItems = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target); // only fade in once
    }
  });
}, { threshold: 0.1 });
revealItems.forEach(function (item) { revealObserver.observe(item); });

// ---------- 3. Lightbox ----------
// #change whole part: zoom in/out and drag so small text can be read
const lightbox = document.getElementById("lightbox");

if (lightbox) {
  const stage = lightbox.querySelector(".lb-stage");
  const bigImg = stage.querySelector("img");
  const sizeText = lightbox.querySelector(".lb-size");
  const levels = [0, 1, 1.5, 2]; // 0 = fit the screen, 1 = real size
  let level = 0;

  function showLevel() {
    if (levels[level] === 0) {
      // fit the whole image on the screen
      const fit = Math.min(
        (stage.clientWidth - 80) / bigImg.naturalWidth,
        (stage.clientHeight - 72) / bigImg.naturalHeight,
        1
      );
      bigImg.style.width = bigImg.naturalWidth * fit + "px";
      sizeText.textContent = "Fit";
      stage.classList.remove("zoomed");
    } else {
      bigImg.style.width = bigImg.naturalWidth * levels[level] + "px";
      sizeText.textContent = levels[level] * 100 + "%";
      stage.classList.add("zoomed");
    }
  }

  // open: click any image inside a <figure>
  document.querySelectorAll("figure img").forEach(function (img) {
    img.addEventListener("click", function () {
      level = 0;
      bigImg.onload = showLevel;
      bigImg.src = img.dataset.full || img.src; // #change show the full image if there is one
      bigImg.alt = img.alt;
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden"; // stop the page behind from scrolling
      if (bigImg.complete) showLevel();
    });
  });

  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  // zoom in, keeping the clicked spot under the mouse
  function zoomTo(newLevel, x, y) {
    const oldWidth = bigImg.offsetWidth;
    const rect = bigImg.getBoundingClientRect();
    const px = x === undefined ? 0.5 : (x - rect.left) / rect.width;
    const py = y === undefined ? 0.5 : (y - rect.top) / rect.height;
    level = newLevel;
    showLevel();
    stage.scrollLeft = bigImg.offsetLeft + px * bigImg.offsetWidth - stage.clientWidth / 2;
    stage.scrollTop = bigImg.offsetTop + py * bigImg.offsetHeight - stage.clientHeight / 2;
  }

  lightbox.querySelector(".lb-in").addEventListener("click", function () {
    if (level < levels.length - 1) zoomTo(level + 1);
  });
  lightbox.querySelector(".lb-out").addEventListener("click", function () {
    if (level > 0) zoomTo(level - 1);
  });
  lightbox.querySelector(".lb-close").addEventListener("click", closeLightbox);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });

  // drag to move around a zoomed image
  let dragging = false, moved = false, startX, startY, startLeft, startTop;
  stage.addEventListener("mousedown", function (e) {
    dragging = true; moved = false;
    startX = e.clientX; startY = e.clientY;
    startLeft = stage.scrollLeft; startTop = stage.scrollTop;
    e.preventDefault();
  });
  window.addEventListener("mousemove", function (e) {
    if (!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) { moved = true; stage.classList.add("dragging"); }
    stage.scrollLeft = startLeft - dx;
    stage.scrollTop = startTop - dy;
  });
  window.addEventListener("mouseup", function () {
    dragging = false; stage.classList.remove("dragging");
  });

  // click: on the image = zoom in (back to fit after the last level),
  // on the empty space = close
  stage.addEventListener("click", function (e) {
    if (moved) return; // that was a drag, not a click
    if (e.target === bigImg) {
      zoomTo(level < levels.length - 1 ? level + 1 : 0, e.clientX, e.clientY);
    } else {
      closeLightbox();
    }
  });
}
