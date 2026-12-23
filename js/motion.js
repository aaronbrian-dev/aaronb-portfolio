(() => {
    const body = document.body;

    if (!body) {
        return;
    }

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const supportsPageTransitions = typeof window.CSS !== "undefined"
        && typeof window.CSS.supports === "function"
        && window.CSS.supports("animation-name", "pageContentEnter")
        && window.CSS.supports("transform", "translate3d(0, 7px, 0)");
    const createAmbientElement = (className) => {
        const element = document.createElement("span");
        element.className = className;
        return element;
    };

    if (body.matches(".dark-page, .home-page") && !body.querySelector(".ambient-star-layer")) {
        const ambientLayer = document.createElement("div");
        ambientLayer.className = "ambient-star-layer";
        ambientLayer.setAttribute("aria-hidden", "true");

        const starField = document.createElement("div");
        starField.className = "ambient-star-field";
        ambientLayer.appendChild(starField);

        const starSizes = [1, 1.2, 1.5, 1.8, 2.4, 1.1, 1.6, 2.8];
        const starCount = 32;
        const sharedPhaseSeconds = Date.now() / 1000;

        for (let index = 0; index < starCount; index += 1) {
            const star = createAmbientElement("ambient-star");
            const staticX = 4 + ((index * 37) % 92);
            const staticY = 4 + ((index * 53) % 92);
            const path = index % 4;
            const starDuration = 58 + ((index * 17) % 43);
            const phaseOffset = (index * 13.7) % starDuration;
            const twinkleDuration = 3.8 + ((index * 1.37) % 5.3);
            const startX = path === 0
                ? `calc(-3vw - ${staticX}vw)`
                : path === 1
                    ? `calc(103vw - ${staticX}vw)`
                    : "0px";
            const startY = path === 2
                ? `calc(-3vh - ${staticY}vh)`
                : path === 3
                    ? `calc(103vh - ${staticY}vh)`
                    : "0px";
            const travelX = ["106vw", "-106vw", "20vw", "-20vw"][path];
            const travelY = ["-24vh", "24vh", "106vh", "-106vh"][path];
            const color = index % 13 === 0
                ? "#dcecff"
                : index % 3 === 0
                    ? "#79e5ee"
                    : "#75aaff";
            const glow = index % 4 === 0 || index % 11 === 0
                ? `0 0 ${5 + (index % 3)}px 1px ${color === "#79e5ee"
                    ? "rgba(121, 229, 238, 0.48)"
                    : "rgba(117, 170, 255, 0.5)"}`
                : "none";

            star.style.setProperty("--star-static-x", `${staticX}vw`);
            star.style.setProperty("--star-static-y", `${staticY}vh`);
            star.style.setProperty("--star-start-x", startX);
            star.style.setProperty("--star-start-y", startY);
            star.style.setProperty("--star-travel-x", travelX);
            star.style.setProperty("--star-travel-y", travelY);
            star.style.setProperty("--star-size", `${starSizes[index % starSizes.length]}px`);
            star.style.setProperty("--star-color", color);
            star.style.setProperty("--star-glow", glow);
            star.style.setProperty("--star-opacity-min", `${0.18 + (index % 4) * 0.04}`);
            star.style.setProperty("--star-opacity-max", `${0.68 + (index % 4) * 0.07}`);
            star.style.setProperty("--star-duration", `${starDuration}s`);
            star.style.setProperty("--star-delay", `-${((sharedPhaseSeconds + phaseOffset) % starDuration).toFixed(2)}s`);
            star.style.setProperty("--star-twinkle-duration", `${twinkleDuration.toFixed(2)}s`);
            star.style.setProperty("--star-twinkle-delay", `-${((index * 1.91) % 8).toFixed(2)}s`);
            starField.appendChild(star);
        }

        const jellyfishConfigs = [
            { top: "19vh", width: "54px", duration: "92s", delay: "-31s" },
            { top: "57vh", width: "44px", duration: "108s", delay: "-72s", reverse: true },
            { top: "82vh", width: "38px", duration: "116s", delay: "-49s" }
        ];

        jellyfishConfigs.forEach((config) => {
            const jellyfish = createAmbientElement("ambient-jellyfish");
            const bell = createAmbientElement("ambient-jellyfish-bell");
            const tentacles = createAmbientElement("ambient-jellyfish-tentacles");

            if (config.reverse) {
                jellyfish.classList.add("ambient-jellyfish--reverse");
            }

            jellyfish.style.setProperty("--jellyfish-top", config.top);
            jellyfish.style.setProperty("--jellyfish-width", config.width);
            jellyfish.style.setProperty("--jellyfish-duration", config.duration);
            jellyfish.style.setProperty("--jellyfish-delay", config.delay);

            for (let index = 0; index < 4; index += 1) {
                const tendril = createAmbientElement("ambient-jellyfish-tendril");
                tendril.style.setProperty("--tendril-height", `${24 + index * 6}px`);
                tendril.style.setProperty("--tendril-delay", `${index * -0.55}s`);
                tentacles.appendChild(tendril);
            }

            jellyfish.append(bell, tentacles);
            ambientLayer.appendChild(jellyfish);
        });

        body.insertBefore(ambientLayer, body.firstChild);
    }

    const syncVisibility = () => {
        body.classList.toggle("ambient-page-hidden", document.hidden);
    };
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();

    const header = document.querySelector(".header");

    if (header) {
        let lastScrollY = window.scrollY;
        let scrollUpdateScheduled = false;
        let scrollDirection = 0;
        let scrollDirectionDistance = 0;

        header.classList.toggle("is-compact", lastScrollY > 48);

        window.addEventListener("scroll", () => {
            if (scrollUpdateScheduled) {
                return;
            }

            scrollUpdateScheduled = true;
            window.requestAnimationFrame(() => {
                const currentScrollY = window.scrollY;
                const scrollDelta = currentScrollY - lastScrollY;

                if (currentScrollY <= 40) {
                    header.classList.remove("is-compact");
                    scrollDirectionDistance = 0;
                } else if (scrollDelta !== 0) {
                    const nextDirection = Math.sign(scrollDelta);

                    if (nextDirection !== scrollDirection) {
                        scrollDirection = nextDirection;
                        scrollDirectionDistance = 0;
                    }

                    scrollDirectionDistance += Math.abs(scrollDelta);

                    if (scrollDirectionDistance >= 6) {
                        header.classList.toggle("is-compact", nextDirection > 0);
                        scrollDirectionDistance = 0;
                    }
                }

                lastScrollY = currentScrollY;
                scrollUpdateScheduled = false;
            });
        }, { passive: true });
    }

    const skillTabs = Array.from(document.querySelectorAll("[data-skill-tab]"));
    const skillPanels = Array.from(document.querySelectorAll("[data-skill-panel]"));
    const activateSkillTab = (selectedTab, shouldFocus = false) => {
        const selectedCategory = selectedTab.dataset.skillTab;

        skillTabs.forEach((tab) => {
            const isSelected = tab === selectedTab;
            tab.classList.toggle("is-active", isSelected);
            tab.setAttribute("aria-selected", String(isSelected));
            tab.tabIndex = isSelected ? 0 : -1;
        });

        skillPanels.forEach((panel) => {
            const isSelected = panel.dataset.skillPanel === selectedCategory;
            panel.hidden = !isSelected;
            panel.classList.toggle("is-active", isSelected);
        });

        if (shouldFocus) {
            selectedTab.focus();
        }
    };

    skillTabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateSkillTab(tab));
        tab.addEventListener("keydown", (event) => {
            let nextIndex;

            if (event.key === "ArrowRight") {
                nextIndex = (index + 1) % skillTabs.length;
            } else if (event.key === "ArrowLeft") {
                nextIndex = (index - 1 + skillTabs.length) % skillTabs.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = skillTabs.length - 1;
            } else {
                return;
            }

            event.preventDefault();
            activateSkillTab(skillTabs[nextIndex], true);
        });
    });

    const cardSelector = [
        ".project-card",
        ".service-card",
        ".services-process-step",
        ".experience-card",
        ".academic-card",
        ".contact-info-card",
        ".about-subsection",
        ".contact-form-panel",
        ".contact-sidebar",
        ".contact-cta-panel"
    ].join(", ");
    const revealSelector = `main section, ${cardSelector}`;

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            });
        }, {
            rootMargin: "0px 0px 12% 0px",
            threshold: 0.01
        });

        document.querySelectorAll(revealSelector).forEach((element) => {
            if (element.matches(cardSelector) && element.parentElement) {
                const siblings = Array.from(element.parentElement.children)
                    .filter((sibling) => sibling.matches(cardSelector));
                const delay = Math.min(siblings.indexOf(element) * 75, 225);
                element.style.setProperty("--motion-delay", `${delay}ms`);
            }

            element.classList.add("motion-reveal");
            revealObserver.observe(element);
        });
    }

    let entryTimer;
    let navigationTimer;
    let leavingAnimationHandler;
    let isLeaving = false;

    const finishEntry = () => {
        body.classList.remove("page-transition-entering");
        window.clearTimeout(entryTimer);
        entryTimer = undefined;
    };

    const clearNavigation = () => {
        window.clearTimeout(navigationTimer);
        navigationTimer = undefined;

        const main = document.querySelector("main");
        if (main && leavingAnimationHandler) {
            main.removeEventListener("animationend", leavingAnimationHandler);
        }
        leavingAnimationHandler = undefined;
    };

    const startEntry = () => {
        finishEntry();
        body.classList.remove("page-transition-leaving");
        const entryElements = document.querySelectorAll("main h1, main h2, main p, main .hero-actions");
        entryElements.forEach((element, index) => {
            element.style.setProperty("--page-entry-delay", `${Math.min(index * 45, 225)}ms`);
        });
        body.classList.add("page-transition-entering");
        entryTimer = window.setTimeout(finishEntry, 800);
    };

    if (!motionPreference.matches && supportsPageTransitions) {
        startEntry();
    }

    window.addEventListener("pageshow", (event) => {
        if (!event.persisted) {
            return;
        }

        clearNavigation();
        isLeaving = false;

        if (!motionPreference.matches && supportsPageTransitions) {
            startEntry();
        } else {
            body.classList.remove("page-transition-entering", "page-transition-leaving");
        }
    });

    window.addEventListener("pagehide", () => {
        clearNavigation();
        isLeaving = false;
    });

    document.addEventListener("click", (event) => {
        if (
            !supportsPageTransitions
            || motionPreference.matches
            || event.defaultPrevented
            || event.button !== 0
            || event.metaKey
            || event.ctrlKey
            || event.shiftKey
            || event.altKey
            || !(event.target instanceof Element)
        ) {
            return;
        }

        const link = event.target.closest("a[href]");

        if (
            !link
            || link.hasAttribute("download")
            || (link.target && link.target.toLowerCase() !== "_self")
            || link.relList.contains("external")
        ) {
            return;
        }

        const destination = new URL(link.href, window.location.href);
        const isWebPage = ["http:", "https:"].includes(destination.protocol)
            && destination.origin === window.location.origin;
        const isLocalPortfolioPage = window.location.protocol === "file:"
            && destination.protocol === "file:"
            && /(?:^|\/)(?:index|about|experience|projects|services|contact)\.html$/i.test(destination.pathname);

        if (
            (!isWebPage && !isLocalPortfolioPage)
            || destination.hash
            || (destination.pathname === window.location.pathname
                && destination.search === window.location.search)
        ) {
            return;
        }

        if (isLeaving) {
            event.preventDefault();
            return;
        }

        event.preventDefault();
        isLeaving = true;
        finishEntry();
        const main = document.querySelector("main");
        const navigate = () => {
            clearNavigation();
            window.location.assign(destination.href);
        };

        if (main) {
            leavingAnimationHandler = (animationEvent) => {
                if (
                    animationEvent.target === main
                    && animationEvent.animationName === "pageContentLeave"
                ) {
                    navigate();
                }
            };
            main.addEventListener("animationend", leavingAnimationHandler);
        }

        navigationTimer = window.setTimeout(navigate, 500);
        body.classList.add("page-transition-leaving");
    });
})();
