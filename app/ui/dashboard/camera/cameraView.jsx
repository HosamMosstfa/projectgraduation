/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MdCameraAlt,
  MdFullscreen,
  MdNotifications,
  MdNotificationsOff,
  MdRefresh,
  MdVideocam,
} from "react-icons/md";
import { formatNumber, localeOf, t } from "../../../lib/i18n.jsx";
import { useToast } from "../../toast.jsx";
import styles from "./camera.module.css";

const base = (
  process.env.NEXT_PUBLIC_DETECTION_API_URL || "http://127.0.0.1:5000"
).replace(/\/$/, "");
const streamUrl = `${base}/video_feed`;
const healthUrl = `${base}/health`;

export default function CameraView({ lang = "en" }) {
  const [status, setStatus] = useState("checking");
  const [streamKey, setStreamKey] = useState(0);
  const [lastChecked, setLastChecked] = useState(null);
  const [service, setService] = useState(null);
  const [alerts, setAlerts] = useState(false);
  const frameRef = useRef(null);
  const imgRef = useRef(null);
  const statusRef = useRef(status);
  statusRef.current = status;
  const alertsRef = useRef(alerts);
  alertsRef.current = alerts;
  const lastAlertAt = useRef(0);
  const toast = useToast();

  useEffect(() => {
    try {
      setAlerts(localStorage.getItem("sp-camera-alerts") === "1");
    } catch { /* storage unavailable */ }
  }, []);

  const toggleAlerts = () => {
    setAlerts((current) => {
      const next = !current;
      try {
        localStorage.setItem("sp-camera-alerts", next ? "1" : "0");
      } catch { /* storage unavailable */ }
      return next;
    });
  };

  const reconnect = useCallback(() => {
    setStatus("checking");
    setStreamKey((key) => key + 1);
  }, []);

  // Drowning alert: toast + short beep, at most once every 15s,
  // only when the admin turned alerts on for this device.
  const maybeAlert = useCallback(
    (payload) => {
      if (!alertsRef.current) return;
      const drowning = payload?.detections?.drowning || 0;
      if (!drowning) return;
      const now = Date.now();
      if (now - lastAlertAt.current < 15000) return;
      lastAlertAt.current = now;
      toast.warning(t(lang, "toast.drowningAlert"));
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const context = new AudioContext();
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = 880;
        gain.gain.value = 0.12;
        oscillator.connect(gain).connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.35);
      } catch { /* storage unavailable */ }
    },
    [lang, toast]
  );

  // Poll the lightweight /health endpoint (never the video stream,
  // which would open a second stream just to probe). While offline
  // it keeps retrying so the picture appears by itself once the
  // deep-learning service starts; while live it keeps watching so
  // a stopped service is noticed instead of freezing on the frame.
  useEffect(() => {
    let cancelled = false;
    let retryTimer = null;

    const probe = async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      let delay = 10000;
      try {
        const response = await fetch(healthUrl, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (cancelled) return;
        setLastChecked(new Date());
        const payload = response.ok ? await response.json() : null;
        if (cancelled) return;
        if (payload?.live) {
          setService(payload);
          maybeAlert(payload);
          if (statusRef.current !== "live") {
            setStreamKey((key) => key + 1);
          }
          setStatus("live");
          delay = 5000;
        } else {
          setService(payload);
          setStatus("offline");
          delay = payload ? 3000 : 10000;
        }
      } catch {
        if (cancelled) return;
        setLastChecked(new Date());
        setService(null);
        setStatus("offline");
      } finally {
        clearTimeout(timeout);
        if (!cancelled) {
          retryTimer = setTimeout(probe, delay);
        }
      }
    };

    probe();
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [streamKey, maybeAlert]);

  const snapshot = () => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) {
      toast.error(t(lang, "toast.snapshotFailed"));
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d").drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (!blob) {
          toast.error(t(lang, "toast.snapshotFailed"));
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `smartpool-${new Date().toISOString().replace(/[:.]/g, "-")}.png`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success(t(lang, "toast.snapshotSaved"));
      }, "image/png");
    } catch {
      toast.error(t(lang, "toast.snapshotFailed"));
    }
  };

  const statusLabel =
    status === "live"
      ? t(lang, "camera.live")
      : status === "checking"
        ? t(lang, "camera.checking")
        : t(lang, "camera.offline");

  const detectionTotal = service?.detections
    ? Object.values(service.detections).reduce((sum, n) => sum + n, 0)
    : null;
  const classes = t(lang, "camera.classes");

  return (
    <section className={styles.wrap}>
      <div className={styles.head}>
        <div>
          <h1>{t(lang, "camera.title")}</h1>
          <p>{t(lang, "camera.lead")}</p>
        </div>
        <div className={styles.headActions}>
          <span
            className={
              status === "live"
                ? styles.live
                : status === "checking"
                  ? styles.checking
                  : styles.off
            }
            role="status"
          >
            <span className={styles.dot} aria-hidden="true" />
            {statusLabel}
          </span>
          <button
            className={styles.tool}
            type="button"
            onClick={toggleAlerts}
            aria-pressed={alerts}
            title={t(lang, "camera.alerts")}
          >
            {alerts ? <MdNotifications aria-hidden="true" /> : <MdNotificationsOff aria-hidden="true" />}
            {alerts ? t(lang, "camera.alertsOn") : t(lang, "camera.alertsOff")}
          </button>
          {status === "live" ? (
            <button className={styles.tool} type="button" onClick={snapshot}>
              <MdCameraAlt aria-hidden="true" /> {t(lang, "camera.snapshot")}
            </button>
          ) : null}
          <button className={styles.tool} type="button" onClick={reconnect}>
            <MdRefresh aria-hidden="true" /> {t(lang, "camera.reconnect")}
          </button>
          <button
            className={styles.tool}
            type="button"
            onClick={() => frameRef.current?.requestFullscreen?.()}
          >
            <MdFullscreen aria-hidden="true" /> {t(lang, "camera.fullscreen")}
          </button>
        </div>
      </div>

      <div className={styles.frame} ref={frameRef}>
        {status === "offline" ? (
          <div className={styles.empty}>
            <MdVideocam aria-hidden="true" />
            <h2>{t(lang, "camera.notRunning")}</h2>
            <p>{t(lang, "camera.notRunningBody")}</p>
            <code className="ltr">cd deeplearningcodes{"\n"}python camera_yolov8_flask.py</code>
            <p className={styles.expected}>
              {t(lang, "camera.expectedStream")}{" "}
              <span className="ltr">{streamUrl}</span>
            </p>
            {service && !service.camera_connected ? (
              <p className={styles.expected}>{t(lang, "camera.cameraNotConnected")}</p>
            ) : null}
            {service?.model_error ? (
              <p className={styles.expected}>
                {t(lang, "camera.modelError")} {service.model_error}
              </p>
            ) : null}
            {lastChecked ? (
              <p className={styles.expected}>
                {t(lang, "camera.lastChecked")}{" "}
                {lastChecked.toLocaleTimeString(localeOf(lang), {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
            ) : null}
            <button type="button" onClick={reconnect}>
              {t(lang, "camera.checkAgain")}
            </button>
          </div>
        ) : (
          <img
            key={streamKey}
            ref={imgRef}
            src={streamUrl}
            alt={t(lang, "camera.alt")}
            crossOrigin="anonymous"
            onLoad={() => setStatus("live")}
            onError={() => setStatus("offline")}
          />
        )}
      </div>

      {status === "live" && service ? (
        <p className={styles.expected} role="status">
          <span className="ltr">{service.device}</span> ·{" "}
          {formatNumber(lang, service.inference_fps)} FPS ·{" "}
          {t(lang, "camera.detectedNow", {
            count: formatNumber(lang, detectionTotal ?? 0),
          })}
        </p>
      ) : null}

      <ul className={styles.classes}>
        {classes.map((item) => (
          <li key={item.name}>
            <span className={`${styles.chip} ${styles[item.tone]} ltr`}>
              {item.name}
            </span>
            {item.desc}
            {service?.detections?.[item.name] ? (
              <strong>({formatNumber(lang, service.detections[item.name])})</strong>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
