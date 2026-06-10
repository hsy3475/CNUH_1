/* ===요소를 찾지 못하는 문제 방지===*/
document.addEventListener("DOMContentLoaded", function () {
  /* ===== 스크롤 시 섹션 페이드인 애니메이션 (IntersectionObserver) ===== */
  const fadeTargets = document.querySelectorAll(
    ".news-section, .story-section, .center-section, .dept-section, .mid-banner, .pr-section, .app-info-section",
  );

  /* =============== 메인 배너 슬라이더 =============== */
  (function () {
    const slides = document.querySelectorAll(".main-banner__slide");
    const fill = document.getElementById("bannerFill");
    const curEl = document.getElementById("bannerCur");
    const total = slides.length; /* ✅ 자동으로 개수 계산 */
    let idx = 0,
      timer;

    /* 슬라이드 이동 */
    function go(n) {
      /* 비활성 슬라이드 애니메이션 초기화 */
      const prevTitle = slides[idx].querySelector(".main-banner__title");
      const prevSub = slides[idx].querySelector(".main-banner__sub");
      if (prevTitle) prevTitle.style.animation = "none";
      if (prevSub) prevSub.style.animation = "none";

      slides[idx].classList.remove("is-active");
      idx = (n + total) % total;
      slides[idx].classList.add("is-active");
      fill.style.width = ((idx + 1) / total) * 100 + "%";
      curEl.textContent = idx + 1;

      /* 활성 슬라이드 애니메이션 재실행 (reflow 트릭) */
      const activeTitle = slides[idx].querySelector(".main-banner__title");
      const activeSub = slides[idx].querySelector(".main-banner__sub");
      if (activeTitle) {
        void activeTitle.offsetWidth; /* ✅ reflow - 애니메이션 리셋 */
        activeTitle.style.animation = "";
      }
      if (activeSub) {
        void activeSub.offsetWidth; /* ✅ reflow - 애니메이션 리셋 */
        activeSub.style.animation = "";
      }
    }

    /* 자동 재생 - ✅ 임시 중단 */
    function start() {
      /* timer = setInterval(() => go(idx + 1), 6000); */
    }
    function reset() {
      clearInterval(timer);
      start();
    }

    document.getElementById("bannerPrev").addEventListener("click", () => {
      go(idx - 1);
      reset();
    });
    document.getElementById("bannerNext").addEventListener("click", () => {
      go(idx + 1);
      reset();
    });

    /* ✅ 모든 슬라이드 한꺼번에 표시 */
    slides.forEach((slide) => {
      slide.classList.add("is-active");
      slide.style.position = "relative";
      slide.style.opacity = "1";
    });

    start();
  })();

  const fadeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (true) return; /* ✅ 임시 - 스크롤 페이드 효과 전체 중단 */

        if (entry.isIntersecting) {
          /* 보이면 페이드인 */
          entry.target.classList.add("section--visible");

          /* ===== story-section 진입 시 획 쓰기 + 슬라이드업 트리거 ===== */
          if (entry.target.classList.contains("story-section")) {
            const label = entry.target.querySelector(".story-section__label");
            const storyText = entry.target.querySelector(".story-svg__text");
            const storyFill =
              entry.target.querySelector(
                ".story-svg__fill",
              ); /* 그라디언트 레이어 */

            /* CHUNGNAM 슬라이드업 */
            if (label) label.classList.add("label--visible");

            /* Story 획 쓰기 효과 */
            if (storyText) {
              storyText.classList.remove("text--draw"); /* 재실행 대비 리셋 */
              void storyText.offsetWidth; /* reflow 강제 */
              storyText.classList.add("text--draw");
            }

            /* 그라디언트 fill 페이드인 */
            if (storyFill) {
              storyFill.classList.remove(
                "fill--visible",
              ); /* 재실행 대비 리셋 */
              void storyFill.offsetWidth; /* reflow 강제 */
              storyFill.classList.add("fill--visible");
            }
          }
        } else {
          /* 뷰포트 밖으로 나가면 다시 숨김 → 내렸다 올려도 재실행 */
          entry.target.classList.remove("section--visible");

          /* ===== story-section 벗어나면 애니메이션 리셋 ===== */
          if (entry.target.classList.contains("story-section")) {
            const label = entry.target.querySelector(".story-section__label");
            const storyText = entry.target.querySelector(".story-svg__text");
            const storyFill =
              entry.target.querySelector(
                ".story-svg__fill",
              ); /* 그라디언트 레이어 */

            if (label) label.classList.remove("label--visible");
            if (storyText) storyText.classList.remove("text--draw");
            if (storyFill)
              storyFill.classList.remove("fill--visible"); /* 리셋 */
          }
        }
      });
    },
    { threshold: 0.08 } /* 8% 보이면 트리거 */,
  );

  fadeTargets.forEach((el) => {
    el.classList.add("section--visible"); /* ✅ 임시 - 전부 바로 표시 */
    /* fadeObserver.observe(el); */ /* ✅ 임시 비활성화 */
  });

  /* ===== story-section 애니메이션 전부 즉시 활성화 ===== */
  const storySection = document.querySelector(".story-section");
  if (storySection) {
    const label = storySection.querySelector(".story-section__label");
    const storyText = storySection.querySelector(".story-svg__text");
    const storyFill =
      storySection.querySelector(".story-svg__fill"); /* 그라디언트 레이어 */
    if (label) label.classList.add("label--visible"); /* ✅ 임시 즉시 표시 */
    if (storyText)
      storyText.classList.add("text--draw"); /* ✅ 임시 즉시 표시 */
    if (storyFill)
      storyFill.classList.add("fill--visible"); /* ✅ 임시 즉시 표시 */
  }

  /* ==========팝업 배너 - 오늘 하루 그만 보기 ============= */
  const popupOverlay = document.getElementById("popupOverlay");
  const popupHideCheckbox = document.getElementById("popupHide");

  /* ✅ localStorage 저장값 초기화 - 팝업 항상 표시 */
  localStorage.removeItem("popupHideUntil");
  try {
    const hideUntil = localStorage.getItem("popupHideUntil");
    const now = new Date().getTime();
    if (hideUntil && now < parseInt(hideUntil)) {
      popupOverlay.style.display = "none";
    }
  } catch (e) {}

  window.closePopup = function () {
    try {
      if (popupHideCheckbox.checked) {
        const expireTime = new Date().getTime() + 24 * 60 * 60 * 1000;
        localStorage.setItem("popupHideUntil", expireTime);
      }
    } catch (e) {}
    popupOverlay.style.display = "none";
  };

  popupOverlay.addEventListener("click", function (e) {
    if (e.target === this) window.closePopup();
  });

  /* ===== 검색창 토글 ===== */
  const searchToggle = document.getElementById("searchToggle");
  const searchBar = document.getElementById("searchBar");
  const searchClose = document.getElementById("searchClose");
  const searchInput = document.getElementById("searchInput");

  if (searchToggle && searchBar) {
    /* 검색 아이콘 클릭 → 검색창 열기/닫기 */
    searchToggle.addEventListener("click", () => {
      const isOpen = searchBar.classList.toggle("active");
      searchToggle.classList.toggle("active", isOpen);
      if (isOpen) {
        /* 열리면 자동 포커스 */
        setTimeout(() => searchInput.focus(), 50);
      }
    });

    /* 닫기 버튼 */
    searchClose.addEventListener("click", () => {
      searchBar.classList.remove("active");
      searchToggle.classList.remove("active");
      searchInput.value = "";
    });

    /* ESC 키로 닫기 */
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchBar.classList.remove("active");
        searchToggle.classList.remove("active");
        searchInput.value = "";
      }
    });

    /* 검색창 바깥 클릭 시 닫기 */
    document.addEventListener("click", (e) => {
      if (!searchBar.contains(e.target) && !searchToggle.contains(e.target)) {
        searchBar.classList.remove("active");
        searchToggle.classList.remove("active");
      }
    });
  }

  /* ===== 진료과 슬라이더 - 6개씩 페이지 이동 + 부드러운 전환 ===== */
  const deptGrid = document.getElementById("deptGrid");
  const deptPrevBtn = document.getElementById("deptPrev");
  const deptNextBtn = document.getElementById("deptNext");
  const deptCurrentEl = document.getElementById("deptCurrent");
  const deptTotalEl = document.getElementById("deptTotal");

  if (deptGrid && deptPrevBtn && deptNextBtn) {
    const deptItems = deptGrid.querySelectorAll(".dept-item");
    const deptVisible = 6; /* 한 번에 6개 표시 */
    const deptTotalItems = deptItems.length;
    const deptTotalPages = Math.ceil(
      deptTotalItems / deptVisible,
    ); /* 전체 페이지 수 */
    let deptPage = 0; /* 현재 페이지 (0부터 시작) */
    let isAnimating = false; /* 애니메이션 중 중복 클릭 방지 */

    if (deptTotalEl) deptTotalEl.textContent = deptTotalPages;

    function updateDeptSlider(direction) {
      if (isAnimating) return;
      isAnimating = true;

      const start = deptPage * deptVisible; /* 현재 페이지 시작 인덱스 */
      const end = start + deptVisible; /* 현재 페이지 끝 인덱스 */

      /* ➊ 현재 보이는 카드 페이드 아웃 */
      deptItems.forEach((item) => {
        if (item.style.display !== "none") {
          item.style.opacity = "0";
          item.style.transform =
            direction === "next" ? "translateX(-30px)" : "translateX(30px)";
        }
      });

      /* ➋ 페이드 아웃 후 새 카드로 교체 */
      setTimeout(() => {
        deptItems.forEach((item, i) => {
          if (i >= start && i < end) {
            item.style.display = "flex";
            item.style.opacity = "0";
            item.style.transform =
              direction === "next" ? "translateX(30px)" : "translateX(-30px)";
          } else {
            item.style.display = "none";
          }
        });

        /* ➌ 새 카드 페이드 인 */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            deptItems.forEach((item, i) => {
              if (i >= start && i < end) {
                item.style.opacity = "1";
                item.style.transform = "translateX(0)";
              }
            });
          });
        });

        if (deptCurrentEl) deptCurrentEl.textContent = deptPage + 1;

        /* ➍ 애니메이션 완료 후 잠금 해제 */
        setTimeout(() => {
          isAnimating = false;
        }, 350);
      }, 300); /* 페이드 아웃 시간 */
    }

    /* 이전 버튼 */
    deptPrevBtn.addEventListener("click", () => {
      if (deptPage > 0) {
        deptPage--;
        updateDeptSlider("prev");
      }
    });

    /* 다음 버튼 */
    deptNextBtn.addEventListener("click", () => {
      if (deptPage < deptTotalPages - 1) {
        deptPage++;
        updateDeptSlider("next");
      }
    });

    /* ✅ 임시 - 진료과 전체 아이템 다 표시 */
    deptItems.forEach((item) => {
      item.style.transition = "opacity 0.3s ease, transform 0.3s ease";
      item.style.display = "flex";
      item.style.opacity = "1";
      item.style.transform = "translateX(0)";
    });
    if (deptTotalEl) deptTotalEl.textContent = deptTotalPages;
    if (deptCurrentEl) deptCurrentEl.textContent = 1;
  }

  /* ===== 최신소식 슬라이더 ===== */
  const newsSlider = document.getElementById("newsSlider");
  const newsPrevBtn = document.getElementById("newsPrev");
  const newsNextBtn = document.getElementById("newsNext");

  if (newsSlider && newsPrevBtn && newsNextBtn) {
    const newsCards = newsSlider.querySelectorAll(".news-card");
    const visibleCount = 4;
    const totalNews = newsCards.length;
    let newsIndex = 0;
    let newsAnimating = false;

    function updateNewsSlider(direction) {
      if (newsAnimating) return;
      newsAnimating = true;

      const start = newsIndex;
      const end = newsIndex + visibleCount;

      /* ➊ 현재 카드 페이드 아웃 */
      newsCards.forEach((card) => {
        if (card.style.display !== "none") {
          card.style.opacity = "0";
          card.style.transform =
            direction === "next" ? "translateY(-12px)" : "translateY(12px)";
        }
      });

      setTimeout(() => {
        /* ➋ 새 카드 세팅 */
        newsCards.forEach((card, i) => {
          if (i >= start && i < end) {
            card.style.display = "block";
            card.style.opacity = "0";
            card.style.transform =
              direction === "next" ? "translateY(12px)" : "translateY(-12px)";
          } else {
            card.style.display = "none";
          }
        });

        /* ➌ 새 카드 페이드 인 */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            newsCards.forEach((card, i) => {
              if (i >= start && i < end) {
                card.style.opacity = "1";
                card.style.transform = "translateY(0)";
              }
            });
          });
        });

        setTimeout(() => {
          newsAnimating = false;
        }, 350);
      }, 250);
    }

    /* 초기 transition 세팅 */
    newsCards.forEach((card) => {
      card.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    });

    newsPrevBtn.addEventListener("click", () => {
      if (newsIndex > 0) {
        newsIndex--;
        updateNewsSlider("prev");
      }
    });
    newsNextBtn.addEventListener("click", () => {
      if (newsIndex + visibleCount < totalNews) {
        newsIndex++;
        updateNewsSlider("next");
      }
    });

    /* ✅ 임시 - 뉴스 카드 전체 다 표시 */
    newsCards.forEach((card) => {
      card.style.display = "block";
      card.style.opacity = "1";
      card.style.transform = "translateY(0)";
    });
  }

  /* ===== PR 배너 슬라이더 ===== */
  /* ✅ PR 배너 스크롤 진입 시 애니메이션 */
  const prSlide = document.querySelector(".pr-slide");

  const prObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          /* ✅ 화면에 보이면 active 추가 */
          prSlide.classList.add("active");
          prObserver.unobserve(prSlide); /* ✅ 한 번만 실행 */
        }
      });
    },
    {
      threshold: 0.3 /* ✅ 30% 보일 때 발동 */,
    },
  );

  /* ✅ 임시 - PR 슬라이드 즉시 active */
  prSlide.classList.add("active");

  prObserver.observe(prSlide);

  /* ===== 협력 병원 무한 로테이션 - 복제본 추가 ===== */
  const partnersList = document.getElementById("partnersList");
  if (partnersList) {
    /* 무한 스크롤을 위해 로고 목록을 복제해서 뒤에 붙임 */
    const logos = partnersList.querySelectorAll(".partner-logo");
    logos.forEach((logo) => {
      const clone = logo.cloneNode(true);
      clone.setAttribute("aria-hidden", "true"); /* 접근성 - 복제본 숨김 */
      partnersList.appendChild(clone);
    });
  }
}); /* DOMContentLoaded 끝 */
