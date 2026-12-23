/* Modul Multiplayer Online via Kode Room (MQTT over Secure WebSocket / WSS)
   Berjalan lewat TCP TLS WebSocket sehingga tembus CGNAT seluler & lintas jaringan berbeda. */
(function () {
  "use strict";

  const BROKER_URL = "wss://broker.emqx.io:8084/mqtt";
  const TOPIC_PREFIX = "ligaindo-ttt/v2/room/";
  const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  function genCode(len = 5) {
    let out = "";
    for (let i = 0; i < len; i++) out += CHARS[Math.floor(Math.random() * CHARS.length)];
    return out;
  }

  function genId() {
    return "p_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function cleanCode(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  }

  let client = null;
  let role = null; // "host" | "guest"
  let roomCode = "";
  let topic = "";
  let myId = "";
  let peerId = "";
  let connected = false;
  let handlers = {};
  let hbTimer = null;
  let joinTimer = null;
  let joinRetry = null;
  let lastSeen = 0;

  function clearAllTimers() {
    clearInterval(hbTimer);
    clearTimeout(joinTimer);
    clearInterval(joinRetry);
    hbTimer = joinTimer = joinRetry = null;
  }

  function pub(obj, qos = 1) {
    if (!client || !client.connected || !topic) return false;
    try {
      client.publish(topic, JSON.stringify({ _from: myId, ...obj }), { qos });
      return true;
    } catch {
      return false;
    }
  }

  function disconnect(silent = false) {
    clearAllTimers();
    if (!silent && connected && client && client.connected) {
      pub({ _to: peerId || null, _sys: "bye" }, 0);
    }
    const c = client;
    client = null;
    role = null;
    roomCode = "";
    topic = "";
    peerId = "";
    connected = false;
    try { c && c.end(true); } catch {}
  }

  function startHeartbeat() {
    clearInterval(hbTimer);
    lastSeen = Date.now();
    hbTimer = setInterval(() => {
      if (!connected || !client || !client.connected) return;
      pub({ _to: peerId, _sys: "ping" }, 0);
      if (Date.now() - lastSeen > 28000) {
        const cb = handlers.onDisconnect;
        disconnect(true);
        cb && cb("Koneksi lawan terputus (timeout).");
      }
    }, 7000);
  }

  function checkMQTT() {
    if (typeof window.mqtt === "undefined") {
      throw new Error("Library WebSocket (MQTT.js) gagal dimuat. Pastikan perangkat terhubung ke internet.");
    }
  }

  function connectBroker(code, r, cb) {
    disconnect(true);
    handlers = cb;
    try { checkMQTT(); } catch (e) { cb.onError && cb.onError(e.message); return; }

    role = r;
    roomCode = code;
    topic = TOPIC_PREFIX + code;
    myId = genId();
    peerId = "";
    connected = false;

    const c = window.mqtt.connect(BROKER_URL, {
      clientId: "ligaindo_" + myId,
      clean: true,
      connectTimeout: 10000,
      keepalive: 25,
      reconnectPeriod: 3000,
      will: {
        topic,
        payload: JSON.stringify({ _from: myId, _sys: "bye" }),
        qos: 1,
        retain: false,
      },
    });
    client = c;

    let initialDone = false;
    const connGuard = setTimeout(() => {
      if (!initialDone && client === c) {
        disconnect(true);
        cb.onError && cb.onError("Gagal terhubung ke server relay WebSocket. Periksa koneksi internetmu.");
      }
    }, 11000);

    c.on("connect", () => {
      if (client !== c) return;
      clearTimeout(connGuard);
      c.subscribe(topic, { qos: 1 }, (err) => {
        if (err) {
          disconnect(true);
          cb.onError && cb.onError("Gagal masuk ke kanal room: " + err.message);
          return;
        }
        if (initialDone) return;
        initialDone = true;

        if (role === "host") {
          cb.onRoomReady && cb.onRoomReady(roomCode);
        } else {
          // Guest: minta gabung ke host & retry singkat jika paket pertama belum sampai
          const askJoin = () => pub({ _sys: "join_req" }, 1);
          askJoin();
          joinRetry = setInterval(() => {
            if (!connected) askJoin();
          }, 2500);
          joinTimer = setTimeout(() => {
            if (!connected && client === c) {
              disconnect(true);
              cb.onError && cb.onError("Kode room tidak ditemukan atau host belum aktif. Pastikan kode benar.");
            }
          }, 12000);
        }
      });
    });

    c.on("message", (_t, buf) => {
      if (client !== c) return;
      let msg;
      try { msg = JSON.parse(buf.toString()); } catch { return; }
      if (!msg || msg._from === myId) return;
      if (msg._to && msg._to !== myId) return;

      if (msg._sys === "ping") {
        if (msg._from === peerId) lastSeen = Date.now();
        return;
      }

      if (msg._sys === "bye") {
        if (connected && (!peerId || msg._from === peerId)) {
          const onDisc = handlers.onDisconnect;
          disconnect(true);
          onDisc && onDisc("Lawan keluar dari room atau koneksi terputus.");
        }
        return;
      }

      if (role === "host") {
        if (msg._sys === "join_req") {
          if (connected && peerId && peerId !== msg._from) {
            pub({ _to: msg._from, _sys: "full" }, 1);
            return;
          }
          peerId = msg._from;
          connected = true;
          pub({ _to: peerId, _sys: "join_ok" }, 1);
          startHeartbeat();
          handlers.onConnect && handlers.onConnect({ role: "host", code: roomCode });
          return;
        }
        if (msg._sys === "msg" && msg._from === peerId) {
          lastSeen = Date.now();
          handlers.onMessage && handlers.onMessage(msg.payload);
        }
      } else {
        if (msg._sys === "full") {
          disconnect(true);
          handlers.onError && handlers.onError("Room sudah penuh (maksimal 2 pemain).");
          return;
        }
        if (msg._sys === "join_ok" && !connected) {
          clearTimeout(joinTimer);
          clearInterval(joinRetry);
          peerId = msg._from;
          connected = true;
          startHeartbeat();
          handlers.onConnect && handlers.onConnect({ role: "guest", code: roomCode });
          return;
        }
        if (msg._sys === "msg" && msg._from === peerId) {
          lastSeen = Date.now();
          handlers.onMessage && handlers.onMessage(msg.payload);
        }
      }
    });

    c.on("error", (err) => {
      if (client !== c) return;
      if (!initialDone) {
        clearTimeout(connGuard);
        disconnect(true);
        cb.onError && cb.onError("Gagal terhubung ke server relay: " + (err && err.message ? err.message : "koneksi ditolak"));
      }
    });
  }

  function createRoom(cb = {}) {
    connectBroker(genCode(5), "host", cb);
  }

  function joinRoom(code, cb = {}) {
    const cleaned = cleanCode(code);
    if (cleaned.length < 4) {
      cb.onError && cb.onError("Masukkan kode room yang valid (5 karakter).");
      return;
    }
    connectBroker(cleaned, "guest", cb);
  }

  function send(payload) {
    if (!connected || !peerId) return false;
    return pub({ _to: peerId, _sys: "msg", payload }, 1);
  }

  function inviteUrl(code) {
    if (location.protocol === "http:" || location.protocol === "https:") {
      const u = new URL(location.href);
      u.searchParams.set("room", code);
      return u.toString();
    }
    return "";
  }

  window.addEventListener("pagehide", () => {
    if (connected) disconnect(false);
  });

  window.TTT_ONLINE = {
    createRoom,
    joinRoom,
    send,
    disconnect: () => disconnect(false),
    cleanCode,
    inviteUrl,
    isConnected: () => connected,
    getRole: () => role,
    getCode: () => roomCode,
  };
})();
