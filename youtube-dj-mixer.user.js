// ==UserScript==
// @name         YouTube DJ Mixer Real Tabs v14 Button Transitions BPM Sync
// @namespace    local.youtube.dj.real.tabs.v14.button.transitions.bpm.sync
// @version      14.0.0
// @description  Real YouTube tab DJ mixer with thumbnail preview, TXT import, button transition control, automatic BPM sync, drop mix, beat juggling, cues, loops, pitch and auto fader.
// @author       Kay
// @match        https://www.youtube.com/*
// @match        https://m.youtube.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const CHANNEL_PREFIX = "YtDjRealTabsMixerV14_";
  const VIDEO_MEMORY_PREFIX = "YtDjV14VideoMemory_";

  const TRANSITION_MODES = [
    ["auto", "AUTO"],
    ["long", "LONG"],
    ["smooth", "SMOOTH"],
    ["short", "SHORT"],
    ["cut", "CUT"],
    ["drop", "DROP"],
    ["beatjuggle", "JUGGLE"],
    ["beatjuggle4", "JUGGLE 4"],
    ["beatjuggle8", "JUGGLE 8"],
    ["beatjuggle16", "JUGGLE 16"]
  ];

  function main() {
    waitForBody(function () {
      if (isMixerMode()) {
        buildMixerMode();
        return;
      }

      const deckInfo = getDeckInfo();

      if (deckInfo.deck && deckInfo.session) {
        buildDeckController(deckInfo.deck, deckInfo.session);
        return;
      }

      buildLauncher();
    });
  }

  function waitForBody(callback) {
    if (document.body) {
      callback();
      return;
    }

    window.setTimeout(function () {
      waitForBody(callback);
    }, 100);
  }

  function isMixerMode() {
    return new URLSearchParams(location.search).get("yt_dj_mixer") === "1";
  }

  function getSearchValue(name) {
    return new URLSearchParams(location.search).get(name) || "";
  }

  function getHashValue(name) {
    const hash = location.hash.startsWith("#") ? location.hash.slice(1) : location.hash;
    return new URLSearchParams(hash).get(name) || "";
  }

  function getDeckInfo() {
    return {
      deck: getSearchValue("yt_dj_deck") || getHashValue("yt_dj_deck"),
      session: getSearchValue("yt_dj_session") || getHashValue("yt_dj_session")
    };
  }

  function getCurrentVideoId() {
    try {
      const url = new URL(location.href);

      if (url.pathname.startsWith("/shorts/")) {
        return url.pathname.split("/")[2] || "";
      }

      return url.searchParams.get("v") || "";
    } catch (error) {
      return "";
    }
  }

  function buildLauncher() {
    if (document.getElementById("YtDjRealTabsLauncherV14")) {
      return;
    }

    const style = document.createElement("style");
    style.textContent = `
      #YtDjRealTabsLauncherV14 {
        position: fixed !important;
        right: 18px !important;
        bottom: 92px !important;
        z-index: 2147483647 !important;
        background: linear-gradient(135deg, #ff3366, #7448ff) !important;
        color: #fff !important;
        border: 1px solid rgba(255,255,255,.35) !important;
        border-radius: 16px !important;
        padding: 14px 18px !important;
        font: 900 14px Arial, sans-serif !important;
        cursor: pointer !important;
        box-shadow: 0 18px 55px rgba(0,0,0,.55) !important;
      }
    `;
    document.documentElement.appendChild(style);

    const button = document.createElement("button");
    button.id = "YtDjRealTabsLauncherV14";
    button.textContent = "DJ MIXER TAB";
    button.addEventListener("click", openMixerFromCurrentPage);
    document.body.appendChild(button);

    document.addEventListener("keydown", function (event) {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      if (isTyping(event.target)) return;

      if (event.key.toLowerCase() === "m") {
        event.preventDefault();
        openMixerFromCurrentPage();
      }
    }, true);
  }

  function openMixerFromCurrentPage() {
    const session = "s" + Date.now() + "_" + Math.floor(Math.random() * 999999);
    const videoId = getCurrentVideoId();

    if (videoId) {
      const newHash = "yt_dj_deck=A&yt_dj_session=" + encodeURIComponent(session);
      history.replaceState(null, "", location.pathname + location.search + "#" + newHash);
      buildDeckController("A", session);
    }

    const mixerUrl =
      "https://www.youtube.com/?yt_dj_mixer=1&yt_dj_session=" +
      encodeURIComponent(session) +
      "&deckA=" +
      encodeURIComponent(videoId) +
      "&r=" +
      Date.now();

    const win = window.open(mixerUrl, "_blank");

    if (!win) {
      alert("Popup was blocked. Please allow popups for YouTube.");
    }
  }

  function buildDeckController(deck, session) {
    if (window.__ytDjDeckControllerStartedV14) {
      return;
    }

    window.__ytDjDeckControllerStartedV14 = true;

    const channel = new BroadcastChannel(CHANNEL_PREFIX + session);
    createDeckBadge(deck, session);

    channel.addEventListener("message", function (event) {
      const msg = event.data || {};

      if (msg.target !== deck && msg.target !== "ALL") {
        return;
      }

      handleDeckCommand(deck, session, channel, msg);
    });

    window.setInterval(function () {
      sendDeckStatus(deck, session, channel);
    }, 250);

    window.setTimeout(function () {
      sendDeckStatus(deck, session, channel);
    }, 800);
  }

  function createDeckBadge(deck, session) {
    if (document.getElementById("YtDjDeckBadgeV14")) {
      return;
    }

    const style = document.createElement("style");
    style.textContent = `
      #YtDjDeckBadgeV14 {
        position: fixed !important;
        left: 16px !important;
        bottom: 90px !important;
        z-index: 2147483647 !important;
        background: rgba(0,0,0,.86) !important;
        color: #fff !important;
        border: 1px solid rgba(255,255,255,.25) !important;
        border-radius: 16px !important;
        padding: 12px !important;
        font: 12px Arial, sans-serif !important;
        box-shadow: 0 18px 55px rgba(0,0,0,.55) !important;
      }

      #YtDjDeckBadgeV14 button {
        margin-top: 8px !important;
        margin-right: 6px !important;
        border: 0 !important;
        border-radius: 10px !important;
        padding: 7px 9px !important;
        color: #fff !important;
        background: linear-gradient(135deg, #ff3366, #7448ff) !important;
        font: 900 11px Arial, sans-serif !important;
        cursor: pointer !important;
      }
    `;
    document.documentElement.appendChild(style);

    const box = document.createElement("div");
    box.id = "YtDjDeckBadgeV14";

    const title = document.createElement("div");
    title.textContent = "DJ Deck " + deck + " connected";

    const text = document.createElement("div");
    text.textContent = "Normal YouTube video used as a deck.";

    const play = document.createElement("button");
    play.textContent = "Allow Audio";
    play.addEventListener("click", function () {
      const video = getVideoElement();

      if (video) {
        video.play().catch(function () {});
      }
    });

    const mixer = document.createElement("button");
    mixer.textContent = "Open Mixer";
    mixer.addEventListener("click", function () {
      window.open(
        "https://www.youtube.com/?yt_dj_mixer=1&yt_dj_session=" +
        encodeURIComponent(session) +
        "&r=" +
        Date.now(),
        "_blank"
      );
    });

    box.append(title, text, play, mixer);
    document.body.appendChild(box);
  }

  function handleDeckCommand(deck, session, channel, msg) {
    if (msg.type === "loadVideo" && msg.videoId) {
      location.href =
        "https://www.youtube.com/watch?v=" +
        encodeURIComponent(msg.videoId) +
        "#yt_dj_deck=" +
        encodeURIComponent(deck) +
        "&yt_dj_session=" +
        encodeURIComponent(session);
      return;
    }

    const video = getVideoElement();

    if (!video) {
      return;
    }

    if (msg.type === "play") {
      video.play().catch(function () {});
    }

    if (msg.type === "pause") {
      video.pause();
    }

    if (msg.type === "togglePlay") {
      if (video.paused) {
        video.play().catch(function () {});
      } else {
        video.pause();
      }
    }

    if (msg.type === "seek") {
      video.currentTime = Math.max(0, Number(msg.time) || 0);
    }

    if (msg.type === "seekRelative") {
      video.currentTime = Math.max(0, video.currentTime + (Number(msg.delta) || 0));
    }

    if (msg.type === "setVolume") {
      video.volume = clamp((Number(msg.volume) || 0) / 100, 0, 1);
    }

    if (msg.type === "setRate") {
      const rate = clamp(Number(msg.rate) || 1, 0.5, 1.5);
      video.playbackRate = rate;

      if ("preservesPitch" in video) video.preservesPitch = false;
      if ("mozPreservesPitch" in video) video.mozPreservesPitch = false;
      if ("webkitPreservesPitch" in video) video.webkitPreservesPitch = false;
    }

    if (msg.type === "requestStatus") {
      sendDeckStatus(deck, session, channel);
    }
  }

  function sendDeckStatus(deck, session, channel) {
    const video = getVideoElement();

    channel.postMessage({
      type: "status",
      deck: deck,
      session: session,
      ready: Boolean(video),
      videoId: getCurrentVideoId(),
      title: document.title || "",
      currentTime: video ? video.currentTime : NaN,
      duration: video ? video.duration : NaN,
      paused: video ? video.paused : true,
      volume: video ? video.volume : 0,
      playbackRate: video ? video.playbackRate : 1,
      sentAt: Date.now()
    });
  }

  function getVideoElement() {
    return document.querySelector("video.html5-main-video") || document.querySelector("video");
  }

  function buildMixerMode() {
    if (document.getElementById("YtDjMixerRootV14")) {
      return;
    }

    const session = getSearchValue("yt_dj_session") || ("s" + Date.now());
    const deckAId = getSearchValue("deckA") || "";

    document.title = "YouTube DJ Mixer";

    hideYouTubePage();

    const state = createMixerState(session);
    createMixerUi(state);
    bindMixerEvents(state);
    installMixerChannel(state);

    if (deckAId) {
      state.ui.inputA.value = deckAId;
      state.deckVideoId.A = deckAId;
      state.ui.statusA.textContent = "Waiting for Deck A";
    }

    window.setInterval(function () {
      handleMixerLoops(state);
      handleBeatJuggle(state);
      handleScriptedSet(state);
      updateMixerUi(state);
    }, 120);
  }

  function hideYouTubePage() {
    const style = document.createElement("style");
    style.textContent = `
      ytd-app,
      #content,
      #page-manager {
        display: none !important;
      }

      html,
      body {
        margin: 0 !important;
        width: 100% !important;
        min-height: 100% !important;
        overflow: auto !important;
        background: #080a12 !important;
      }
    `;
    document.documentElement.appendChild(style);
  }

  function createMixerState(session) {
    return {
      session: session,
      channel: null,
      selectedDeck: "A",
      crossfade: 0,
      masterVolume: 100,
      deckVolume: { A: 100, B: 100 },
      deckRate: { A: 1, B: 1 },
      deckReady: { A: false, B: false },
      deckVideoId: { A: "", B: "" },
      deckTitle: { A: "", B: "" },
      deckPaused: { A: true, B: true },
      deckTime: { A: NaN, B: NaN },
      deckDuration: { A: NaN, B: NaN },
      deckMeta: { A: null, B: null },
      lastSeen: { A: 0, B: 0 },
      loadedMemoryFor: { A: "", B: "" },
      loops: {
        A: { start: null, end: null, enabled: false, onceEnd: null },
        B: { start: null, end: null, enabled: false, onceEnd: null }
      },
      cues: {
        A: { h: null, j: null, k: null },
        B: { h: null, j: null, k: null }
      },
      bpm: { A: 120, B: 120 },
      taps: { A: [], B: [] },
      beatJuggle: {
        enabled: false,
        deck: "A",
        a: 0,
        b: 0,
        nextAt: 0,
        step: 0,
        maxSteps: 16,
        intervalMs: 500
      },
      setPlan: {
        enabled: false,
        tracks: [],
        index: 0,
        activeDeck: "A",
        nextDeck: "B",
        pending: { A: null, B: null },
        appliedKey: { A: "", B: "" },
        transitionRequest: null,
        fading: null,
        setName: "",
        defaultSegment: 180,
        defaultFade: 18,
        defaultStartOffset: 45,
        autoLevel: true,
        targetLoudness: -14,
        manualMode: "auto",
        forceBpmSync: true
      },
      ui: {}
    };
  }

  function createMixerUi(state) {
    const root = document.createElement("div");
    root.id = "YtDjMixerRootV14";
    document.body.appendChild(root);

    const style = document.createElement("style");
    style.textContent = `
      #YtDjMixerRootV14 {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        overflow: auto;
        padding: 18px;
        background:
          radial-gradient(circle at top left, rgba(255,45,95,.30), transparent 34%),
          radial-gradient(circle at bottom right, rgba(0,180,255,.24), transparent 40%),
          linear-gradient(145deg, #080a12, #230a3c);
        color: #fff;
        font-family: Arial, sans-serif;
      }

      #YtDjMixerRootV14 * {
        box-sizing: border-box;
      }

      .YtDjHeader {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        align-items: flex-start;
        margin-bottom: 14px;
      }

      .YtDjTitle {
        font-size: 32px;
        font-weight: 950;
        line-height: 1.1;
      }

      .YtDjSubtitle {
        margin-top: 6px;
        color: rgba(255,255,255,.72);
        font-size: 14px;
      }

      .YtDjTopStats {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }

      .YtDjStat {
        background: rgba(255,255,255,.08);
        border: 1px solid rgba(255,255,255,.14);
        border-radius: 18px;
        padding: 12px;
      }

      .YtDjStatLabel {
        color: rgba(255,255,255,.62);
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: .7px;
      }

      .YtDjStatValue {
        margin-top: 5px;
        color: #ffd36b;
        font-size: 20px;
        font-weight: 950;
      }

      .YtDjGrid2 {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }

      .YtDjGrid3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 9px;
      }

      .YtDjGrid4 {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 9px;
      }

      .YtDjGrid5 {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 9px;
      }

      .YtDjCard {
        background: rgba(255,255,255,.085);
        border: 1px solid rgba(255,255,255,.15);
        border-radius: 22px;
        padding: 14px;
        box-shadow: 0 18px 70px rgba(0,0,0,.35);
      }

      .YtDjSelected {
        border-color: #ffd36b !important;
        box-shadow: 0 0 0 2px rgba(255,211,107,.22), 0 18px 70px rgba(0,0,0,.35);
      }

      .YtDjDeckTitle {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 10px;
      }

      .YtDjDeckName {
        font-size: 23px;
        font-weight: 950;
      }

      .YtDjBadge {
        background: rgba(255,255,255,.10);
        border: 1px solid rgba(255,255,255,.18);
        border-radius: 999px;
        padding: 9px 13px;
        font-size: 13px;
        font-weight: 900;
      }

      .YtDjInputRow {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }

      .YtDjInput,
      .YtDjTextarea {
        border-radius: 12px;
        border: 1px solid rgba(255,255,255,.20);
        background: rgba(0,0,0,.35);
        color: #fff;
        padding: 11px 12px;
        font-size: 13px;
        outline: none;
      }

      .YtDjInput {
        flex: 1;
        min-width: 0;
      }

      .YtDjTextarea {
        width: 100%;
        min-height: 170px;
        resize: vertical;
        line-height: 1.35;
      }

      .YtDjBtn {
        cursor: pointer;
        border: 1px solid rgba(255,255,255,.18);
        border-radius: 13px;
        color: #fff;
        background: rgba(255,255,255,.13);
        padding: 10px 9px;
        min-height: 42px;
        font-size: 12px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        line-height: 1.15;
        transition: transform .08s ease, filter .12s ease, background .12s ease;
        user-select: none;
      }

      .YtDjBtn:hover {
        background: rgba(255,255,255,.23);
      }

      .YtDjBtn:active {
        transform: scale(.97);
      }

      .YtDjBtnWide {
        width: 100%;
      }

      .YtDjRed {
        background: linear-gradient(135deg, #ff3366, #ff7b39);
      }

      .YtDjBlue {
        background: linear-gradient(135deg, #178cff, #7448ff);
      }

      .YtDjGreen {
        background: linear-gradient(135deg, #00c781, #008f6a);
      }

      .YtDjYellow {
        background: linear-gradient(135deg, #ffc44d, #ff7b39);
        color: #111;
      }

      .YtDjModeGrid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 8px;
        margin-top: 10px;
      }

      .YtDjModeButton {
        min-height: 46px;
        background: rgba(255,255,255,.10);
      }

      .YtDjModeActive {
        background: linear-gradient(135deg, #ffd36b, #ff3366) !important;
        color: #111 !important;
        border-color: rgba(255,255,255,.55) !important;
        box-shadow: 0 0 0 2px rgba(255,211,107,.28);
      }

      .YtDjLabel {
        color: rgba(255,255,255,.62);
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: .6px;
        margin-bottom: 5px;
      }

      .YtDjValue {
        color: #ffd36b;
        font-weight: 900;
      }

      .YtDjRange {
        width: 100%;
        accent-color: #ff3366;
      }

      .YtDjTimelineRow {
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr) 64px;
        gap: 8px;
        align-items: center;
        margin-top: 10px;
      }

      .YtDjTimelineText {
        color: rgba(255,255,255,.78);
        font-size: 12px;
        font-weight: 900;
      }

      .YtDjPreviewCard {
        margin-bottom: 12px;
        background: rgba(0,0,0,.28);
        border: 1px solid rgba(255,255,255,.16);
        border-radius: 18px;
        overflow: hidden;
      }

      .YtDjPreviewImageWrap {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        background: rgba(0,0,0,.45);
        overflow: hidden;
      }

      .YtDjPreviewImage {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        filter: saturate(1.1) contrast(1.06);
      }

      .YtDjPreviewOverlay {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 10px;
        background: linear-gradient(transparent, rgba(0,0,0,.86));
        color: #fff;
      }

      .YtDjPreviewTitle {
        font-size: 13px;
        font-weight: 900;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .YtDjPreviewStatus {
        margin-top: 4px;
        color: #ffd36b;
        font-size: 12px;
        font-weight: 900;
      }

      .YtDjPreviewActions {
        display: grid;
        grid-template-columns: 1fr;
        gap: 8px;
        padding: 10px;
      }

      .YtDjMixer {
        margin-top: 14px;
      }

      .YtDjMixerTop {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        align-items: center;
        margin-bottom: 8px;
      }

      .YtDjSetRow {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 10px;
      }

      .YtDjHotkeys {
        margin-top: 14px;
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 8px;
        color: rgba(255,255,255,.80);
        font-size: 12px;
      }

      .YtDjHotkey {
        background: rgba(255,255,255,.075);
        border: 1px solid rgba(255,255,255,.12);
        border-radius: 13px;
        padding: 10px;
      }

      .YtDjKey {
        color: #ffd36b;
        font-weight: 950;
      }

      .YtDjToast {
        position: fixed;
        right: 22px;
        bottom: 22px;
        display: none;
        background: rgba(0,0,0,.92);
        border: 1px solid rgba(255,255,255,.22);
        color: #fff;
        border-radius: 15px;
        padding: 12px 16px;
        box-shadow: 0 18px 60px rgba(0,0,0,.55);
        font-size: 13px;
      }

      @media (max-width: 1200px) {
        .YtDjGrid2,
        .YtDjTopStats {
          grid-template-columns: 1fr;
        }

        .YtDjHotkeys {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .YtDjModeGrid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `;
    document.documentElement.appendChild(style);

    const header = div("YtDjHeader");
    const left = div();

    left.append(
      div("YtDjTitle", "YouTube DJ Mixer v14"),
      div("YtDjSubtitle", "Button transitions - Auto BPM sync - Beat juggle mixes - Mini preview")
    );

    const right = div();
    right.style.display = "flex";
    right.style.gap = "8px";
    right.style.alignItems = "center";
    right.append(div("YtDjBadge", "Session: " + state.session));

    header.append(left, right);
    root.appendChild(header);

    const stats = div("YtDjTopStats");
    const statA = createStat("Deck A BPM", "120");
    const statB = createStat("Deck B BPM", "120");
    const statCross = createStat("Crossfader", "A 100 / B 0");
    const statSet = createStat("DJ Set", "OFF");
    stats.append(statA.box, statB.box, statCross.box, statSet.box);
    root.appendChild(stats);

    state.ui.topBpmA = statA.value;
    state.ui.topBpmB = statB.value;
    state.ui.topCross = statCross.value;
    state.ui.topSet = statSet.value;

    const grid = div("YtDjGrid2");
    grid.append(createMixerDeck(state, "A"), createMixerDeck(state, "B"));
    root.appendChild(grid);

    root.appendChild(createCrossfader(state));
    root.appendChild(createTransitionPanel(state));
    root.appendChild(createSetPanel(state));
    root.appendChild(createHotkeys());

    const toastNode = div("YtDjToast");
    root.appendChild(toastNode);
    state.ui.toast = toastNode;
  }

  function createStat(labelText, valueText) {
    const box = div("YtDjStat");
    const label = div("YtDjStatLabel", labelText);
    const value = div("YtDjStatValue", valueText);
    box.append(label, value);
    return { box, value };
  }

  function createDeckPreview(deck) {
    const box = div("YtDjPreviewCard");
    const imageWrap = div("YtDjPreviewImageWrap");

    const img = document.createElement("img");
    img.className = "YtDjPreviewImage";
    img.src = getEmptyPreviewSvg(deck);
    img.alt = "Deck " + deck + " Preview";

    const overlay = div("YtDjPreviewOverlay");
    const title = div("YtDjPreviewTitle", "No video loaded");
    const status = div("YtDjPreviewStatus", "Deck " + deck + " waiting");

    overlay.append(title, status);
    imageWrap.append(img, overlay);

    const actions = div("YtDjPreviewActions");
    const open = button("Open or reconnect video tab", "YtDjBtn YtDjBlue YtDjBtnWide");
    actions.appendChild(open);

    box.append(imageWrap, actions);

    return {
      box: box,
      img: img,
      title: title,
      status: status,
      open: open
    };
  }

  function getThumbnailUrl(videoId) {
    if (!videoId) return "";
    return "https://i.ytimg.com/vi/" + encodeURIComponent(videoId) + "/hqdefault.jpg";
  }

  function getEmptyPreviewSvg(deck) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#28104f"/><stop offset="1" stop-color="#0b1020"/>' +
      '</linearGradient></defs>' +
      '<rect width="640" height="360" fill="url(#g)"/>' +
      '<circle cx="320" cy="180" r="62" fill="rgba(255,255,255,.14)"/>' +
      '<polygon points="300,145 300,215 360,180" fill="white" opacity=".9"/>' +
      '<text x="320" y="285" fill="white" font-family="Arial" font-size="28" font-weight="900" text-anchor="middle">Deck ' + deck + '</text>' +
      '</svg>';

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function openDeckVideoTab(state, deck) {
    const videoId = state.deckVideoId[deck] || extractVideoId(state.ui["input" + deck].value.trim());

    if (!videoId) {
      toast(state, "Deck " + deck + ": No video available");
      return;
    }

    openDeckTab(state, deck, videoId);
  }

  function createMixerDeck(state, deck) {
    const card = div("YtDjCard");
    card.dataset.deck = deck;

    const titleRow = div("YtDjDeckTitle");
    const name = div("YtDjDeckName", "Deck " + deck);
    const status = div("YtDjBadge", "disconnected");
    titleRow.append(name, status);

    const inputRow = div("YtDjInputRow");
    const input = document.createElement("input");
    input.className = "YtDjInput";
    input.placeholder = "YouTube link or video ID";
    const open = button("Open as deck", "YtDjBtn YtDjBlue");
    inputRow.append(input, open);

    const preview = createDeckPreview(deck);

    const row1 = div("YtDjGrid4");
    const play = button("Play", "YtDjBtn YtDjGreen");
    const pause = button("Pause", "YtDjBtn");
    const select = button("Select Deck", "YtDjBtn YtDjBlue");
    const stop = button("Stop", "YtDjBtn YtDjRed");
    row1.append(play, pause, select, stop);

    const timelineRow = div("YtDjTimelineRow");
    const currentTimeText = div("YtDjTimelineText", "--:--");
    const timeline = document.createElement("input");
    timeline.className = "YtDjRange";
    timeline.type = "range";
    timeline.min = "0";
    timeline.max = "1000";
    timeline.value = "0";
    const durationText = div("YtDjTimelineText", "--:--");
    timelineRow.append(currentTimeText, timeline, durationText);

    const seekFine = div("YtDjGrid4");
    seekFine.style.marginTop = "9px";
    const seekBack1 = button("-1s", "YtDjBtn");
    const seekFwd1 = button("+1s", "YtDjBtn");
    const seekBack10 = button("-10s", "YtDjBtn");
    const seekFwd10 = button("+10s", "YtDjBtn");
    seekFine.append(seekBack1, seekFwd1, seekBack10, seekFwd10);

    const seekRow = div("YtDjGrid4");
    seekRow.style.marginTop = "9px";
    const seekBack30 = button("-30s", "YtDjBtn");
    const seekBack60 = button("-60s", "YtDjBtn");
    const seekFwd30 = button("+30s", "YtDjBtn");
    const seekFwd60 = button("+60s", "YtDjBtn");
    seekRow.append(seekBack30, seekBack60, seekFwd30, seekFwd60);

    const row2 = div("YtDjGrid4");
    row2.style.marginTop = "9px";
    const loopStart = button("Loop Start", "YtDjBtn");
    const loopEnd = button("Loop End", "YtDjBtn");
    const loopToggle = button("Loop On/Off", "YtDjBtn YtDjRed");
    const once = button("Loop Once", "YtDjBtn");
    row2.append(loopStart, loopEnd, loopToggle, once);

    const row3 = div("YtDjGrid3");
    row3.style.marginTop = "9px";
    const setH = button("Set Cue H", "YtDjBtn");
    const setJ = button("Set Cue J", "YtDjBtn");
    const setK = button("Set Cue K", "YtDjBtn");
    row3.append(setH, setJ, setK);

    const row4 = div("YtDjGrid3");
    row4.style.marginTop = "9px";
    const cueH = button("Go Cue H", "YtDjBtn YtDjBlue");
    const cueJ = button("Go Cue J", "YtDjBtn YtDjBlue");
    const cueK = button("Go Cue K", "YtDjBtn YtDjBlue");
    row4.append(cueH, cueJ, cueK);

    const row5 = div("YtDjGrid4");
    row5.style.marginTop = "9px";
    const tap = button("Tap BPM", "YtDjBtn YtDjGreen");
    const bpmDown = button("- BPM", "YtDjBtn");
    const bpmUp = button("+ BPM", "YtDjBtn");
    const bpmReset = button("BPM Reset", "YtDjBtn YtDjRed");
    row5.append(tap, bpmDown, bpmUp, bpmReset);

    const row6 = div("YtDjGrid4");
    row6.style.marginTop = "9px";
    const beat1 = button("1 Beat Loop", "YtDjBtn");
    const beat2 = button("2 Beat Loop", "YtDjBtn");
    const beat4 = button("4 Beat Loop", "YtDjBtn");
    const beat8 = button("8 Beat Loop", "YtDjBtn");
    row6.append(beat1, beat2, beat4, beat8);

    const syncRow = div("YtDjGrid3");
    syncRow.style.marginTop = "9px";
    const syncOther = button(deck === "A" ? "BPM A to B" : "BPM B to A", "YtDjBtn YtDjYellow");
    const syncThis = button(deck === "A" ? "Sync A to B" : "Sync B to A", "YtDjBtn YtDjBlue");
    const pitchReset = button("Pitch 100%", "YtDjBtn YtDjRed");
    syncRow.append(syncOther, syncThis, pitchReset);

    const info = div();
    info.style.marginTop = "12px";
    info.style.fontSize = "13px";
    info.style.lineHeight = "1.45";

    const titleLine = valueLine("Title");
    const timeLine = valueLine("Time");
    const instrumentLine = valueLine("Instruments");
    const vocalLine = valueLine("Vocal");
    const energyLine = valueLine("Energy");
    const mixLine = valueLine("Mix");
    const loopLine = valueLine("Loop");
    const cueLine = valueLine("Cues");
    const bpmLine = valueLine("BPM");
    const pitchLine = valueLine("Pitch");
    const levelLine = valueLine("Level");

    info.append(
      titleLine.row,
      timeLine.row,
      instrumentLine.row,
      vocalLine.row,
      energyLine.row,
      mixLine.row,
      loopLine.row,
      cueLine.row,
      bpmLine.row,
      pitchLine.row,
      levelLine.row
    );

    const volLabel = div("YtDjLabel", "Deck Base Volume");
    volLabel.style.marginTop = "10px";

    const volume = document.createElement("input");
    volume.className = "YtDjRange";
    volume.type = "range";
    volume.min = "0";
    volume.max = "100";
    volume.value = "100";

    const pitchLabel = div("YtDjLabel", "Pitch / Speed 80-120%");
    pitchLabel.style.marginTop = "10px";

    const pitch = document.createElement("input");
    pitch.className = "YtDjRange";
    pitch.type = "range";
    pitch.min = "80";
    pitch.max = "120";
    pitch.step = "0.1";
    pitch.value = "100";

    const pitchButtons = div("YtDjGrid5");
    pitchButtons.style.marginTop = "9px";
    const pitchDown5 = button("-5%", "YtDjBtn");
    const pitchDown = button("-0.1%", "YtDjBtn");
    const pitchZero = button("100%", "YtDjBtn YtDjRed");
    const pitchUp = button("+0.1%", "YtDjBtn");
    const pitchUp5 = button("+5%", "YtDjBtn");
    pitchButtons.append(pitchDown5, pitchDown, pitchZero, pitchUp, pitchUp5);

    card.append(
      titleRow,
      inputRow,
      preview.box,
      row1,
      timelineRow,
      seekFine,
      seekRow,
      row2,
      row3,
      row4,
      row5,
      row6,
      syncRow,
      info,
      volLabel,
      volume,
      pitchLabel,
      pitch,
      pitchButtons
    );

    state.ui["card" + deck] = card;
    state.ui["status" + deck] = status;
    state.ui["input" + deck] = input;
    state.ui["previewImg" + deck] = preview.img;
    state.ui["previewTitle" + deck] = preview.title;
    state.ui["previewStatus" + deck] = preview.status;
    state.ui["title" + deck] = titleLine.value;
    state.ui["time" + deck] = timeLine.value;
    state.ui["instruments" + deck] = instrumentLine.value;
    state.ui["vocal" + deck] = vocalLine.value;
    state.ui["energy" + deck] = energyLine.value;
    state.ui["mix" + deck] = mixLine.value;
    state.ui["loop" + deck] = loopLine.value;
    state.ui["cues" + deck] = cueLine.value;
    state.ui["bpm" + deck] = bpmLine.value;
    state.ui["pitchText" + deck] = pitchLine.value;
    state.ui["level" + deck] = levelLine.value;
    state.ui["volume" + deck] = volume;
    state.ui["pitch" + deck] = pitch;
    state.ui["timeline" + deck] = timeline;
    state.ui["currentTimeText" + deck] = currentTimeText;
    state.ui["durationText" + deck] = durationText;

    state.ui["buttons" + deck] = {
      open,
      previewOpen: preview.open,
      play,
      pause,
      select,
      stop,
      seekBack1,
      seekFwd1,
      seekBack10,
      seekFwd10,
      seekBack30,
      seekBack60,
      seekFwd30,
      seekFwd60,
      loopStart,
      loopEnd,
      loopToggle,
      once,
      setH,
      setJ,
      setK,
      cueH,
      cueJ,
      cueK,
      tap,
      bpmDown,
      bpmUp,
      bpmReset,
      beat1,
      beat2,
      beat4,
      beat8,
      syncOther,
      syncThis,
      pitchReset,
      pitchDown5,
      pitchDown,
      pitchZero,
      pitchUp,
      pitchUp5
    };

    return card;
  }

  function createCrossfader(state) {
    const card = div("YtDjCard YtDjMixer");

    const top = div("YtDjMixerTop");
    const left = div();
    left.append(div("YtDjLabel", "Crossfader"), div("YtDjValue", "A 100% / B 0%"));
    const text = left.children[1];

    const right = div();
    right.style.display = "flex";
    right.style.gap = "8px";

    const aFull = button("A FULL", "YtDjBtn");
    const center = button("CENTER", "YtDjBtn YtDjRed");
    const bFull = button("B FULL", "YtDjBtn");
    right.append(aFull, center, bFull);

    top.append(left, right);

    const crossfade = document.createElement("input");
    crossfade.className = "YtDjRange";
    crossfade.type = "range";
    crossfade.min = "0";
    crossfade.max = "100";
    crossfade.value = "0";

    const masterLabel = div("YtDjLabel", "Master Volume");
    masterLabel.style.marginTop = "12px";

    const master = document.createElement("input");
    master.className = "YtDjRange";
    master.type = "range";
    master.min = "0";
    master.max = "100";
    master.value = "100";

    card.append(top, crossfade, masterLabel, master);

    state.ui.crossfade = crossfade;
    state.ui.crossfadeText = text;
    state.ui.master = master;
    state.ui.aFull = aFull;
    state.ui.center = center;
    state.ui.bFull = bFull;

    return card;
  }

  function createTransitionPanel(state) {
    const card = div("YtDjCard YtDjMixer");

    const title = div("YtDjDeckTitle");
    title.append(div("YtDjDeckName", "Transition Control"), div("YtDjBadge", "Button Mode"));
    card.appendChild(title);

    const modeGrid = div("YtDjModeGrid");
    state.ui.transitionButtons = {};

    TRANSITION_MODES.forEach(function (item) {
      const mode = item[0];
      const label = item[1];
      const modeButton = button(label, "YtDjBtn YtDjModeButton");

      modeButton.addEventListener("click", function () {
        setTransitionMode(state, mode);
      });

      state.ui.transitionButtons[mode] = modeButton;
      modeGrid.appendChild(modeButton);
    });

    card.appendChild(modeGrid);

    const row = div("YtDjSetRow");

    const previous = button("Previous Transition", "YtDjBtn YtDjYellow");
    const next = button("Next Transition", "YtDjBtn YtDjBlue");
    const drop = button("Drop Mix Now", "YtDjBtn YtDjGreen");
    const juggle = button("Beat Juggle Now", "YtDjBtn YtDjRed");
    const stopJuggle = button("Stop Juggle", "YtDjBtn");

    row.append(previous, next, drop, juggle, stopJuggle);
    card.appendChild(row);

    const hint = div();
    hint.style.marginTop = "10px";
    hint.style.color = "rgba(255,255,255,.72)";
    hint.style.fontSize = "12px";
    hint.textContent =
      "AutoMix syncs BPM before every transition. Juggle buttons use juggleA, juggleB and juggleBeats or fallback points.";
    card.appendChild(hint);

    const status = div("YtDjValue", "Transition mode: AUTO - Auto BPM Sync ON");
    status.style.marginTop = "10px";
    card.appendChild(status);

    state.ui.transitionPrevious = previous;
    state.ui.transitionNext = next;
    state.ui.transitionDrop = drop;
    state.ui.transitionJuggle = juggle;
    state.ui.transitionStopJuggle = stopJuggle;
    state.ui.transitionStatus = status;

    return card;
  }

  function createSetPanel(state) {
    const card = div("YtDjCard YtDjMixer");

    const title = div("YtDjDeckTitle");
    title.append(div("YtDjDeckName", "Smart DJ Set TXT Import"), div("YtDjBadge", "Scripted AutoMix"));
    card.appendChild(title);

    const row = div("YtDjSetRow");

    const importTxt = button("Import TXT", "YtDjBtn YtDjBlue");
    const loadTextarea = button("Load Text", "YtDjBtn YtDjYellow");
    const start = button("START DJ SET", "YtDjBtn YtDjGreen");
    const stop = button("STOP DJ SET", "YtDjBtn YtDjRed");

    row.append(importTxt, loadTextarea, start, stop);
    card.appendChild(row);

    const info = div();
    info.style.marginTop = "10px";
    info.style.color = "rgba(255,255,255,.72)";
    info.style.fontSize = "12px";
    info.style.lineHeight = "1.45";
    info.textContent =
      "TXT fields: instruments, vocal, energy, mixType, drop, loudness, gain, juggleA, juggleB, juggleBeats.";
    card.appendChild(info);

    const textareaLabel = div("YtDjLabel", "Set TXT");
    textareaLabel.style.marginTop = "12px";
    card.appendChild(textareaLabel);

    const textarea = document.createElement("textarea");
    textarea.className = "YtDjTextarea";
    textarea.placeholder =
      "# YT_DJ_SET_V1\n" +
      "name=Smart Dance Set\n" +
      "segment=180\n" +
      "fade=18\n" +
      "startOffset=45\n" +
      "autoLevel=true\n" +
      "targetLoudness=-14\n\n" +
      "TRACK 1\n" +
      "title=\n" +
      "url=\n" +
      "bpm=128\n" +
      "pitch=auto\n" +
      "start=00:45\n" +
      "faderStart=03:45\n" +
      "fade=24\n" +
      "mixType=long\n" +
      "instruments=kick,bass,synth,lead\n" +
      "vocal=low\n" +
      "energy=7\n" +
      "drop=01:15\n" +
      "juggleA=01:00\n" +
      "juggleB=01:08\n" +
      "juggleBeats=16\n" +
      "loudness=-11\n" +
      "gain=-2\n" +
      "volume=100\n" +
      "cueH=00:45\n" +
      "cueJ=03:45\n" +
      "cueK=01:15";
    card.appendChild(textarea);

    const status = div("YtDjValue", "No set loaded");
    status.style.marginTop = "10px";
    card.appendChild(status);

    state.ui.setImportTxt = importTxt;
    state.ui.setLoadTextarea = loadTextarea;
    state.ui.setStart = start;
    state.ui.setStop = stop;
    state.ui.setTextarea = textarea;
    state.ui.setStatus = status;

    return card;
  }

  function createHotkeys() {
    const box = div("YtDjHotkeys");

    [
      ["1 / 2", "Select deck"],
      ["Q / W", "Play/Pause A/B"],
      ["Left / Right", "Active deck +/-10s"],
      ["Shift + Left/Right", "Active deck +/-1s"],
      ["S / E", "Loop start/end"],
      ["L / R", "Loop/reset"],
      ["Shift + H/J/K", "Set cue"],
      ["H/J/K", "Jump to cue"],
      ["B", "Tap BPM"],
      [", / .", "Crossfader"],
      ["Z / C / M", "A/Center/B"],
      ["[ / ]", "Pitch -/+ 0.1%"]
    ].forEach(function (item) {
      const boxItem = div("YtDjHotkey");
      boxItem.append(div("YtDjKey", item[0]), div(null, item[1]));
      box.appendChild(boxItem);
    });

    return box;
  }

  function bindMixerEvents(state) {
    setTransitionMode(state, "auto");

    ["A", "B"].forEach(function (deck) {
      const btn = state.ui["buttons" + deck];

      btn.open.addEventListener("click", function () {
        const videoId = extractVideoId(state.ui["input" + deck].value.trim());

        if (!videoId) {
          toast(state, "No valid YouTube ID");
          return;
        }

        openDeckTab(state, deck, videoId);
      });

      btn.previewOpen.addEventListener("click", function () {
        openDeckVideoTab(state, deck);
      });

      btn.play.addEventListener("click", function () { sendCommand(state, deck, "play"); });
      btn.pause.addEventListener("click", function () { sendCommand(state, deck, "pause"); });
      btn.select.addEventListener("click", function () { selectDeck(state, deck); });
      btn.stop.addEventListener("click", function () {
        sendCommand(state, deck, "pause");
        sendCommand(state, deck, "seek", { time: 0 });
      });

      btn.seekBack1.addEventListener("click", function () { seekRelative(state, deck, -1); });
      btn.seekFwd1.addEventListener("click", function () { seekRelative(state, deck, 1); });
      btn.seekBack10.addEventListener("click", function () { seekRelative(state, deck, -10); });
      btn.seekFwd10.addEventListener("click", function () { seekRelative(state, deck, 10); });
      btn.seekBack30.addEventListener("click", function () { seekRelative(state, deck, -30); });
      btn.seekBack60.addEventListener("click", function () { seekRelative(state, deck, -60); });
      btn.seekFwd30.addEventListener("click", function () { seekRelative(state, deck, 30); });
      btn.seekFwd60.addEventListener("click", function () { seekRelative(state, deck, 60); });

      btn.loopStart.addEventListener("click", function () { setLoopStart(state, deck); });
      btn.loopEnd.addEventListener("click", function () { setLoopEnd(state, deck); });
      btn.loopToggle.addEventListener("click", function () { toggleLoop(state, deck); });
      btn.once.addEventListener("click", function () { playLoopOnce(state, deck); });

      btn.setH.addEventListener("click", function () { setCue(state, deck, "h"); });
      btn.setJ.addEventListener("click", function () { setCue(state, deck, "j"); });
      btn.setK.addEventListener("click", function () { setCue(state, deck, "k"); });

      btn.cueH.addEventListener("click", function () { jumpCue(state, deck, "h"); });
      btn.cueJ.addEventListener("click", function () { jumpCue(state, deck, "j"); });
      btn.cueK.addEventListener("click", function () { jumpCue(state, deck, "k"); });

      btn.tap.addEventListener("click", function () { tapBpm(state, deck); });
      btn.bpmDown.addEventListener("click", function () { changeBpm(state, deck, -1); });
      btn.bpmUp.addEventListener("click", function () { changeBpm(state, deck, 1); });
      btn.bpmReset.addEventListener("click", function () { setBpm(state, deck, 120); });

      btn.beat1.addEventListener("click", function () { setBeatLoop(state, deck, 1); });
      btn.beat2.addEventListener("click", function () { setBeatLoop(state, deck, 2); });
      btn.beat4.addEventListener("click", function () { setBeatLoop(state, deck, 4); });
      btn.beat8.addEventListener("click", function () { setBeatLoop(state, deck, 8); });

      btn.syncOther.addEventListener("click", function () {
        if (deck === "A") syncBpm(state, "A", "B");
        else syncBpm(state, "B", "A");
      });

      btn.syncThis.addEventListener("click", function () {
        if (deck === "A") syncBpm(state, "B", "A");
        else syncBpm(state, "A", "B");
      });

      btn.pitchReset.addEventListener("click", function () { setPitch(state, deck, 100); });
      btn.pitchDown5.addEventListener("click", function () { changePitch(state, deck, -5); });
      btn.pitchDown.addEventListener("click", function () { changePitch(state, deck, -0.1); });
      btn.pitchZero.addEventListener("click", function () { setPitch(state, deck, 100); });
      btn.pitchUp.addEventListener("click", function () { changePitch(state, deck, 0.1); });
      btn.pitchUp5.addEventListener("click", function () { changePitch(state, deck, 5); });

      state.ui["volume" + deck].addEventListener("input", function () {
        state.deckVolume[deck] = Number(state.ui["volume" + deck].value);
        applyCrossfade(state);
      });

      state.ui["pitch" + deck].addEventListener("input", function () {
        setPitch(state, deck, Number(state.ui["pitch" + deck].value));
      });

      state.ui["timeline" + deck].addEventListener("input", function () {
        const duration = state.deckDuration[deck];

        if (!Number.isFinite(duration) || duration <= 0) return;

        const value = Number(state.ui["timeline" + deck].value);
        const time = duration * (value / 1000);
        sendCommand(state, deck, "seek", { time: time });
      });
    });

    state.ui.crossfade.addEventListener("input", function () {
      state.crossfade = Number(state.ui.crossfade.value);
      applyCrossfade(state);
      updateMixerUi(state);
    });

    state.ui.master.addEventListener("input", function () {
      state.masterVolume = Number(state.ui.master.value);
      applyCrossfade(state);
    });

    state.ui.aFull.addEventListener("click", function () { setCrossfade(state, 0); });
    state.ui.center.addEventListener("click", function () { setCrossfade(state, 50); });
    state.ui.bFull.addEventListener("click", function () { setCrossfade(state, 100); });

    state.ui.transitionPrevious.addEventListener("click", function () {
      requestPreviousTransition(state);
    });

    state.ui.transitionNext.addEventListener("click", function () {
      requestNextTransition(state, getSelectedTransitionMode(state));
    });

    state.ui.transitionDrop.addEventListener("click", function () {
      setTransitionMode(state, "drop");
      requestNextTransition(state, "drop");
    });

    state.ui.transitionJuggle.addEventListener("click", function () {
      const mode = getSelectedTransitionMode(state);
      const juggleMode = mode.startsWith("beatjuggle") ? mode : "beatjuggle";

      if (state.setPlan.enabled) {
        requestNextTransition(state, juggleMode);
      } else {
        startBeatJuggle(state, state.selectedDeck, state.deckMeta[state.selectedDeck], juggleMode);
      }
    });

    state.ui.transitionStopJuggle.addEventListener("click", function () {
      stopBeatJuggle(state);
    });

    state.ui.setImportTxt.addEventListener("click", function () { importSetTxtFile(state); });
    state.ui.setLoadTextarea.addEventListener("click", function () { loadSetFromTextarea(state); });
    state.ui.setStart.addEventListener("click", function () { startScriptedSet(state); });
    state.ui.setStop.addEventListener("click", function () { stopScriptedSet(state); });

    document.addEventListener("keydown", function (event) {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      if (isTyping(event.target)) return;

      const key = event.key.toLowerCase();
      const deck = state.selectedDeck;

      if (key === "1") return consume(event, function () { selectDeck(state, "A"); });
      if (key === "2") return consume(event, function () { selectDeck(state, "B"); });
      if (key === "q") return consume(event, function () { sendCommand(state, "A", "togglePlay"); });
      if (key === "w") return consume(event, function () { sendCommand(state, "B", "togglePlay"); });

      if (key === "arrowleft" && event.shiftKey) return consume(event, function () { seekRelative(state, deck, -1); });
      if (key === "arrowright" && event.shiftKey) return consume(event, function () { seekRelative(state, deck, 1); });
      if (key === "arrowleft") return consume(event, function () { seekRelative(state, deck, -10); });
      if (key === "arrowright") return consume(event, function () { seekRelative(state, deck, 10); });

      if (key === "[") return consume(event, function () { changePitch(state, deck, -0.1); });
      if (key === "]") return consume(event, function () { changePitch(state, deck, 0.1); });

      if (event.shiftKey && ["h", "j", "k"].includes(key)) {
        return consume(event, function () { setCue(state, deck, key); });
      }

      if (["h", "j", "k"].includes(key)) {
        return consume(event, function () { jumpCue(state, deck, key); });
      }

      const actions = {
        s: function () { setLoopStart(state, deck); },
        e: function () { setLoopEnd(state, deck); },
        l: function () { toggleLoop(state, deck); },
        r: function () { resetLoop(state, deck); },
        a: function () { playLoopOnce(state, deck); },
        b: function () { tapBpm(state, deck); },
        "+": function () { changeBpm(state, deck, 1); },
        "=": function () { changeBpm(state, deck, 1); },
        "-": function () { changeBpm(state, deck, -1); },
        ",": function () { setCrossfade(state, Math.max(0, state.crossfade - 5)); },
        ".": function () { setCrossfade(state, Math.min(100, state.crossfade + 5)); },
        z: function () { setCrossfade(state, 0); },
        c: function () { setCrossfade(state, 50); },
        m: function () { setCrossfade(state, 100); }
      };

      if (actions[key]) consume(event, actions[key]);
    }, true);
  }

  function setTransitionMode(state, mode) {
    const clean = normalizeMixType(mode);
    state.setPlan.manualMode = clean;

    if (state.ui.transitionButtons) {
      Object.keys(state.ui.transitionButtons).forEach(function (key) {
        state.ui.transitionButtons[key].classList.toggle("YtDjModeActive", key === clean);
      });
    }

    updateMixerUi(state);
  }

  function getSelectedTransitionMode(state) {
    return normalizeMixType(state.setPlan.manualMode || "auto");
  }

  function installMixerChannel(state) {
    state.channel = new BroadcastChannel(CHANNEL_PREFIX + state.session);

    state.channel.addEventListener("message", function (event) {
      const msg = event.data || {};

      if (msg.type !== "status") return;

      const deck = msg.deck;

      if (deck !== "A" && deck !== "B") return;

      const oldVideoId = state.deckVideoId[deck];

      state.deckReady[deck] = Boolean(msg.ready);
      state.deckVideoId[deck] = msg.videoId || "";
      state.deckTitle[deck] = msg.title || "";
      state.deckPaused[deck] = Boolean(msg.paused);
      state.deckTime[deck] = Number(msg.currentTime);
      state.deckDuration[deck] = Number(msg.duration);
      state.deckRate[deck] = Number(msg.playbackRate) || state.deckRate[deck] || 1;
      state.lastSeen[deck] = Date.now();

      if (state.deckVideoId[deck] && state.deckVideoId[deck] !== oldVideoId) {
        loadVideoMemory(state, deck, state.deckVideoId[deck]);
      }

      state.ui["pitch" + deck].value = String(Math.round(state.deckRate[deck] * 1000) / 10);

      applyPendingSetTrack(state, deck);
      applyCrossfade(state);
      updateMixerUi(state);
    });

    window.setInterval(function () {
      sendCommand(state, "ALL", "requestStatus");
      markDisconnectedDecks(state);
    }, 1000);
  }

  function markDisconnectedDecks(state) {
    const now = Date.now();

    ["A", "B"].forEach(function (deck) {
      if (state.lastSeen[deck] > 0 && now - state.lastSeen[deck] > 3500) {
        state.deckReady[deck] = false;
      }
    });
  }

  function openDeckTab(state, deck, videoId) {
    const url =
      "https://www.youtube.com/watch?v=" +
      encodeURIComponent(videoId) +
      "#yt_dj_deck=" +
      encodeURIComponent(deck) +
      "&yt_dj_session=" +
      encodeURIComponent(state.session);

    const win = window.open(url, "_blank");

    if (!win) {
      alert("Popup was blocked. Please allow popups for YouTube.");
      return false;
    }

    state.ui["input" + deck].value = videoId;
    state.ui["status" + deck].textContent = "opening...";
    toast(state, "Deck " + deck + " opened");
    return true;
  }

  function sendCommand(state, deck, type, data) {
    if (!state.channel) return;

    const payload = Object.assign({}, data || {}, {
      type: type,
      target: deck
    });

    state.channel.postMessage(payload);
  }

  function selectDeck(state, deck) {
    state.selectedDeck = deck;
    updateMixerUi(state);
    toast(state, "Active deck: " + deck);
  }

  function seekRelative(state, deck, delta) {
    sendCommand(state, deck, "seekRelative", { delta: delta });
  }

  function setPitch(state, deck, percent) {
    const cleanPercent = clamp(Number(percent), 80, 120);
    const rate = cleanPercent / 100;

    state.deckRate[deck] = rate;
    state.ui["pitch" + deck].value = String(Math.round(cleanPercent * 10) / 10);

    sendCommand(state, deck, "setRate", { rate: rate });
    saveVideoMemory(state, deck);
    updateMixerUi(state);
  }

  function changePitch(state, deck, deltaPercent) {
    const currentPercent = (state.deckRate[deck] || 1) * 100;
    setPitch(state, deck, currentPercent + deltaPercent);
  }

  function setBpm(state, deck, bpm) {
    state.bpm[deck] = clamp(Number(bpm) || 120, 40, 240);
    saveVideoMemory(state, deck);
    updateMixerUi(state);
  }

  function syncBpm(state, sourceDeck, targetDeck) {
    const sourceEffective = getEffectiveBpm(state, sourceDeck);
    const targetBase = state.bpm[targetDeck] || 120;

    if (!Number.isFinite(sourceEffective) || !Number.isFinite(targetBase) || targetBase <= 0) {
      toast(state, "BPM sync is not possible");
      return;
    }

    const targetRatePercent = clamp((sourceEffective / targetBase) * 100, 80, 120);
    setPitch(state, targetDeck, targetRatePercent);
    toast(state, "BPM sync: Deck " + targetDeck + " matched to Deck " + sourceDeck);
  }

  function autoSyncBpmForTransition(state, sourceDeck, targetDeck) {
    const sourceEffective = getEffectiveBpm(state, sourceDeck);
    const targetBase = state.bpm[targetDeck] || 120;

    if (!Number.isFinite(sourceEffective) || !Number.isFinite(targetBase) || targetBase <= 0) {
      return;
    }

    const targetRatePercent = clamp((sourceEffective / targetBase) * 100, 80, 120);
    const rate = targetRatePercent / 100;

    state.deckRate[targetDeck] = rate;
    state.ui["pitch" + targetDeck].value = String(Math.round(targetRatePercent * 10) / 10);

    sendCommand(state, targetDeck, "setRate", { rate: rate });
  }

  function getEffectiveBpm(state, deck) {
    return Math.round((state.bpm[deck] || 120) * (state.deckRate[deck] || 1) * 10) / 10;
  }

  function setLoopStart(state, deck) {
    const time = state.deckTime[deck];

    if (!Number.isFinite(time)) {
      toast(state, "Deck " + deck + " is not ready");
      return;
    }

    state.loops[deck].start = round(time);
    saveVideoMemory(state, deck);
    updateMixerUi(state);
    toast(state, "Deck " + deck + " loop start");
  }

  function setLoopEnd(state, deck) {
    const time = state.deckTime[deck];

    if (!Number.isFinite(time)) {
      toast(state, "Deck " + deck + " is not ready");
      return;
    }

    const loop = state.loops[deck];
    loop.end = round(time);

    if (Number.isFinite(loop.start) && loop.end < loop.start) {
      const old = loop.start;
      loop.start = loop.end;
      loop.end = old;
    }

    loop.enabled = isValidLoop(loop);

    saveVideoMemory(state, deck);
    updateMixerUi(state);
    toast(state, "Deck " + deck + " loop end");
  }

  function toggleLoop(state, deck) {
    const loop = state.loops[deck];

    if (!isValidLoop(loop)) {
      toast(state, "Deck " + deck + ": Set loop start and end first");
      return;
    }

    loop.enabled = !loop.enabled;
    saveVideoMemory(state, deck);
    updateMixerUi(state);
    toast(state, "Deck " + deck + " loop " + (loop.enabled ? "ON" : "OFF"));
  }

  function resetLoop(state, deck) {
    state.loops[deck] = { start: null, end: null, enabled: false, onceEnd: null };
    saveVideoMemory(state, deck);
    updateMixerUi(state);
  }

  function playLoopOnce(state, deck) {
    const loop = state.loops[deck];

    if (!isValidLoop(loop)) {
      toast(state, "Deck " + deck + ": Set a loop first");
      return;
    }

    loop.enabled = false;
    loop.onceEnd = loop.end;

    sendCommand(state, deck, "seek", { time: loop.start });
    sendCommand(state, deck, "play");

    updateMixerUi(state);
  }

  function handleMixerLoops(state) {
    ["A", "B"].forEach(function (deck) {
      const loop = state.loops[deck];
      const time = state.deckTime[deck];

      if (!Number.isFinite(time)) return;

      if (Number.isFinite(loop.onceEnd) && time >= loop.onceEnd - 0.08) {
        sendCommand(state, deck, "pause");
        loop.onceEnd = null;
        return;
      }

      if (loop.enabled && isValidLoop(loop) && time >= loop.end - 0.08) {
        sendCommand(state, deck, "seek", { time: loop.start });
        sendCommand(state, deck, "play");
      }
    });
  }

  function isValidLoop(loop) {
    return Number.isFinite(loop.start) && Number.isFinite(loop.end) && loop.end > loop.start + 0.1;
  }

  function setCue(state, deck, cue) {
    const time = state.deckTime[deck];

    if (!Number.isFinite(time)) {
      toast(state, "Deck " + deck + " is not ready");
      return;
    }

    state.cues[deck][cue] = round(time);
    saveVideoMemory(state, deck);
    updateMixerUi(state);
  }

  function jumpCue(state, deck, cue) {
    const time = state.cues[deck][cue];

    if (!Number.isFinite(time)) {
      toast(state, "Cue " + cue.toUpperCase() + " is missing");
      return;
    }

    sendCommand(state, deck, "seek", { time: time });
  }

  function tapBpm(state, deck) {
    const now = performance.now();
    const taps = state.taps[deck];

    taps.push(now);

    while (taps.length > 8) taps.shift();
    while (taps.length > 1 && now - taps[0] > 7000) taps.shift();

    if (taps.length < 2) {
      toast(state, "Keep tapping on the beat");
      return;
    }

    const diffs = [];

    for (let i = 1; i < taps.length; i += 1) {
      diffs.push(taps[i] - taps[i - 1]);
    }

    const avg = diffs.reduce(function (a, b) { return a + b; }, 0) / diffs.length;
    state.bpm[deck] = Math.round((60000 / avg) * 10) / 10;

    saveVideoMemory(state, deck);
    updateMixerUi(state);
  }

  function changeBpm(state, deck, delta) {
    const current = Number.isFinite(state.bpm[deck]) ? state.bpm[deck] : 120;
    state.bpm[deck] = clamp(Math.round((current + delta) * 10) / 10, 40, 240);
    saveVideoMemory(state, deck);
    updateMixerUi(state);
  }

  function setBeatLoop(state, deck, beats) {
    const time = state.deckTime[deck];

    if (!Number.isFinite(time)) {
      toast(state, "Deck " + deck + " is not ready");
      return;
    }

    const length = beats * (60 / getEffectiveBpm(state, deck));

    state.loops[deck].start = round(time);
    state.loops[deck].end = round(time + length);
    state.loops[deck].enabled = true;

    saveVideoMemory(state, deck);
    updateMixerUi(state);
  }

  function setCrossfade(state, value) {
    state.crossfade = clamp(Math.round(value), 0, 100);
    state.ui.crossfade.value = String(state.crossfade);
    applyCrossfade(state);
    updateMixerUi(state);
  }

  function applyCrossfade(state) {
    const master = state.masterVolume / 100;
    const x = state.crossfade / 100;

    const curveA = Math.cos(x * Math.PI / 2);
    const curveB = Math.sin(x * Math.PI / 2);

    const volumeA = Math.round(state.deckVolume.A * curveA * master);
    const volumeB = Math.round(state.deckVolume.B * curveB * master);

    sendCommand(state, "A", "setVolume", { volume: volumeA });
    sendCommand(state, "B", "setVolume", { volume: volumeB });
  }

  function importSetTxtFile(state) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".txt,text/plain";

    input.addEventListener("change", async function () {
      const file = input.files && input.files[0];

      if (!file) return;

      const text = await file.text();
      state.ui.setTextarea.value = text;
      loadSetFromText(state, text);
    });

    input.click();
  }

  function loadSetFromTextarea(state) {
    loadSetFromText(state, state.ui.setTextarea.value || "");
  }

  function loadSetFromText(state, text) {
    const result = parseSetText(text);

    state.setPlan.tracks = result.tracks;
    state.setPlan.setName = result.name || "DJ Set";
    state.setPlan.defaultSegment = result.segment || 180;
    state.setPlan.defaultFade = result.fade || 18;
    state.setPlan.defaultStartOffset = result.startOffset || 45;
    state.setPlan.autoLevel = result.autoLevel;
    state.setPlan.targetLoudness = result.targetLoudness;

    state.ui.setStatus.textContent =
      result.tracks.length +
      " tracks loaded - Set: " +
      state.setPlan.setName;

    toast(state, result.tracks.length + " tracks loaded from TXT");
    updateMixerUi(state);
  }

  function parseSetText(text) {
    const lines = String(text || "").split(/\r?\n/);

    const globals = {
      name: "DJ Set",
      segment: 180,
      fade: 18,
      startOffset: 45,
      autoLevel: true,
      targetLoudness: -14
    };

    const rawTracks = [];
    let current = null;

    lines.forEach(function (rawLine) {
      const line = rawLine.trim();

      if (!line) return;
      if (line.startsWith("#")) return;

      if (/^\[?track\b/i.test(line)) {
        if (current) rawTracks.push(current);
        current = {};
        return;
      }

      if (/^https?:\/\//i.test(line) || /^[a-zA-Z0-9_-]{11}$/.test(line)) {
        if (current) rawTracks.push(current);
        current = { url: line };
        return;
      }

      const pair = splitKeyValue(line);

      if (!pair) return;

      const key = normalizeKey(pair.key);
      const value = pair.value.trim();

      if (!current && !isTrackKey(key)) {
        applyGlobalKey(globals, key, value);
        return;
      }

      if (!current) current = {};
      applyTrackKey(current, key, value);
    });

    if (current) rawTracks.push(current);

    const tracks = rawTracks
      .map(function (track, index) {
        return normalizeTrack(track, index, globals);
      })
      .filter(function (track) {
        return Boolean(track.videoId);
      });

    fixTrackMixTypes(tracks);

    return {
      name: globals.name,
      segment: globals.segment,
      fade: globals.fade,
      startOffset: globals.startOffset,
      autoLevel: globals.autoLevel,
      targetLoudness: globals.targetLoudness,
      tracks: tracks
    };
  }

  function splitKeyValue(line) {
    const eq = line.indexOf("=");
    const colon = line.indexOf(":");

    let index = -1;

    if (eq >= 0 && colon >= 0) index = Math.min(eq, colon);
    else if (eq >= 0) index = eq;
    else if (colon >= 0) index = colon;

    if (index < 0) return null;

    return {
      key: line.slice(0, index).trim(),
      value: line.slice(index + 1).trim()
    };
  }

  function normalizeKey(key) {
    return String(key || "")
      .toLowerCase()
      .replace(/[\u00e4]/g, "ae")
      .replace(/[\u00f6]/g, "oe")
      .replace(/[\u00fc]/g, "ue")
      .replace(/[\u00df]/g, "ss")
      .replace(/[\s_\-]/g, "");
  }

  function isTrackKey(key) {
    return [
      "url", "link", "youtube", "video", "videoid", "id",
      "title", "name", "bpm", "pitch", "speed", "rate",
      "start", "startpoint", "startzeit", "in",
      "loopstart", "loopin", "loopend", "loopout", "loopenabled",
      "faderstart", "fadepoint", "mixout", "uebergang", "uebergangstart",
      "fade", "fadetime", "fadeseconds", "volume", "vol",
      "cueh", "cuej", "cuek", "h", "j", "k",
      "segment", "playseconds",
      "instruments", "instrumente", "vocal", "vocals", "energy", "energie",
      "mixtype", "transition", "transitiontype", "mix",
      "drop", "droptime", "break", "breakdown",
      "loudness", "lufs", "gain", "gaindb",
      "jugglea", "juggleb", "jugglebeats", "beatjugglea", "beatjuggleb"
    ].includes(key);
  }

  function applyGlobalKey(globals, key, value) {
    if (key === "name" || key === "set" || key === "title") globals.name = value || globals.name;
    if (key === "segment" || key === "playseconds") globals.segment = parseTime(value, globals.segment);
    if (key === "fade" || key === "fadetime" || key === "fadeseconds") globals.fade = parseTime(value, globals.fade);
    if (key === "startoffset" || key === "startversatz") globals.startOffset = parseTime(value, globals.startOffset);
    if (key === "autolevel") globals.autoLevel = parseBool(value);
    if (key === "targetloudness" || key === "targetlufs") globals.targetLoudness = Number(value);
  }

  function applyTrackKey(track, key, value) {
    if (key === "url" || key === "link" || key === "youtube" || key === "video") track.url = value;
    if (key === "videoid" || key === "id") track.videoId = value;
    if (key === "title" || key === "name") track.title = value;
    if (key === "bpm") track.bpm = Number(value);
    if (key === "pitch" || key === "speed" || key === "rate") track.pitch = parsePitch(value);
    if (key === "start" || key === "startpoint" || key === "startzeit" || key === "in") track.start = parseTime(value, 0);
    if (key === "loopstart" || key === "loopin") track.loopStart = parseTime(value, null);
    if (key === "loopend" || key === "loopout") track.loopEnd = parseTime(value, null);
    if (key === "loopenabled" || key === "loop") track.loopEnabled = parseBool(value);
    if (key === "faderstart" || key === "fadepoint" || key === "mixout" || key === "uebergang" || key === "uebergangstart") track.faderStart = parseTime(value, null);
    if (key === "fade" || key === "fadetime" || key === "fadeseconds") track.fade = parseTime(value, null);
    if (key === "volume" || key === "vol") track.volume = Number(value);
    if (key === "cueh" || key === "h") track.cueH = parseTime(value, null);
    if (key === "cuej" || key === "j") track.cueJ = parseTime(value, null);
    if (key === "cuek" || key === "k") track.cueK = parseTime(value, null);
    if (key === "segment" || key === "playseconds") track.segment = parseTime(value, null);
    if (key === "instruments" || key === "instrumente") track.instruments = value;
    if (key === "vocal" || key === "vocals") track.vocal = value.toLowerCase();
    if (key === "energy" || key === "energie") track.energy = Number(value);
    if (key === "mixtype" || key === "transition" || key === "transitiontype" || key === "mix") track.mixType = value.toLowerCase();
    if (key === "drop" || key === "droptime") track.drop = parseTime(value, null);
    if (key === "break" || key === "breakdown") track.breakdown = parseTime(value, null);
    if (key === "loudness" || key === "lufs") track.loudness = Number(value);
    if (key === "gain" || key === "gaindb") track.gain = Number(value);
    if (key === "jugglea" || key === "beatjugglea") track.juggleA = parseTime(value, null);
    if (key === "juggleb" || key === "beatjuggleb") track.juggleB = parseTime(value, null);
    if (key === "jugglebeats") track.juggleBeats = Number(value);
  }

  function normalizeTrack(raw, index, globals) {
    const videoId = raw.videoId || extractVideoId(raw.url || "");
    const start = Number.isFinite(raw.start) ? raw.start : globals.startOffset;
    const segment = Number.isFinite(raw.segment) ? raw.segment : globals.segment;
    const fade = Number.isFinite(raw.fade) ? raw.fade : globals.fade;
    const faderStart = Number.isFinite(raw.faderStart) ? raw.faderStart : start + segment;
    const pitchInfo = normalizePitch(raw.pitch);

    return {
      index: index,
      title: raw.title || "Track " + (index + 1),
      url: raw.url || (videoId ? "https://www.youtube.com/watch?v=" + videoId : ""),
      videoId: videoId,
      bpm: Number.isFinite(raw.bpm) ? clamp(raw.bpm, 40, 240) : 120,
      pitch: pitchInfo.pitch,
      autoPitch: pitchInfo.autoPitch,
      start: start,
      faderStart: faderStart,
      fade: fade,
      volume: Number.isFinite(raw.volume) ? clamp(raw.volume, 0, 100) : 100,
      loopStart: Number.isFinite(raw.loopStart) ? raw.loopStart : null,
      loopEnd: Number.isFinite(raw.loopEnd) ? raw.loopEnd : null,
      loopEnabled: Boolean(raw.loopEnabled),
      cueH: Number.isFinite(raw.cueH) ? raw.cueH : start,
      cueJ: Number.isFinite(raw.cueJ) ? raw.cueJ : faderStart,
      cueK: Number.isFinite(raw.cueK) ? raw.cueK : (Number.isFinite(raw.drop) ? raw.drop : null),
      instruments: raw.instruments || "",
      vocal: raw.vocal || "unknown",
      energy: Number.isFinite(raw.energy) ? clamp(raw.energy, 1, 10) : 5,
      mixType: normalizeMixType(raw.mixType || "auto"),
      drop: Number.isFinite(raw.drop) ? raw.drop : null,
      breakdown: Number.isFinite(raw.breakdown) ? raw.breakdown : null,
      loudness: Number.isFinite(raw.loudness) ? raw.loudness : null,
      gain: Number.isFinite(raw.gain) ? raw.gain : 0,
      juggleA: Number.isFinite(raw.juggleA) ? raw.juggleA : null,
      juggleB: Number.isFinite(raw.juggleB) ? raw.juggleB : null,
      juggleBeats: Number.isFinite(raw.juggleBeats) ? clamp(raw.juggleBeats, 4, 64) : 16,
      computedVolume: 100
    };
  }

  function fixTrackMixTypes(tracks) {
    for (let i = 0; i < tracks.length; i += 1) {
      if (tracks[i].mixType !== "auto") continue;

      const current = tracks[i];
      const next = tracks[i + 1];

      if (!next) {
        current.mixType = "smooth";
        continue;
      }

      const bpmDiff = Math.abs(current.bpm - next.bpm);
      const energyJump = next.energy - current.energy;

      if (Number.isFinite(next.drop) && energyJump >= 2) current.mixType = "drop";
      else if (bpmDiff <= 2 && current.vocal !== "high") current.mixType = "long";
      else if (bpmDiff >= 8 || current.vocal === "high") current.mixType = "short";
      else current.mixType = "smooth";
    }
  }

  function normalizeMixType(value) {
    const v = String(value || "auto").toLowerCase().trim();

    if ([
      "long",
      "smooth",
      "short",
      "cut",
      "drop",
      "beatjuggle",
      "beatjuggle4",
      "beatjuggle8",
      "beatjuggle16",
      "auto"
    ].includes(v)) {
      return v;
    }

    return "auto";
  }

  function parsePitch(value) {
    const text = String(value || "").trim().toLowerCase();

    if (!text || text === "auto") return "auto";

    const n = Number(text.replace("%", ""));

    if (!Number.isFinite(n)) return "auto";
    if (n > 0 && n <= 2) return n * 100;

    return n;
  }

  function normalizePitch(value) {
    if (value === "auto" || value === undefined || value === null || !Number.isFinite(value)) {
      return { pitch: 100, autoPitch: true };
    }

    return { pitch: clamp(value, 80, 120), autoPitch: false };
  }

  function parseBool(value) {
    const v = String(value || "").trim().toLowerCase();
    return ["1", "true", "yes", "ja", "on", "an"].includes(v);
  }

  function parseTime(value, fallback) {
    if (value === null || value === undefined) return fallback;

    const text = String(value).trim();

    if (!text) return fallback;

    if (/^\d+(\.\d+)?$/.test(text)) return Number(text);

    const parts = text.split(":").map(function (part) {
      return Number(part.trim());
    });

    if (parts.some(function (part) { return !Number.isFinite(part); })) return fallback;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];

    return fallback;
  }

  function startScriptedSet(state) {
    if (!state.setPlan.tracks.length) {
      loadSetFromTextarea(state);
    }

    if (!state.setPlan.tracks.length) {
      toast(state, "No valid DJ set loaded");
      return;
    }

    state.setPlan.enabled = true;
    state.setPlan.index = 0;
    state.setPlan.activeDeck = "A";
    state.setPlan.nextDeck = "B";
    state.setPlan.pending = { A: null, B: null };
    state.setPlan.appliedKey = { A: "", B: "" };
    state.setPlan.transitionRequest = null;
    state.setPlan.fading = null;

    stopBeatJuggle(state);
    setCrossfade(state, 0);

    loadSetTrackToDeck(state, 0, "A", true);

    if (state.setPlan.tracks.length > 1) {
      loadSetTrackToDeck(state, 1, "B", false);
    }

    toast(state, "DJ set started");
    updateMixerUi(state);
  }

  function stopScriptedSet(state) {
    state.setPlan.enabled = false;
    state.setPlan.transitionRequest = null;
    state.setPlan.fading = null;
    stopBeatJuggle(state);
    toast(state, "DJ set stopped");
    updateMixerUi(state);
  }

  function requestPreviousTransition(state) {
    if (!state.setPlan.enabled) {
      toast(state, "Start the DJ set first");
      return;
    }

    const targetIndex = state.setPlan.index - 1;

    if (targetIndex < 0) {
      toast(state, "No previous track available");
      return;
    }

    requestTransitionToIndex(state, targetIndex, getSelectedTransitionMode(state));
  }

  function requestNextTransition(state, mode) {
    if (!state.setPlan.enabled) {
      toast(state, "Start the DJ set first");
      return;
    }

    const targetIndex = state.setPlan.index + 1;

    if (targetIndex >= state.setPlan.tracks.length) {
      toast(state, "No next track available");
      return;
    }

    requestTransitionToIndex(state, targetIndex, mode);
  }

  function requestTransitionToIndex(state, targetIndex, mode) {
    const track = state.setPlan.tracks[targetIndex];

    if (!track) {
      toast(state, "Target track is missing");
      return;
    }

    const sourceDeck = state.setPlan.activeDeck;
    const targetDeck = state.setPlan.nextDeck;
    const cleanMode = normalizeTransitionMode(resolveTransitionMode(state, mode, targetIndex));

    state.setPlan.transitionRequest = {
      sourceDeck: sourceDeck,
      targetDeck: targetDeck,
      targetIndex: targetIndex,
      mode: cleanMode,
      createdAt: performance.now()
    };

    loadSetTrackToDeck(state, targetIndex, targetDeck, false);

    toast(state, "Transition prepared: " + cleanMode + " to Track " + (targetIndex + 1));
    updateMixerUi(state);
  }

  function resolveTransitionMode(state, mode, targetIndex) {
    if (mode && mode !== "auto") return mode;

    const current = state.setPlan.tracks[state.setPlan.index];
    const target = state.setPlan.tracks[targetIndex];

    if (current && current.mixType && current.mixType !== "auto") return current.mixType;
    if (target && target.mixType && target.mixType !== "auto") return target.mixType;

    return "smooth";
  }

  function normalizeTransitionMode(mode) {
    const clean = normalizeMixType(mode);
    return clean === "auto" ? "smooth" : clean;
  }

  function loadSetTrackToDeck(state, index, deck, shouldPlay) {
    const track = state.setPlan.tracks[index];

    if (!track) return;

    state.setPlan.pending[deck] = {
      index: index,
      track: track,
      shouldPlay: shouldPlay
    };

    state.setPlan.appliedKey[deck] = "";
    state.ui["input" + deck].value = track.url || track.videoId;

    if (state.deckReady[deck]) {
      if (state.deckVideoId[deck] === track.videoId) {
        applyPendingSetTrack(state, deck);
      } else {
        sendCommand(state, deck, "loadVideo", { videoId: track.videoId });
      }
    } else {
      openDeckTab(state, deck, track.videoId);
    }

    updateMixerUi(state);
  }

  function applyPendingSetTrack(state, deck) {
    const pending = state.setPlan.pending[deck];

    if (!pending || !pending.track) return;
    if (!state.deckReady[deck]) return;
    if (state.deckVideoId[deck] !== pending.track.videoId) return;

    const key = pending.index + "_" + pending.track.videoId;

    if (state.setPlan.appliedKey[deck] === key) return;

    const track = pending.track;
    const pitch = computeTrackPitch(state, pending.index, track);
    const volume = computeTrackVolume(state, track);

    track.computedVolume = volume;

    state.deckMeta[deck] = track;
    state.bpm[deck] = track.bpm;
    state.deckVolume[deck] = volume;
    state.deckRate[deck] = pitch / 100;
    state.loops[deck] = {
      start: track.loopStart,
      end: track.loopEnd,
      enabled: Boolean(track.loopEnabled && Number.isFinite(track.loopStart) && Number.isFinite(track.loopEnd)),
      onceEnd: null
    };
    state.cues[deck] = {
      h: track.cueH,
      j: track.cueJ,
      k: track.cueK
    };

    state.ui["volume" + deck].value = String(Math.round(volume));
    state.ui["pitch" + deck].value = String(Math.round(pitch * 10) / 10);

    sendCommand(state, deck, "setRate", { rate: pitch / 100 });
    sendCommand(state, deck, "seek", { time: track.start });

    if (pending.shouldPlay) sendCommand(state, deck, "play");
    else sendCommand(state, deck, "pause");

    state.setPlan.appliedKey[deck] = key;
    applyCrossfade(state);
    updateMixerUi(state);
  }

  function computeTrackPitch(state, index, track) {
    if (!track.autoPitch) return track.pitch;
    if (index <= 0) return 100;

    const previous = state.setPlan.tracks[index - 1];

    if (!previous || !Number.isFinite(previous.bpm) || !Number.isFinite(track.bpm)) {
      return 100;
    }

    const previousPitch = previous.autoPitch ? 100 : previous.pitch;
    const previousEffective = previous.bpm * (previousPitch / 100);

    return clamp((previousEffective / track.bpm) * 100, 80, 120);
  }

  function computeTrackVolume(state, track) {
    let volume = Number.isFinite(track.volume) ? track.volume : 100;

    if (state.setPlan.autoLevel && Number.isFinite(track.loudness)) {
      const gainDb = state.setPlan.targetLoudness - track.loudness;
      volume = volume * Math.pow(10, gainDb / 20);
    }

    if (Number.isFinite(track.gain)) {
      volume = volume * Math.pow(10, track.gain / 20);
    }

    return clamp(volume, 0, 100);
  }

  function handleScriptedSet(state) {
    if (!state.setPlan.enabled) return;

    applyPendingSetTrack(state, "A");
    applyPendingSetTrack(state, "B");

    if (state.setPlan.transitionRequest && !state.setPlan.fading) {
      tryStartRequestedTransition(state);
    }

    if (state.setPlan.fading) {
      handleActiveFade(state);
      return;
    }

    const currentIndex = state.setPlan.index;
    const currentTrack = state.setPlan.tracks[currentIndex];

    if (!currentTrack) {
      stopScriptedSet(state);
      return;
    }

    const activeDeck = state.setPlan.activeDeck;
    const activeTime = state.deckTime[activeDeck];

    if (!Number.isFinite(activeTime)) return;

    if (activeTime >= currentTrack.faderStart && currentIndex + 1 < state.setPlan.tracks.length) {
      requestTransitionToIndex(state, currentIndex + 1, currentTrack.mixType);
    }
  }

  function tryStartRequestedTransition(state) {
    const request = state.setPlan.transitionRequest;

    if (!request) return;

    const track = state.setPlan.tracks[request.targetIndex];

    if (!track) {
      state.setPlan.transitionRequest = null;
      return;
    }

    if (!state.deckReady[request.targetDeck]) return;
    if (state.deckVideoId[request.targetDeck] !== track.videoId) return;

    const pendingKey = request.targetIndex + "_" + track.videoId;

    if (state.setPlan.appliedKey[request.targetDeck] !== pendingKey) {
      applyPendingSetTrack(state, request.targetDeck);
      return;
    }

    const sourceTrack = state.deckMeta[request.sourceDeck] || state.setPlan.tracks[state.setPlan.index];
    const fadeSeconds = getFadeSeconds(sourceTrack, request.mode);
    const targetStart = getTransitionTargetStart(track, request.mode, fadeSeconds);

    autoSyncBpmForTransition(state, request.sourceDeck, request.targetDeck);

    if (isBeatJuggleMode(request.mode)) {
      startBeatJuggle(state, request.sourceDeck, sourceTrack, request.mode);
    }

    sendCommand(state, request.targetDeck, "seek", { time: targetStart });
    sendCommand(state, request.targetDeck, "play");

    state.setPlan.fading = {
      sourceDeck: request.sourceDeck,
      targetDeck: request.targetDeck,
      targetIndex: request.targetIndex,
      mode: request.mode,
      startAt: performance.now(),
      fadeSeconds: fadeSeconds
    };

    state.setPlan.transitionRequest = null;

    toast(state, "Fader started: " + request.mode + " - BPM synced");
  }

  function getTransitionTargetStart(track, mode, fadeSeconds) {
    if (mode === "drop" && Number.isFinite(track.drop)) {
      return Math.max(0, track.drop - Math.min(fadeSeconds, 16));
    }

    if (mode === "cut" && Number.isFinite(track.drop)) {
      return track.drop;
    }

    if (isBeatJuggleMode(mode) && Number.isFinite(track.drop)) {
      return Math.max(0, track.drop - 4);
    }

    return track.start;
  }

  function getFadeSeconds(track, mode) {
    const base = track && Number.isFinite(track.fade) ? track.fade : 18;

    if (mode === "long") return Math.max(base, 32);
    if (mode === "smooth") return base;
    if (mode === "short") return Math.min(base, 8);
    if (mode === "cut") return 1.2;
    if (mode === "drop") return clamp(base, 8, 16);
    if (isBeatJuggleMode(mode)) return clamp(base, 10, 18);

    return base;
  }

  function handleActiveFade(state) {
    const fade = state.setPlan.fading;

    if (!fade) return;

    const progress = clamp((performance.now() - fade.startAt) / (fade.fadeSeconds * 1000), 0, 1);
    const curveProgress = transitionCurve(progress, fade.mode);

    if (fade.sourceDeck === "A") setCrossfade(state, curveProgress * 100);
    else setCrossfade(state, 100 - curveProgress * 100);

    if (progress >= 1) {
      sendCommand(state, fade.sourceDeck, "pause");
      stopBeatJuggle(state);

      state.setPlan.index = fade.targetIndex;
      state.setPlan.activeDeck = fade.targetDeck;
      state.setPlan.nextDeck = fade.sourceDeck;
      state.setPlan.fading = null;

      const preloadIndex = state.setPlan.index + 1;

      if (state.setPlan.tracks[preloadIndex]) {
        loadSetTrackToDeck(state, preloadIndex, state.setPlan.nextDeck, false);
      }
    }
  }

  function transitionCurve(progress, mode) {
    const p = clamp(progress, 0, 1);

    if (mode === "cut") return p < 0.82 ? 0 : 1;
    if (mode === "short") return easeInOut(clamp((p - 0.35) / 0.65, 0, 1));
    if (mode === "drop") return easeInOut(clamp((p - 0.45) / 0.55, 0, 1));
    if (isBeatJuggleMode(mode)) return easeInOut(clamp((p - 0.25) / 0.75, 0, 1));

    return easeInOut(p);
  }

  function easeInOut(x) {
    return x < 0.5
      ? 2 * x * x
      : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  function isBeatJuggleMode(mode) {
    return ["beatjuggle", "beatjuggle4", "beatjuggle8", "beatjuggle16"].includes(mode);
  }

  function getJuggleSteps(mode, track) {
    if (mode === "beatjuggle4") return 4;
    if (mode === "beatjuggle8") return 8;
    if (mode === "beatjuggle16") return 16;

    if (track && Number.isFinite(track.juggleBeats)) {
      return track.juggleBeats;
    }

    return 16;
  }

  function startBeatJuggle(state, deck, track, mode) {
    const bpm = getEffectiveBpm(state, deck);
    const beatMs = 60000 / Math.max(40, bpm);

    const a = Number.isFinite(track && track.juggleA)
      ? track.juggleA
      : Number.isFinite(state.cues[deck].h)
        ? state.cues[deck].h
        : state.deckTime[deck];

    const b = Number.isFinite(track && track.juggleB)
      ? track.juggleB
      : Number.isFinite(track && track.drop)
        ? track.drop
        : Number.isFinite(state.cues[deck].k)
          ? state.cues[deck].k
          : a + (60 / bpm) * 4;

    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      toast(state, "Beat juggle needs valid points");
      return;
    }

    state.beatJuggle.enabled = true;
    state.beatJuggle.deck = deck;
    state.beatJuggle.a = a;
    state.beatJuggle.b = b;
    state.beatJuggle.step = 0;
    state.beatJuggle.maxSteps = getJuggleSteps(mode, track);
    state.beatJuggle.intervalMs = beatMs;
    state.beatJuggle.nextAt = 0;

    sendCommand(state, deck, "play");
    toast(state, "Beat juggle " + state.beatJuggle.maxSteps + " beats on Deck " + deck);
  }

  function stopBeatJuggle(state) {
    state.beatJuggle.enabled = false;
  }

  function handleBeatJuggle(state) {
    const juggle = state.beatJuggle;

    if (!juggle.enabled) return;

    const now = performance.now();

    if (juggle.nextAt > now) return;

    const target = juggle.step % 2 === 0 ? juggle.a : juggle.b;

    sendCommand(state, juggle.deck, "seek", { time: target });
    sendCommand(state, juggle.deck, "play");

    juggle.step += 1;
    juggle.nextAt = now + juggle.intervalMs;

    if (juggle.step >= juggle.maxSteps) {
      juggle.enabled = false;
    }
  }

  function saveVideoMemory(state, deck) {
    const videoId = state.deckVideoId[deck];

    if (!videoId) return;

    const data = {
      bpm: state.bpm[deck],
      rate: state.deckRate[deck],
      loops: state.loops[deck],
      cues: state.cues[deck]
    };

    try {
      localStorage.setItem(VIDEO_MEMORY_PREFIX + videoId, JSON.stringify(data));
    } catch (error) {
      // ignored
    }
  }

  function loadVideoMemory(state, deck, videoId) {
    if (!videoId || state.loadedMemoryFor[deck] === videoId) return;

    state.loadedMemoryFor[deck] = videoId;

    try {
      const raw = localStorage.getItem(VIDEO_MEMORY_PREFIX + videoId);

      if (!raw) return;

      const data = JSON.parse(raw);

      if (Number.isFinite(data.bpm)) state.bpm[deck] = data.bpm;

      if (Number.isFinite(data.rate)) {
        state.deckRate[deck] = data.rate;
        sendCommand(state, deck, "setRate", { rate: data.rate });
      }

      if (data.loops) {
        state.loops[deck] = Object.assign(
          { start: null, end: null, enabled: false, onceEnd: null },
          data.loops
        );
      }

      if (data.cues) {
        state.cues[deck] = Object.assign({ h: null, j: null, k: null }, data.cues);
      }
    } catch (error) {
      // ignored
    }
  }

  function updateMixerUi(state) {
    ["A", "B"].forEach(function (deck) {
      const loop = state.loops[deck];
      const rate = state.deckRate[deck] || 1;
      const baseBpm = state.bpm[deck] || 120;
      const effectiveBpm = getEffectiveBpm(state, deck);
      const duration = state.deckDuration[deck];
      const time = state.deckTime[deck];
      const meta = state.deckMeta[deck];

      const previewVideoId = state.deckVideoId[deck] || extractVideoId(state.ui["input" + deck].value.trim());
      const previewTitle = meta ? meta.title : cleanTitle(state.deckTitle[deck]);

      if (state.ui["previewImg" + deck]) {
        state.ui["previewImg" + deck].src = previewVideoId
          ? getThumbnailUrl(previewVideoId)
          : getEmptyPreviewSvg(deck);
      }

      if (state.ui["previewTitle" + deck]) {
        state.ui["previewTitle" + deck].textContent = previewTitle || "No video loaded";
      }

      if (state.ui["previewStatus" + deck]) {
        state.ui["previewStatus" + deck].textContent = state.deckReady[deck]
          ? (state.deckPaused[deck] ? "PAUSE - " : "PLAY - ") + formatTime(state.deckTime[deck])
          : "disconnected";
      }

      state.ui["card" + deck].classList.toggle("YtDjSelected", state.selectedDeck === deck);

      state.ui["status" + deck].textContent = state.deckReady[deck]
        ? (state.deckPaused[deck] ? "PAUSE" : "PLAY")
        : "disconnected";

      state.ui["title" + deck].textContent = meta ? meta.title : (cleanTitle(state.deckTitle[deck]) || "--");
      state.ui["time" + deck].textContent = formatTime(time) + " / " + formatTime(duration);
      state.ui["instruments" + deck].textContent = meta && meta.instruments ? meta.instruments : "--";
      state.ui["vocal" + deck].textContent = meta ? meta.vocal : "--";
      state.ui["energy" + deck].textContent = meta ? String(meta.energy) + "/10" : "--";
      state.ui["mix" + deck].textContent = meta ? meta.mixType : "--";
      state.ui["loop" + deck].textContent = formatLoop(loop);
      state.ui["cues" + deck].textContent =
        "H=" + valueTime(state.cues[deck].h) +
        " - J=" + valueTime(state.cues[deck].j) +
        " - K=" + valueTime(state.cues[deck].k);

      state.ui["bpm" + deck].textContent = baseBpm + " BPM - effective " + effectiveBpm + " BPM";
      state.ui["pitchText" + deck].textContent = Math.round(rate * 1000) / 10 + "%";
      state.ui["level" + deck].textContent = meta
        ? "Vol " + Math.round(state.deckVolume[deck]) + "% - LUFS " + (Number.isFinite(meta.loudness) ? meta.loudness : "--") + " - Gain " + (Number.isFinite(meta.gain) ? meta.gain : 0) + " dB"
        : "Vol " + Math.round(state.deckVolume[deck]) + "%";

      state.ui["currentTimeText" + deck].textContent = formatTime(time);
      state.ui["durationText" + deck].textContent = formatTime(duration);

      if (Number.isFinite(time) && Number.isFinite(duration) && duration > 0) {
        const sliderValue = clamp((time / duration) * 1000, 0, 1000);
        state.ui["timeline" + deck].value = String(Math.round(sliderValue));
      }
    });

    if (state.ui.transitionButtons) {
      Object.keys(state.ui.transitionButtons).forEach(function (mode) {
        state.ui.transitionButtons[mode].classList.toggle("YtDjModeActive", mode === getSelectedTransitionMode(state));
      });
    }

    state.ui.crossfadeText.textContent =
      "A " + (100 - Math.round(state.crossfade)) + "% / B " + Math.round(state.crossfade) + "%";

    state.ui.topBpmA.textContent = getEffectiveBpm(state, "A") + " BPM";
    state.ui.topBpmB.textContent = getEffectiveBpm(state, "B") + " BPM";
    state.ui.topCross.textContent = "A " + (100 - Math.round(state.crossfade)) + " / B " + Math.round(state.crossfade);

    state.ui.topSet.textContent = state.setPlan.enabled
      ? "ON - Track " + (state.setPlan.index + 1) + "/" + state.setPlan.tracks.length
      : "OFF";

    state.ui.transitionStatus.textContent =
      "Transition mode: " +
      getSelectedTransitionMode(state).toUpperCase() +
      " - Auto BPM Sync ON" +
      (state.beatJuggle.enabled ? " - Beat Juggle active" : "");

    if (state.setPlan.enabled) {
      const track = state.setPlan.tracks[state.setPlan.index];

      state.ui.setStatus.textContent =
        "DJ set running - Track " +
        (state.setPlan.index + 1) +
        "/" +
        state.setPlan.tracks.length +
        " - active Deck " +
        state.setPlan.activeDeck +
        " to next Deck " +
        state.setPlan.nextDeck +
        " - Mix: " +
        (track ? track.mixType : "--");
    }
  }

  function formatLoop(loop) {
    return valueTime(loop.start) + " to " + valueTime(loop.end) + " - " + (loop.enabled ? "ON" : "OFF");
  }

  function extractVideoId(value) {
    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;

    try {
      const url = new URL(value);

      if (url.hostname.includes("youtu.be")) {
        return url.pathname.replace("/", "").slice(0, 11);
      }

      if (url.pathname.startsWith("/shorts/")) {
        return url.pathname.split("/")[2] || "";
      }

      return url.searchParams.get("v") || "";
    } catch (error) {
      return "";
    }
  }

  function cleanTitle(value) {
    return String(value || "").replace(" - YouTube", "").trim();
  }

  function consume(event, callback) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    callback();
  }

  function isTyping(target) {
    const tag = (target && target.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || Boolean(target && target.isContentEditable);
  }

  function valueLine(labelText) {
    const row = div();
    const label = document.createElement("span");
    label.textContent = labelText + ": ";

    const value = document.createElement("span");
    value.className = "YtDjValue";
    value.textContent = "--";

    row.append(label, value);
    return { row, value };
  }

  function div(className, text) {
    const node = document.createElement("div");

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;

    return node;
  }

  function button(text, className) {
    const node = document.createElement("button");
    node.className = className || "YtDjBtn";
    node.textContent = text;
    return node;
  }

  function toast(state, text) {
    const node = state.ui.toast;

    if (!node) return;

    node.textContent = text;
    node.style.display = "block";

    window.clearTimeout(node._timer);
    node._timer = window.setTimeout(function () {
      node.style.display = "none";
    }, 2400);
  }

  function round(value) {
    return Math.round(value * 1000) / 1000;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function valueTime(value) {
    return Number.isFinite(value) ? formatTime(value) : "--:--";
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "--:--";

    const total = Math.max(0, Math.floor(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;

    if (h > 0) {
      return h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    }

    return m + ":" + String(s).padStart(2, "0");
  }

  main();
})();
