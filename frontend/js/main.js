(function () {
  "use strict";

  // ---------- HANDLE FOTO (menyembunyikan placeholder jika foto diisi) ----------
  const profileImg = document.getElementById("profilePhoto");
  const placeholder = document.getElementById("photoPlaceholder");

  // Fungsi untuk cek dan update placeholder
  function updatePhotoPlaceholder() {
    if (profileImg && placeholder) {
      if (
        profileImg.src &&
        !profileImg.src.endsWith('""') &&
        !profileImg.src.endsWith("#")
      ) {
        // Jika src terisi (bukan empty string)
        placeholder.style.display = "none";
      } else {
        placeholder.style.display = "flex";
      }
    }
  }

  // Panggil saat halaman dimuat
  updatePhotoPlaceholder();

  // Observer jika src berubah secara dinamis (misal: upload nanti)
  if (profileImg) {
    const observer = new MutationObserver(updatePhotoPlaceholder);
    observer.observe(profileImg, {
      attributes: true,
      attributeFilter: ["src"],
    });
  }

  // ---------- TOGGLE MOBILE MENU ----------
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("show");
    });

    // Klik di luar menu untuk menutup (opsional)
    document.addEventListener("click", (e) => {
      if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        navMenu.classList.remove("show");
      }
    });
  }

  // ---------- ANIMATED COUNTERS (stats) ----------
  const counters = document.querySelectorAll(".stat-num");
  let animated = false;

  const animateNumbers = () => {
    counters.forEach((counter) => {
      const target = parseInt(counter.getAttribute("data-target")) || 0;
      const updateCount = () => {
        const current = parseInt(counter.innerText) || 0;
        const increment = Math.ceil(target / 15);
        if (current < target) {
          let next = current + increment;
          if (next > target) next = target;
          counter.innerText =
            next + (counter.innerText.includes("+") ? "+" : "");
          setTimeout(updateCount, 30);
        } else {
          counter.innerText =
            target + (counter.innerText.includes("+") ? "+" : "");
        }
      };
      updateCount();
    });
  };

  const statsSection = document.querySelector(".stats");
  const observerStats = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          animateNumbers();
        }
      });
    },
    { threshold: 0.3 },
  );

  if (statsSection) observerStats.observe(statsSection);

  // fallback jika stats sudah terlihat
  setTimeout(() => {
    if (
      !animated &&
      statsSection &&
      statsSection.getBoundingClientRect().top < window.innerHeight * 0.7
    ) {
      animated = true;
      animateNumbers();
    }
  }, 800);

  // ---------- CANVAS PARTICLES (dynamic background) ----------
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  let width, height;
  let particles = [];

  function initParticles() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particleCount = Math.min(
      70,
      Math.floor((width * height) / 9000),
    );
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.5 + 1.2,
        speedX: (Math.random() - 0.5) * 0.45,
        speedY: (Math.random() - 0.5) * 0.2,
        color: `rgba(${140 + Math.floor(70 * Math.random())}, ${180 + Math.floor(70 * Math.random())}, 255, ${Math.random() * 0.4 + 0.1})`,
      });
    }
  }

  function drawParticles() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(100, 170, 255, ${0.15 * (1 - distance / 120)})`;
          ctx.lineWidth = 1;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowColor = "#79c0ff";
      ctx.shadowBlur = 9;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    particles.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;
    });

    requestAnimationFrame(drawParticles);
  }

  window.addEventListener("resize", () => {
    initParticles();
  });

  initParticles();
  drawParticles();

  // efek hover pada photo frame
  const photoFrame = document.querySelector(".photo-frame");
  if (photoFrame) {
    document.addEventListener("mousemove", (e) => {
      const xAxis = (window.innerWidth / 2 - e.pageX) / 45;
      const yAxis = (window.innerHeight / 2 - e.pageY) / 45;
      photoFrame.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg) perspective(500px)`;
    });

    // reset saat mouse keluar window
    document.addEventListener("mouseleave", () => {
      photoFrame.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }
})();
const API_BASE = window.location.origin;
const projectGrid = document.getElementById("projectGrid");

async function loadProjects() {
  try {
    const res = await fetch(`${API_BASE}/api/projects`);
    const json = await res.json();

    if (!json.success || !json.data) {
      projectGrid.innerHTML =
        "<p style='color:#888'>No projects found.</p>";
      return;
    }

    projectGrid.innerHTML = json.data.map(renderProjectCard).join("");
  } catch (err) {
    console.error(err);
    projectGrid.innerHTML =
      "<p style='color:#ff6b6b'>Failed to load projects.</p>";
  }
}

function renderProjectCard(project) {
  const mediaUrl = project.media_path
    ? API_BASE + project.media_path
    : "";

  let mediaHtml = "";
  if (project.media_type === "image") {
    mediaHtml = `<img src="${mediaUrl}" style="width:100%;border-radius:16px;margin-bottom:1rem;">`;
  } else if (project.media_type === "video") {
    mediaHtml = `<video src="${mediaUrl}" controls style="width:100%;border-radius:16px;margin-bottom:1rem;"></video>`;
  } else if (project.media_type === "audio") {
    mediaHtml = `<audio src="${mediaUrl}" controls style="width:100%;margin-bottom:1rem;"></audio>`;
  }

  return `
<div class="project-card">
${mediaHtml}
<h3>${escapeHtml(project.title)}</h3>
<p>${escapeHtml(project.description || "")}</p>
<div class="chip-list">
  <span class="chip">${project.media_type}</span>
</div>
</div>
`;
}

function escapeHtml(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", loadProjects);
