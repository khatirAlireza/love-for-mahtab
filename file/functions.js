/*
 * Love page for Mahtab
 * Base: http://love.hackerzhou.me (original concept, not by this repo's owner)
 *
 * این فایل: چیدمان واکنش‌گرا، شمارنده‌ی دقیق، موسیقی، پیام مخفی و عناصر تزئینی
 */

// ---------------------------------------------------------------
// ۱) شمارنده‌ی دقیق
// شروع آشنایی: ۲۳ بهمن ۱۴۰۴ / ۱۲ فوریه ۲۰۲۶، ساعت ۱۰:۳۰ به وقت تهران
// 2026-02-12T10:30:00+03:30 === 2026-02-12T07:00:00Z (ثابت، مستقل از مرورگر)
// ---------------------------------------------------------------
var LOVE_START_UTC = Date.UTC(2026, 1, 12, 7, 0, 0);
var FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function faNum(value) {
    var out = "", str = String(value), i, ch;
    for (i = 0; i < str.length; i++) {
        ch = str.charAt(i);
        out += (ch >= "0" && ch <= "9") ? FA_DIGITS[Number(ch)] : ch;
    }
    return out;
}

function pad2(value) {
    return value < 10 ? "0" + value : String(value);
}

function clockUnit(number, label) {
    return '<div class="unit"><span class="num">' + faNum(number) + '</span>' +
        '<span class="lbl">' + label + '</span></div>';
}

function timeElapse() {
    var el = document.getElementById("clock");
    if (!el) {
        return;
    }

    var diff = Date.now() - LOVE_START_UTC;

    if (diff < 0) {
        el.innerHTML = '<p class="clock-soon">قصه‌ی ما هنوز شروع نشده است؛ هر لحظه ممکن است شروع شود...</p>';
        return;
    }

    var total = Math.floor(diff / 1000);
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;

    el.innerHTML =
        clockUnit(days, "روز") +
        clockUnit(pad2(hours), "ساعت") +
        clockUnit(pad2(minutes), "دقیقه") +
        clockUnit(pad2(seconds), "ثانیه");
}

// ---------------------------------------------------------------
// ۲) چیدمان: مقیاس بوم و جابه‌جایی کارت نامه در موبایل
// ---------------------------------------------------------------
var stageScale = 1;

function layoutStage() {
    var scene = document.getElementById("scene");
    var outer = document.getElementById("stageOuter");
    var text = document.getElementById("text");
    var host = document.getElementById("letterHost");

    if (!scene || !outer || !text || !host) {
        return;
    }

    var isMobile = window.matchMedia("(max-width: 820px)").matches;

    if (isMobile) {
        if (text.parentNode !== host) {
            host.appendChild(text);
        }
        text.className = "is-mobile";
    } else {
        if (text.parentNode !== scene) {
            scene.appendChild(text);
        }
        text.className = "";
    }

    var viewport = document.documentElement.clientWidth || window.innerWidth;
    var avail = Math.min(viewport - (isMobile ? 16 : 40), 1100);
    var scale = Math.max(0.2, Math.min(1, avail / 1100));

    stageScale = scale;
    scene.style.transform = "translateX(-50%) scale(" + scale + ")";
    outer.style.height = Math.round(680 * scale) + "px";
}

// ---------------------------------------------------------------
// ۳) عناصر تزئینی: قلب‌های شناور و ستاره‌های چشمک‌زن
// ---------------------------------------------------------------
function buildDeco() {
    var layer = document.getElementById("deco");
    if (!layer || layer.childNodes.length) {
        return;
    }

    var i, item;
    for (i = 0; i < 12; i++) {
        item = document.createElement("span");
        item.className = "deco-heart";
        item.textContent = "♥";
        item.style.left = (Math.random() * 100).toFixed(2) + "%";
        item.style.fontSize = (9 + Math.random() * 16).toFixed(0) + "px";
        item.style.animationDuration = (14 + Math.random() * 12).toFixed(2) + "s";
        item.style.animationDelay = "-" + (Math.random() * 20).toFixed(2) + "s";
        layer.appendChild(item);
    }

    for (i = 0; i < 18; i++) {
        item = document.createElement("span");
        item.className = "deco-star";
        item.textContent = "✦";
        item.style.left = (Math.random() * 100).toFixed(2) + "%";
        item.style.top = (Math.random() * 100).toFixed(2) + "%";
        item.style.fontSize = (5 + Math.random() * 8).toFixed(0) + "px";
        item.style.animationDuration = (3 + Math.random() * 4).toFixed(2) + "s";
        item.style.animationDelay = "-" + (Math.random() * 6).toFixed(2) + "s";
        layer.appendChild(item);
    }
}

// ---------------------------------------------------------------
// ۴) تایپ‌رایتر روی متن نامه
// ---------------------------------------------------------------
(function ($) {
    $.fn.typewriter = function () {
        this.each(function () {
            var $ele = $(this), str = $ele.html(), progress = 0;
            $ele.html("");
            var timer = setInterval(function () {
                var current = str.substr(progress, 1);
                if (current === "<") {
                    progress = str.indexOf(">", progress) + 1;
                } else {
                    progress++;
                }
                $ele.html(str.substring(0, progress) + (progress & 1 ? "_" : ""));
                if (progress >= str.length) {
                    clearInterval(timer);
                }
            }, 40);
        });
        return this;
    };
})(jQuery);

// ---------------------------------------------------------------
// ۵) دکمه‌های موسیقی و پیام مخفی
// ---------------------------------------------------------------
function initMusic() {
    var audio = document.getElementById("bgm");
    var btn = document.getElementById("music-btn");
    var msg = document.getElementById("music-msg");
    var vol = document.getElementById("music-vol");

    if (!audio || !btn) {
        return;
    }

    var sources = ["file/music.mp3", "renxi.mp3"];
    var current = -1;
    var checking = false;
    var missingKnown = false;
    var icon = btn.querySelector(".ico");

    if (vol) {
        audio.volume = Number(vol.value) / 100;
    }

    function setPlaying(isPlaying) {
        btn.classList.toggle("is-playing", isPlaying);
        btn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
        if (icon) {
            icon.textContent = isPlaying ? "❚❚" : "▶";
        }
    }

    function showMessage(text) {
        if (msg) {
            msg.textContent = text;
        }
    }

    function noMusic() {
        setPlaying(false);
        btn.classList.add("is-missing");
        showMessage("فایل موسیقی هنوز در صفحه نیست. کافی است فایل mp3 را با نام music.mp3 در پوشه‌ی file بگذارید.");
    }

    // بررسی وجود فایل موسیقی فقط هنگام کلیک کاربر (بدون خطای اضافه در صفحه‌ی عادی)
    function probe(index, onDone) {
        if (index >= sources.length) {
            onDone(null);
            return;
        }

        var test = document.createElement("audio");
        var settled = false;
        var timer = null;

        function finish(ok) {
            if (settled) {
                return;
            }
            settled = true;
            window.clearTimeout(timer);
            test.onerror = null;
            test.onloadedmetadata = null;
            test.oncanplay = null;
            onDone(ok ? index : null);
        }

        test.preload = "metadata";
        test.onerror = function () {
            finish(false);
        };
        test.onloadedmetadata = function () {
            finish(true);
        };
        test.oncanplay = function () {
            finish(true);
        };
        timer = window.setTimeout(function () {
            finish(false);
        }, 3000);
        test.src = sources[index];
        test.load();
    }

    function startPlayback() {
        audio.src = sources[current];
        var promise = audio.play();
        if (promise && typeof promise.catch === "function") {
            promise.catch(function () {
                current = -1;
                missingKnown = true;
                noMusic();
            });
        }
    }

    function findSource(index) {
        probe(index, function (found) {
            if (found === null) {
                if (index + 1 < sources.length) {
                    findSource(index + 1);
                    return;
                }
                current = -1;
                missingKnown = true;
                checking = false;
                noMusic();
                return;
            }
            current = found;
            checking = false;
            startPlayback();
        });
    }

    audio.addEventListener("play", function () {
        setPlaying(true);
        btn.classList.remove("is-missing");
        showMessage("");
    });

    audio.addEventListener("pause", function () {
        setPlaying(false);
    });

    btn.addEventListener("click", function () {
        if (!audio.paused) {
            audio.pause();
            return;
        }

        if (missingKnown) {
            noMusic();
            return;
        }

        if (current >= 0) {
            showMessage("");
            startPlayback();
            return;
        }

        if (checking) {
            return;
        }

        checking = true;
        findSource(0);
    });

    if (vol) {
        vol.addEventListener("input", function () {
            audio.volume = Math.max(0, Math.min(1, Number(this.value) / 100));
        });
    }
}

function initSecret() {
    var btn = document.getElementById("secret-btn");
    var box = document.getElementById("secret-box");

    if (!btn || !box) {
        return;
    }

    btn.addEventListener("click", function () {
        var open = !box.classList.contains("is-open");
        box.classList.toggle("is-open", open);
        box.setAttribute("aria-hidden", open ? "false" : "true");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.classList.toggle("is-open", open);
    });
}

// ---------------------------------------------------------------
// ۶) شروع
// ---------------------------------------------------------------
jQuery(function () {
    buildDeco();
    layoutStage();
    initMusic();
    initSecret();
    timeElapse();

    window.addEventListener("resize", layoutStage);
    window.addEventListener("orientationchange", function () {
        window.setTimeout(layoutStage, 150);
    });
});
