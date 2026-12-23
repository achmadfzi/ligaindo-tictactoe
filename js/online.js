/* Modul Multiplayer Online via Kode Room (PeerJS / WebRTC) */
(function () {
  "use strict";

  const PREFIX = "ligaindo-ttt-";
  const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const PEER_OPT = {
    debug: 0,
    config: {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun2.l.google.com:19302" },
      ],
    },
  };

  function genCode(len = 5) {
    let out = "";
    for (let i = 0; i < len; i++) out += CHARS[Math.floor(Math.random() * CHARS.length)];
    return out;
  }

  function cleanCode(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  }

  let peer = null;
  let conn = null;
  let role = null; // "host" | "guest"
  let roomCode = "";
  let handlers = {};

  function reset() {
    try { conn && conn.close(); } catch {}
    try { peer && peer.destroy(); } catch {}
    peer = null;
    conn = null;
    role = null;
    roomCode = "";
  }

  function bindConn(c) {
    conn = c;
    c.on("open", () => handlers.onConnect && handlers.onConnect({ role, code: roomCode }));
    c.on("data", (msg) => handlers.onMessage && handlers.onMessage(msg));
    c.on("close", () => {
      if (conn === c) {
        conn = null;
        handlers.onDisconnect && handlers.onDisconnect("Lawan keluar dari room atau koneksi terputus.");
      }
    });
    c.on("error", (err) => {
      handlers.onError && handlers.onError("Koneksi bermasalah: " + (err && err.message ? err.message : err));
    });
  }

  function checkPeerJS() {
    if (typeof window.Peer === "undefined") {
      throw new Error("Library PeerJS gagal dimuat. Pastikan perangkat terhubung ke internet.");
    }
  }

  function friendlyErr(err) {
    const t = err && err.type;
    if (t === "peer-unavailable") return "Kode room tidak ditemukan. Pastikan kode benar dan host masih menunggu.";
    if (t === "network" || t === "server-error" || t === "socket-error") return "Gagal terhubung ke server sinyal. Periksa koneksi internetmu.";
    if (t === "unavailable-id") return "Kode room sedang dipakai, silakan coba lagi.";
    if (t === "browser-incompatible") return "Browser ini tidak mendukung WebRTC.";
    return (err && err.message) || "Terjadi kesalahan koneksi.";
  }

  function createRoom(cb = {}, attempt = 0) {
    reset();
    handlers = cb;
    try { checkPeerJS(); } catch (e) { cb.onError && cb.onError(e.message); return; }

    role = "host";
    roomCode = genCode(5);
    const p = new window.Peer(PREFIX + roomCode, PEER_OPT);
    peer = p;

    p.on("open", () => {
      cb.onRoomReady && cb.onRoomReady(roomCode);
    });
    p.on("connection", (incoming) => {
      // Hanya terima 1 lawan aktif per room
      if (conn && conn.open) {
        incoming.on("open", () => {
          incoming.send({ type: "full" });
          setTimeout(() => incoming.close(), 200);
        });
        return;
      }
      bindConn(incoming);
    });
    p.on("error", (err) => {
      if (err && err.type === "unavailable-id" && attempt < 4) {
        return createRoom(cb, attempt + 1);
      }
      cb.onError && cb.onError(friendlyErr(err));
    });
  }

  function joinRoom(code, cb = {}) {
    reset();
    handlers = cb;
    try { checkPeerJS(); } catch (e) { cb.onError && cb.onError(e.message); return; }

    const cleaned = cleanCode(code);
    if (cleaned.length < 4) {
      cb.onError && cb.onError("Masukkan kode room yang valid (5 karakter).");
      return;
    }

    role = "guest";
    roomCode = cleaned;
    const p = new window.Peer(PEER_OPT);
    peer = p;

    let timer = setTimeout(() => {
      if (!conn || !conn.open) {
        cb.onError && cb.onError("Waktu habis saat menghubungi host. Cek kode room & koneksi internet.");
        reset();
      }
    }, 15000);

    p.on("open", () => {
      const c = p.connect(PREFIX + cleaned, { reliable: true });
      c.on("open", () => clearTimeout(timer));
      bindConn(c);
    });
    p.on("error", (err) => {
      clearTimeout(timer);
      cb.onError && cb.onError(friendlyErr(err));
    });
  }

  function send(msg) {
    if (conn && conn.open) {
      conn.send(msg);
      return true;
    }
    return false;
  }

  function inviteUrl(code) {
    if (location.protocol === "http:" || location.protocol === "https:") {
      const u = new URL(location.href);
      u.searchParams.set("room", code);
      return u.toString();
    }
    return "";
  }

  window.TTT_ONLINE = {
    createRoom,
    joinRoom,
    send,
    disconnect: reset,
    cleanCode,
    inviteUrl,
    isConnected: () => !!(conn && conn.open),
    getRole: () => role,
    getCode: () => roomCode,
  };
})();
