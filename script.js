/* ============================================================
   WEB STUDIO — интерактив (этап 4)
   Бургер-меню, закрытие меню после клика, появление секций.
   ============================================================ */

(function () {
    "use strict";

    /* ----- Бургер-меню ----- */
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("main-nav");
    var header = document.querySelector(".site-header");

    if (toggle && nav) {
        toggle.addEventListener("click", function () {
            var isOpen = header.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", String(isOpen));
            toggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
        });

        /* Закрываем меню после клика по ссылке */
        nav.addEventListener("click", function (event) {
            if (event.target.closest(".nav-link")) {
                header.classList.remove("is-open");
                toggle.setAttribute("aria-expanded", "false");
                toggle.setAttribute("aria-label", "Открыть меню");
            }
        });
    }

    /* ----- Плавный скролл с учётом высоты липкой шапки ----- */
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            var id = link.getAttribute("href");
            if (id === "#") {
                /* Ссылки-заглушки: просто не перескакиваем наверх страницы */
                event.preventDefault();
                return;
            }
            if (id === "#top") {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
            var target = document.querySelector(id);
            if (!target) return;

            event.preventDefault();
            var headerHeight = header ? header.offsetHeight : 0;
            var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 12;
            window.scrollTo({ top: top, behavior: "smooth" });
        });
    });

    /* Уважение настройки «уменьшить движение» */
    var reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----- Появление секций при прокрутке ----- */
    var revealTargets = document.querySelectorAll(
        ".section-head, .card, .work-card, .timeline-step, .cta-panel, .hero-inner > *"
    );

    if ("IntersectionObserver" in window && revealTargets.length) {
        revealTargets.forEach(function (el, index) {
            el.classList.add("reveal");
            /* Небольшая ступенчатая задержка внутри группы */
            el.style.transitionDelay = (index % 4) * 80 + "ms";
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

        revealTargets.forEach(function (el) {
            observer.observe(el);
        });
    }

    /* ----- Подсветка активного пункта меню при прокрутке ----- */
    var navLinks = document.querySelectorAll(".main-nav .nav-link");
    var navSections = [];

    navLinks.forEach(function (link) {
        var href = link.getAttribute("href");
        if (!href || href.charAt(0) !== "#") return;
        var section = document.querySelector(href);
        if (section) {
            navSections.push({ link: link, section: section });
        }
    });

    if (navSections.length && "IntersectionObserver" in window) {
        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                navSections.forEach(function (item) {
                    var isActive = item.section === entry.target;
                    item.link.classList.toggle("is-active", isActive);
                    if (isActive) {
                        item.link.setAttribute("aria-current", "true");
                    } else {
                        item.link.removeAttribute("aria-current");
                    }
                });
            });
        }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

        navSections.forEach(function (item) {
            navObserver.observe(item.section);
        });
    }

    /* ----- Плавная анимация счётчиков статистики ----- */
    var counters = document.querySelectorAll(".stat-value");

    if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
        var animateCounter = function (el) {
            var original = el.textContent;
            var match = original.match(/\d+/);
            if (!match) return;

            var target = parseInt(match[0], 10);
            var duration = 1100;
            var startTime = null;

            var step = function (timestamp) {
                if (startTime === null) startTime = timestamp;
                var progress = Math.min((timestamp - startTime) / duration, 1);
                var value = Math.round(target * progress);
                el.textContent = original.replace(match[0], String(value));
                if (progress < 1) {
                    window.requestAnimationFrame(step);
                } else {
                    el.textContent = original; /* вернуть текст с суффиксом как есть */
                }
            };

            window.requestAnimationFrame(step);
        };

        var counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });

        counters.forEach(function (el) {
            counterObserver.observe(el);
        });
    }
})();
