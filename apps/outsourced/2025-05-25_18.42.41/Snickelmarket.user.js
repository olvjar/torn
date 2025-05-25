// ==UserScript==
// @name         Snickelmarket
// @namespace    https://greasyfork.org/en/scripts/519717-snickelmarket/
// @version      0.0.8
// @description  Add quality and bonus percent to the item market.
// @author       https://www.torn.com/profiles.php?XID=2487979
// @match        https://www.torn.com/page.php?sid=ItemMarket*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=torn.com
// @grant        none
// @run-at       document-start
// @license      GNU GPLv3
// @downloadURL https://update.greasyfork.org/scripts/519717/Snickelmarket.user.js
// @updateURL https://update.greasyfork.org/scripts/519717/Snickelmarket.meta.js
// ==/UserScript==

(function () {
    'use strict';

    const scriptName = "[Snickelmarket]";
    const processedItems = new Set();
    const fetchResponseCache = [];
    const sockets = [];
    const nativeWebSocket = window.WebSocket;
    let qualityColor = 'cyan';
    let bonusColor = 'lightgreen';

    window.WebSocket = function(...args){
        const socket = new nativeWebSocket(...args);
        sockets.push(socket);
        return socket;
    };

    function handleWebSocketMessage(event) {
        try {
            if (typeof event.data === "string" && event.data.trim().startsWith("{")) {
                const message = JSON.parse(event.data);
                const msg = message?.push?.pub?.data?.message;

                if (msg?.namespace === "item-market") {

                    const action = msg.action;
                    const itemDataArray = msg.data;

                    if (Array.isArray(itemDataArray)) {
                        if (action === "add") {
                            for (const itemData of itemDataArray) {
                                if (!fetchResponseCache.some(item => item.listingID === itemData.listingID)) {
                                    fetchResponseCache.push(itemData);
                                }
                            }
                            processNewItems();
                        } else if (action === "remove") {
                            for (const itemData of itemDataArray) {
                                const index = fetchResponseCache.findIndex(item => item.listingID === itemData.listingID);
                                if (index !== -1) {
                                    fetchResponseCache.splice(index, 1);
                                }
                            }
                            processNewItems();
                        }
                    }
                }
            }
        } catch (err) {
            console.error(`${scriptName} ❗ Error handling WebSocket message:`, err);
        }
    }

    function calculateQuality(itemID, damage, accuracy, armor) {
        const baseStats = baseStatsMap[itemID];
        if (!baseStats) {
            console.warn(`${scriptName} Base stats not found for itemID: ${itemID}`);
            return "N/A";
        }

        const { baseDamage, baseAccuracy, baseArmor } = baseStats;

        if (armor != '0') {
            const armorDifference = armor - baseArmor;
            return (armorDifference * 20).toFixed(1);
        }

        const damageDifference = damage - baseDamage;
        const accuracyDifference = accuracy - baseAccuracy;

        // Quality has to be estimated.
        return ((damageDifference + accuracyDifference) * 10).toFixed(1);
    }

    function adjustItemTileHeight() {
        const items = document.querySelectorAll("li");
        items.forEach(item => {
            const itemTile = item.querySelector(".itemTile___cbw7w");
            if (itemTile) {
                const itemHeight = item.offsetHeight;
                itemTile.style.height = `${itemHeight}px`;
            }
        });
    }

    function injectItemData(itemElement, itemData) {
        const priceElement = itemElement.querySelector("div > div.title___bQI0h > div.priceAndTotal___eEVS7 > span");
        if (!priceElement) return;

        const quality = calculateQuality(itemData.itemID, itemData.damage, itemData.accuracy, itemData.armor);
        const qualityElement = document.createElement('div');
        qualityElement.style.color = qualityColor;
        qualityElement.textContent = `Q: ${quality}%`;
        qualityElement.style.marginTop = '2px';
        priceElement.appendChild(qualityElement);

        (itemData.bonuses || []).forEach(bonus => {
            const bonusElement = document.createElement('div');
            bonusElement.style.color = bonusColor;
            bonusElement.style.marginTop = '2px';

            const bonusName = bonus.title || 'Bonus';
            let bonusValue;
            if (bonusName.toLowerCase() === 'disarm') { // Disarm is not a percent. If I'm missing other not-percent values let me know.
                const turnsMatch = bonus.description.match(/(\d+)\s+turns?/);
                bonusValue = turnsMatch ? `${turnsMatch[1]} turns` : 'N/A';
                bonusElement.textContent = `${bonusName}: ${bonusValue}`;
            } else if (bonusName.toLowerCase() === 'radiation protection') { // Same with radiation protection.
                bonusElement.textContent = `${bonusName}`;
            } else {
                const percentageMatch = bonus.description.match(/(\d+(\.\d+)?)%/);
                bonusValue = percentageMatch ? `${percentageMatch[1]}%` : 'N/A';
                bonusElement.textContent = `${bonusName}: ${bonusValue}`;
            }

            priceElement.appendChild(bonusElement);
        });

        itemElement.style.height = 'auto';
        const newHeight = itemElement.scrollHeight;
        itemElement.style.height = `${newHeight}px`;
    }


    function processNewItems() {
        const filtersWrapper = document.querySelector("div.filtersWrapper___pZ6sQ");
        if (!filtersWrapper) return;

        const itemElements = Array.from(document.querySelectorAll('.itemTile___cbw7w'));
        const fetchDataList = fetchResponseCache;
        const firstType = fetchDataList?.[0]?.type ?? null;
        const category = firstType === "Defensive" ? "Armor" : (["Primary", "Secondary", "Melee"].includes(firstType) ? "Weapon" : null);

        itemElements.forEach((domItem, index) => {
            if (processedItems.has(domItem)) return;

            // Janky addition but it is what it is.
            const domItemPrice = parseInt(domItem.querySelector('.priceAndTotal___eEVS7 span')?.textContent.replace(/[^\d]/g, ''), 10);
            const domItemDamage = parseFloat(domItem.querySelector('.properties___QCPEP .property___SHm8e:nth-of-type(1) .value___cwqHv')?.textContent.trim());
            const domItemAccuracy = parseFloat(domItem.querySelector('.properties___QCPEP .property___SHm8e:nth-of-type(2) .value___cwqHv')?.textContent.trim());
            const domItemArmor = parseFloat(domItem.querySelector('.properties___QCPEP .property___SHm8e:nth-of-type(1) .value___cwqHv')?.textContent.trim());


            const fetchData = fetchDataList.find(data => {
                if (category === "Armor") {
                    return data.minPrice === domItemPrice && data.armor === domItemArmor;
                } else {
                    return data.minPrice === domItemPrice &&
                        data.damage === domItemDamage &&
                        data.accuracy === domItemAccuracy;
                }
            });

            if (fetchData) {
                processedItems.add(domItem);
                injectItemData(domItem, fetchData);
            }
        });
        adjustItemTileHeight();
    }

    function interceptFetchRequests() {
        const originalFetch = window.fetch;
        window.fetch = function (url, options) {
            if (typeof url !== "string") {
                return originalFetch(url, options);
            }

            if (url.includes('sid=iMarket')) {
                console.log(`${scriptName} intercepted fetch URL: ${url}`);
                return originalFetch(url, options).then(response => {
                    const clonedResponse = response.clone();
                    clonedResponse.json().then(data => {
                        const itemDataList = data.items || [];
                        fetchResponseCache.length = 0;
                        fetchResponseCache.push(...itemDataList);
                        processNewItems();
                    }).catch(err => {
                        console.error(`${scriptName} Error parsing intercepted response:`, err);
                    });
                    return response;
                }).catch(err => {
                    console.error(`${scriptName} Error with intercepted fetch request:`, err);
                    throw err;
                });
            }

            return originalFetch(url, options);
        };
    }

    const baseDamageValues = {
        8: 34, 2: 16, 539: 36, 245: 13, 1255: 54, 1053: 41, 173: 24, 1257: 1,
        234: 31, 10: 61, 217: 57, 1159: 51, 438: 18, 3: 20, 7: 28, 600: 61,
        614: 60, 605: 45, 289: 70, 290: 70, 292: 70, 291: 70, 359: 16, 397: 71,
        439: 19, 599: 60, 1231: 29, 400: 63, 1: 17, 387: 67, 402: 51, 360: 53,
        236: 35, 247: 52, 6: 25, 4: 11, 237: 62, 401: 26, 110: 27, 391: 57,
        839: 60, 1158: 62, 395: 61, 615: 64, 111: 39, 346: 40, 604: 43, 5: 21,
        632: 48, 440: 1, 790: 5, 1055: 35, 832: 21, 147: 22, 238: 29, 11: 58,
        9: 40, 850: 58, 227: 38, 224: 23, 250: 50, 235: 22, 251: 53, 146: 65,
        108: 65, 26: 56, 484: 46, 399: 68, 23: 39, 28: 59, 241: 50, 100: 64,
        219: 63, 382: 75, 231: 60, 252: 49, 223: 69, 29: 61, 31: 67, 27: 55,
        225: 56, 63: 72, 488: 37, 24: 45, 1156: 69, 830: 95, 25: 48, 1155: 76,
        837: 66, 22: 41, 232: 62, 398: 69, 249: 46, 76: 52, 30: 64, 1157: 69,
        612: 65, 487: 39, 228: 50, 174: 50, 17: 48, 15: 36, 831: 54, 244: 15,
        490: 46, 233: 61, 1153: 74, 177: 61, 218: 35, 20: 59, 21: 64, 18: 52,
        255: 67, 230: 18, 12: 28, 613: 47, 838: 63, 253: 27, 489: 35, 19: 55,
        1154: 74, 483: 42, 248: 62, 13: 29, 109: 77, 14: 32, 254: 47, 189: 42,
        485: 40, 393: 14, 1152: 78, 99: 33, 175: 1, 243: 30, 486: 38, 240: 78,
        16: 44
    };

    const baseAccuracyValues = {
        8: 52, 2: 57, 539: 55, 245: 55, 1255: 52, 1053: 65, 173: 55, 1257: 59,
        234: 52, 10: 23, 217: 49, 1159: 56, 438: 42, 3: 52, 7: 60, 600: 41,
        614: 62, 605: 48, 289: 54, 290: 54, 292: 54, 291: 54, 359: 50, 397: 28,
        439: 43, 599: 48, 1231: 59, 400: 35, 1: 55, 387: 63, 402: 60, 360: 57,
        236: 55, 247: 55, 6: 55, 4: 62, 237: 56, 401: 33, 110: 52, 391: 65,
        839: 45, 1158: 39, 395: 60, 615: 52, 111: 51, 346: 63, 604: 45, 5: 45,
        632: 48, 440: 63, 790: 29, 1055: 49, 832: 54, 147: 15, 238: 52, 11: 52,
        9: 58, 850: 50, 227: 48, 224: 52, 250: 53, 235: 59, 251: 51, 146: 49,
        108: 43, 26: 52, 484: 41, 399: 57, 23: 65, 28: 55, 241: 57, 100: 24,
        219: 55, 382: 62, 231: 46, 252: 62, 223: 52, 29: 47, 31: 41, 27: 47,
        225: 62, 63: 28, 488: 41, 24: 51, 1156: 35, 830: 45, 25: 51, 1155: 49,
        837: 36, 22: 63, 232: 50, 398: 50, 249: 47, 76: 24, 30: 45, 1157: 49,
        612: 52, 487: 43, 228: 48, 174: 56, 17: 51, 15: 54, 831: 53, 244: 39,
        490: 24, 233: 55, 1153: 44, 177: 53, 218: 63, 20: 36, 21: 30, 18: 49,
        255: 39, 230: 22, 12: 53, 613: 63, 838: 60, 253: 41, 489: 48, 19: 38,
        1154: 39, 483: 52, 248: 53, 13: 52, 109: 39, 14: 56, 254: 52, 189: 54,
        485: 54, 393: 54, 1152: 40, 99: 57, 175: 54, 243: 57, 486: 45, 240: 25,
        16: 58
    };

    const baseArmorValues = {
        665: 46, 666: 46, 667: 46, 668: 46, 669: 46, 665: 46, 34: 34,
        176: 23, 651: 38, 652: 38, 653: 38, 654: 38, 332: 38, 643: 30,
        670: 49, 671: 49, 672: 49, 673: 49, 674: 49, 178: 30, 334: 42,
        660: 44, 661: 44, 662: 44, 663: 44, 664: 44, 49: 31, 348: 10,
        680: 55, 681: 55, 682: 55, 683: 55, 684: 55, 646: 24, 640: 32,
        647: 20, 648: 20, 649: 20, 650: 20, 32: 20, 333: 40, 538: 25,
        675: 40, 676: 52, 677: 52, 678: 52, 679: 52, 642: 30, 50: 36,
        655: 35, 656: 45, 657: 45, 658: 45, 659: 45, 33: 32, 645: 30,
        1307: 53, 1308: 53, 1309: 53, 1310: 53, 1311: 53, 644: 34,
        1355: 48, 1356: 48, 1357: 48, 1358: 48, 1359: 48, 641: 34
    };

    const baseStatsMap = Object.keys({
        ...baseDamageValues,
        ...baseAccuracyValues,
        ...baseArmorValues
    }).reduce((map, id) => {
        map[id] = {
            baseDamage: baseDamageValues[id] ?? 0,
            baseAccuracy: baseAccuracyValues[id] ?? 0,
            baseArmor: baseArmorValues[id] ?? 0
        };
        return map;
    }, {});

    function setThemeColors() {
        const darkMode = document.body.classList.contains('dark-mode');
        qualityColor = darkMode ? 'cyan' : 'darkcyan';
        bonusColor = darkMode ? 'lightgreen' : 'green';
    }

    function setupObserver() {
        const observer = new MutationObserver(processNewItems);
        window.addEventListener('load', () => {
            setThemeColors();
            const targetNode = document.querySelector('#item-market-root');
            if (targetNode) {
                observer.observe(targetNode, { childList: true, subtree: true });
                sockets.forEach(ws => {
                    ws.addEventListener('message', handleWebSocketMessage);
                });
            }
        });
    }

    function init() {
        interceptFetchRequests();
        document.addEventListener("DOMContentLoaded", () => {
            setupObserver();
        });
    }

    init();
})();