// ==UserScript==
// @name         scam-range
// @namespace    https://github.com/vaguelyUsefulCode
// @version      2.1
// @author       Tentacles [3163623]
// @description  Scamming range indicators
// @match        https://www.torn.com/loader.php?sid=crimes
// @grant        none
// @downloadURL  https://gist.github.com/vaguelyUsefulCode/734cb408dd126fc0caf615f526481f2f/raw/scamrange.user.js
// @updateURL  https://gist.github.com/vaguelyUsefulCode/734cb408dd126fc0caf615f526481f2f/raw/scamrange.user.js
// ==/UserScript==

(async function () {
  "use strict";

  const ONLY_ACCEL = false; // change to true if you have the psych edu and only need ranges for accelerate

  // Data thanks to Emforus [2535044]
  const responseRange = {
    targetCS: {
      1: {
        accelerationX0: {
          strong: { min: 10, max: 19 },
          soft: { min: 3, max: 7 },
          back: { min: -4, max: -2 },
        },
        accelerationX1: {
          strong: { min: 15, max: 29 },
          soft: { min: 5, max: 11 },
          back: { min: -6, max: -3 },
        },
        accelerationX2: {
          strong: { min: 18, max: 35 },
          soft: { min: 6, max: 13 },
          back: { min: -7, max: -4 },
        },
        accelerationX3: {
          strong: { min: 21, max: 39 },
          soft: { min: 6, max: 14 },
          back: { min: -8, max: -4 },
        },
        accelerationX4: {
          strong: { min: 22, max: 42 },
          soft: { min: 7, max: 15 },
          back: { min: -9, max: -4 },
        },
        accelerationX5: {
          strong: { min: 23, max: 44 },
          soft: { min: 7, max: 16 },
          back: { min: -9, max: -5 },
        },
      },
      20: {
        accelerationX0: {
          strong: { min: 8, max: 15 },
          soft: { min: 3, max: 7 },
          back: { min: -4, max: -2 },
        },
        accelerationX1: {
          strong: { min: 12, max: 23 },
          soft: { min: 5, max: 11 },
          back: { min: -6, max: -3 },
        },
        accelerationX2: {
          strong: { min: 15, max: 28 },
          soft: { min: 6, max: 13 },
          back: { min: -7, max: -4 },
        },
        accelerationX3: {
          strong: { min: 16, max: 31 },
          soft: { min: 6, max: 14 },
          back: { min: -8, max: -4 },
        },
        accelerationX4: {
          strong: { min: 18, max: 33 },
          soft: { min: 7, max: 15 },
          back: { min: -9, max: -4 },
        },
        accelerationX5: {
          strong: { min: 18, max: 35 },
          soft: { min: 7, max: 16 },
          back: { min: -9, max: -5 },
        },
      },
      40: {
        accelerationX0: {
          strong: { min: 7, max: 13 },
          soft: { min: 3, max: 6 },
          back: { min: -4, max: -2 },
        },
        accelerationX1: {
          strong: { min: 11, max: 20 },
          soft: { min: 5, max: 9 },
          back: { min: -6, max: -3 },
        },
        accelerationX2: {
          strong: { min: 13, max: 24 },
          soft: { min: 6, max: 11 },
          back: { min: -7, max: -4 },
        },
        accelerationX3: {
          strong: { min: 14, max: 27 },
          soft: { min: 6, max: 12 },
          back: { min: -8, max: -4 },
        },
        accelerationX4: {
          strong: { min: 15, max: 29 },
          soft: { min: 7, max: 13 },
          back: { min: -9, max: -4 },
        },
        accelerationX5: {
          strong: { min: 16, max: 30 },
          soft: { min: 7, max: 14 },
          back: { min: -9, max: -5 },
        },
      },
      60: {
        accelerationX0: {
          strong: { min: 6, max: 11 },
          soft: { min: 2, max: 4 },
          back: { min: -4, max: -2 },
        },
        accelerationX1: {
          strong: { min: 9, max: 17 },
          soft: { min: 3, max: 6 },
          back: { min: -5, max: -3 },
        },
        accelerationX2: {
          strong: { min: 11, max: 20 },
          soft: { min: 4, max: 7 },
          back: { min: -7, max: -4 },
        },
        accelerationX3: {
          strong: { min: 12, max: 23 },
          soft: { min: 4, max: 8 },
          back: { min: -8, max: -4 },
        },
        accelerationX4: {
          strong: { min: 13, max: 24 },
          soft: { min: 4, max: 9 },
          back: { min: -9, max: -4 },
        },
        accelerationX5: {
          strong: { min: 14, max: 25 },
          soft: { min: 5, max: 9 },
          back: { min: -9, max: -5 },
        },
      },
      80: {
        accelerationX0: {
          strong: { min: 5, max: 9 },
          soft: { min: 2, max: 3 },
          back: { min: -3, max: -2 },
        },
        accelerationX1: {
          strong: { min: 8, max: 14 },
          soft: { min: 3, max: 5 },
          back: { min: -5, max: -3 },
        },
        accelerationX2: {
          strong: { min: 9, max: 17 },
          soft: { min: 4, max: 6 },
          back: { min: -6, max: -4 },
        },
        accelerationX3: {
          strong: { min: 10, max: 19 },
          soft: { min: 4, max: 6 },
          back: { min: -6, max: -4 },
        },
        accelerationX4: {
          strong: { min: 11, max: 20 },
          soft: { min: 4, max: 7 },
          back: { min: -7, max: -4 },
        },
        accelerationX5: {
          strong: { min: 12, max: 21 },
          soft: { min: 5, max: 7 },
          back: { min: -7, max: -5 },
        },
      },
    },
  };

  const reactions = ["strong", "soft", "back", "acc"];

  const crimeCS = {
    Prize: 1,
    Delivery: 1,
    Family: 1,
    Charity: 20,
    "Tech support": 20,
    Vacation: 40,
    Tax: 40,
    "Advance-fee": 60,
    Job: 60,
    Romance: 80,
    Investment: 80,
  };

  function getPipPostion(target) {
    const pattern = /from-(\d+)___[\w\d]+/;
    for (const className of target.classList) {
      const match = className.match(pattern);
      if (match) return parseInt(match[1]);
    }
  }

  function getAccel(buttons) {
    const accelPattern = /\w+ used (\d|\w+)(?: times)?/;
    const matched = buttons[3]?.getAttribute("aria-label").match(accelPattern);
    const accel = matched ? parseInt(matched[1].replace("once", "1").replace("twice", "2")) : 0;
    return accel;
  }

  function addHints(crimeSection) {
    const CS = crimeCS[crimeSection.querySelector(".scamMethod___soWjL").textContent];
    let accel = getAccel(crimeSection.querySelectorAll(".response-type-button"));

    const rangeIndicator = crimeSection.querySelector(".hintBar");
    const rangeInfo = crimeSection.querySelector(".rangeInfo");
    let dataValues = JSON.parse(rangeInfo.dataset.values);

    const pip =
      dataValues.chosenStart !== null
        ? dataValues.chosenStart
        : getPipPostion(crimeSection.querySelector(".pipRange___TUu4E"));

    if (!dataValues.lastReaction || (dataValues.pressedAccel == 0 && ONLY_ACCEL)) {
      rangeIndicator?.style.setProperty("display", "none");
      crimeSection.querySelector(".rangeInfo").textContent = "";
      return;
    }

    if (dataValues.pressedAccel + accel > 5) dataValues.pressedAccel = 1;
    accel += dataValues.pressedAccel;

    let { min, max } = responseRange.targetCS[CS][`accelerationX${accel}`][dataValues.lastReaction];

    max = Math.min(max, 49 - pip);
    min = Math.min(min, 49 - pip);
    rangeIndicator.style.setProperty("display", "inline");
    rangeIndicator.style.setProperty("width", `calc(var(--state-width) * ${max - min + 1})`);
    rangeIndicator.style.setProperty("transform", `translateX(calc(var(--state-width) * ${pip + min} ))`);
    rangeInfo.textContent = `start: ${pip + 1},\
  resp: ${dataValues.lastReaction},\
  accel: ${accel},\
  range:${pip + min}-${pip + max}`;

    rangeInfo.dataset.values = JSON.stringify(dataValues);
  }

  function styleBars(section) {
    const bar = section.querySelector(".persuasionBar___RnWKh");
    if (!bar) return;

    const cells = section.querySelectorAll(".cell___AfwZm");

    bar.addEventListener("click", (e) => {
      // change the starting cell
      const cell = e.target.closest(".cell___AfwZm");
      const rangeInfo = section.querySelector(".rangeInfo");
      let dataValues = JSON.parse(rangeInfo.dataset.values);
      if (!cell) return;
      const index = Array.from(cells).indexOf(cell);
      dataValues.chosenStart = index;
      rangeInfo.dataset.values = JSON.stringify(dataValues);
      addHints(section.querySelector(".crime-option"));
    });
    if (!bar.querySelector(".hintBar")) {
      const rangeIndicator = document.createElement("div");
      rangeIndicator.classList.add("hintBar");
      Object.assign(rangeIndicator.style, {
        position: "absolute",
        bottom: "2px",
        backgroundClip: "content-box",
        paddingBottom: "12px",
        zIndex: "10",
        borderTop: "2px solid",
        borderLeft: "1px solid",
        borderRight: "1px solid",
        pointerEvents: "none",
        display: "none",
      });
      bar.append(rangeIndicator);
    }

    const barSection = bar.closest(".crimeOptionSection___hslpu");
    if (!barSection.querySelector(".rangeInfo")) {
      Object.assign(barSection.style, {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      });
      const rangeInfo = document.createElement("div");
      rangeInfo.classList.add("rangeInfo");
      rangeInfo.dataset.values = '{"lastReaction": null, "pressedAccel": 0, "chosenStart": null}';
      barSection.append(rangeInfo);
    }

    cells?.forEach((cell, index) => {
      cell.style.pointerEvents = "auto";
      cell.style.borderLeft = index % 10 === 0 && index > 0 ? "2px double" : "1px dotted";
      cell.style.cursor = "pointer";
    });
  }

  function handleMutations(mutationsList) {
    for (const mutation of mutationsList) {
      const target = mutation.target;
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach((section) => {
          if (section.tagName && section.classList.contains("virtualItem___BLyAl")) styleBars(section);
          else if (
            section.tagName &&
            section.classList.contains("persuasionBar___RnWKh") &&
            !mutation.previousSibling
          ) {
            styleBars(section.closest(".virtualItem___BLyAl"));
          }
        });
      } else if (
        mutation.type === "attributes" &&
        (target.classList.contains("pipRange___TUu4E") ||
          (mutation.attributeName === "aria-pressed" && target.classList.contains("response-type-button")))
      ) {
        const crimeSection = target.closest(".crime-option");
        if (!crimeSection) return;
        const rangeInfo = crimeSection.querySelector(".rangeInfo");
        if (!rangeInfo) return;
        let dataValues = JSON.parse(rangeInfo.dataset.values);
        if (target.classList.contains("pipRange___TUu4E")) {
          // pip has moved
          dataValues.chosenStart = null;
          dataValues.pressedAccel = 0;
        } else {
          // button was pressed
          if (target.getAttribute("aria-pressed") === "true") {
            const btnIdx = Array.from(target.parentNode.querySelectorAll(".response-type-button")).indexOf(target);
            if (btnIdx !== 3) {
              dataValues.lastReaction = reactions[btnIdx];
              dataValues.pressedAccel = 0;
            } else {
              dataValues.pressedAccel++;
            }
          } else if (!target.parentNode.querySelector('.response-type-button[aria-pressed="true"]')) {
            // when no button is selected, remove the range indicator
            crimeSection.querySelector(".hintBar").style.setProperty("display", "none");
            crimeSection.querySelector(".rangeInfo").textContent = "";
            return;
          }
        }
        rangeInfo.dataset.values = JSON.stringify(dataValues);
        addHints(crimeSection);
      }
    }
  }

  function createObserver() {
    const crimesApp = document.querySelector(".crimes-app");
    if (crimesApp) {
      console.log("[scam-range] started!");
      const observer = new MutationObserver(handleMutations);
      observer.observe(crimesApp, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    }
  }

  createObserver();
})();
