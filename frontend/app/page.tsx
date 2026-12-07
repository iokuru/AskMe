"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/shell";
import { ArrowRight, Check, Clock3, Image, MessageSquareText, UploadCloud, UsersRound } from "lucide-react";

const PENDING_IMAGE_KEY = "askme_pending_image";

const steps = [
  { number: "1", title: "Bring the message", text: "Use a screenshot, paste the text, or try a sample message." },
  { number: "2", title: "Get a clear read", text: "See what deserves a pause, explained in plain language." },
  { number: "3", title: "Choose a safe next step", text: "Use a practical action and the right official contact for your region." },
];

export default function HomePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const forwardFileToCheck = (file: File) => {
    const ext = file.name.toLowerCase().split(".").pop();
    if (!file.type.startsWith("image/") && ext !== "heic" && ext !== "heif") return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        try {
          window.sessionStorage.setItem(PENDING_IMAGE_KEY, reader.result);
          router.push("/check?autofrom=home");
        } catch {
          router.push("/check?mode=image");
        }
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const onGlobalPaste = (e: ClipboardEvent) => {
      if (!e.clipboardData) return;
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea, select"))
      ) {
        return;
      }
      const items = e.clipboardData.items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            forwardFileToCheck(f);
            return;
          }
        }
      }
      const text = e.clipboardData.getData("text");
      if (text && text.trim().length > 0) {
        e.preventDefault();
        router.push(`/check?text=${encodeURIComponent(text.trim())}`);
      }
    };
    window.addEventListener("paste", onGlobalPaste);
    return () => window.removeEventListener("paste", onGlobalPaste);
  }, [router]);

  return (
    <Shell activeSection="landing">
      <div className="landing-page">
        <section className="landing-hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Got a strange message?<br /><em>Check it here.</em></h1>
            <p className="hero-lede">Upload a screenshot or paste the text. See what to do next.</p>
            <div className="hero-actions">
              <Link href="/check" className="primary-action">Check a message <ArrowRight size={17} /></Link>
              <Link href="/caregiver" className="secondary-action"><UsersRound size={16} /> For family</Link>
            </div>
            <div className="hero-trust">
              <div className="trust-item">
                <span className="trust-check"><Check size={12} aria-hidden="true" /></span>
                <span>No account needed</span>
              </div>
              <div className="trust-item">
                <span className="trust-check"><Check size={12} aria-hidden="true" /></span>
                <span>Your screenshot is deleted after its check</span>
              </div>
            </div>
          </div>

          <div className="hero-art" aria-label="Example greedy cashback SMS and what to notice">
            <div className="sms-quote">
              <div className="sms-meta">
                <strong>+91 98109 •••82</strong>
                <span>SMS · Today, 11:42 am</span>
              </div>
              <p className="sms-copy">
                Congratulations! You received <span className="sms-cue">Rs 4,500 cashback</span> on PhonePe. Tap{" "}
                <span className="sms-cue">bit.ly/pp-reward9</span> within <span className="sms-cue">10 minutes</span> and enter your{" "}
                <span className="sms-cue">4-digit UPI PIN</span> to credit amount to your bank.
              </p>
            </div>

            <div className="traps-block">
              <p className="traps-title">What gives this away</p>
              <ol className="traps-list">
                <li>
                  <span>1</span>
                  <div>
                    <strong>Free cashback urgency</strong>
                    <p>Claims Rs 4,500 expires in 10 minutes so you tap before thinking.</p>
                  </div>
                </li>
                <li>
                  <span>2</span>
                  <div>
                    <strong>Shortened link</strong>
                    <p>bit.ly/pp-reward9 hides the real website behind a short URL.</p>
                  </div>
                </li>
                <li>
                  <span>3</span>
                  <div>
                    <strong>Asks for UPI PIN</strong>
                    <p>You only enter a UPI PIN to pay money out, never to receive cashback.</p>
                  </div>
                </li>
              </ol>
              <Link href="/check?example=upi-cashback" className="demo-check-link">
                <span>See full check on this message</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        <section className="landing-gallery" aria-labelledby="start-title">
          <div className="gallery-heading"><div><p className="section-kicker">WAYS TO CHECK</p><h2 id="start-title">Bring the message in.</h2><p>Choose a format to open the right part of the checker.</p></div></div>
          <div className="entry-gallery">
            <article className="entry-card">
              <div className="entry-head"><span className="entry-icon"><Image size={17} /></span><span>Photo</span></div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
                className="sr-only"
                aria-hidden="true"
                tabIndex={-1}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) forwardFileToCheck(file);
                  e.target.value = "";
                }}
              />
              <div
                className={`entry-preview upload-preview ${isDraggingPhoto ? "upload-preview-active" : ""}`}
                role="button"
                tabIndex={0}
                aria-label="Drop or select a screenshot to check immediately"
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) forwardFileToCheck(file);
                }}
              >
                <UploadCloud size={24} />
                <strong>Drop an image here</strong>
                <small>PNG · JPG · HEIC</small>
              </div>
              <div className="entry-copy"><div><h3>Screenshot or photo</h3><p>Upload a message or use a screenshot from your camera roll.</p></div><Link href="/check?mode=image" aria-label="Check a screenshot" className="entry-link"><ArrowRight size={17} /></Link></div>
            </article>
            <article className="entry-card">
              <div className="entry-head"><span className="entry-icon"><MessageSquareText size={17} /></span><span>Text</span></div>
              <div className="entry-preview text-entry-preview"><span className="text-lines"><i /><i /><i /></span><span className="text-caret" /></div>
              <div className="entry-copy"><div><h3>Paste the message</h3><p>Include the wording, sender, or link that made you pause.</p></div><Link href="/check?mode=text" aria-label="Paste message text" className="entry-link"><ArrowRight size={17} /></Link></div>
            </article>
            <article className="entry-card">
              <div className="entry-head"><span className="entry-icon"><Clock3 size={17} /></span><span>Sample</span></div>
              <div className="entry-preview practice-entry-preview"><div className="practice-bubble">Your account will close today. Verify your details to keep access.</div><small>Unknown sender · 9:18 AM</small></div>
              <div className="entry-copy"><div><h3>Try a sample</h3><p>See how a message review works before using your own.</p></div><Link href="/check?mode=practice" aria-label="Try a sample message" className="entry-link"><ArrowRight size={17} /></Link></div>
            </article>
          </div>
        </section>

        <section className="how-panel" aria-labelledby="how-title">
          <div className="how-copy"><p className="section-kicker">HOW IT WORKS</p><h2 id="how-title">A clear read.<br />A useful next step.</h2><p>Review the details at your own pace. You stay in control of what happens next.</p></div>
          <ol className="steps-list">{steps.map((step) => <li key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol>
        </section>

        <section className="family-band">
          <div className="family-symbol"><UsersRound size={19} /></div>
          <div className="family-copy"><p className="section-kicker">FOR FAMILY</p><h2>Someone you trust can stay in the loop.</h2><p>Share alerts with a trusted caregiver so they can review and follow up.</p></div>
          <Link href="/caregiver" className="family-cta">Open family space <ArrowRight size={15} /></Link>
        </section>
        <footer className="landing-footer"><span>AskMe</span><Link href="/check">Message check <ArrowRight size={13} /></Link></footer>
      </div>
      <style jsx>{`
        .landing-page { width:100%; max-width:1220px; margin:0 auto; color:var(--text-main); padding-bottom:clamp(56px,8vh,90px); }
        .landing-hero { display:grid; grid-template-columns:minmax(0,1.04fr) minmax(380px,.96fr); align-items:center; gap:clamp(28px,5vw,80px); padding:8px 0 45px; border-bottom:1px solid var(--border-light); }
        .hero-copy { max-width:570px; }
        h1 { margin:0 0 14px; font-size:clamp(32px,5.8vw,68px); line-height:1.06; letter-spacing:clamp(-0.02em,-0.01em,0); font-weight:650; }
        h1 em { color:var(--hero-accent); font-style:normal; }
        .hero-lede { max-width:440px; color:var(--text-muted); font-size:16px; line-height:1.48; margin:0; }
        .hero-actions { display:flex; align-items:center; gap:16px; margin-top:22px; }
        :global(.primary-action) { display:inline-flex; align-items:center; gap:18px; min-height:50px; padding:0 18px; border-radius:var(--radius-sm); background:var(--color-primary); color:var(--button-on-primary); font-size:14px; font-weight:650; text-decoration:none; transition:background .15s,transform .15s; }
        :global(.primary-action:hover) { color:var(--button-on-primary); background:var(--color-primary-hover); transform:translateY(-1px); }
        :global(.secondary-action) { display:inline-flex; align-items:center; gap:8px; color:var(--text-main); font-size:14px; font-weight:560; text-decoration:none; }
        :global(.secondary-action:hover) { color:var(--link-color); }
        .hero-trust { display:flex; flex-wrap:wrap; gap:10px 18px; margin-top:20px; color:var(--text-muted); font-size:13px; font-weight:520; }
        .trust-item { display:inline-flex; align-items:center; gap:8px; max-width:100%; }
        .trust-check { display:grid; place-items:center; width:18px; height:18px; flex:none; border-radius:50%; color:var(--brand-mark-ink); background:var(--brand-mark-bg); }
        .hero-art { position:relative; min-height:0; padding:4px 0 4px 28px; border-left:1px solid var(--border-light); display:grid; gap:18px; }
        .sms-quote { padding:16px 18px; border:1px solid var(--border-light); border-radius:var(--radius-md); background:var(--bg-muted); box-shadow:none; }
        .sms-meta { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-bottom:10px; padding-bottom:10px; border-bottom:1px solid var(--border-light); }
        .sms-meta strong { font-size:13px; font-weight:600; color:var(--text-main); }
        .sms-meta span { font-size:12px; color:var(--text-muted); }
        .sms-copy { margin:0; font-size:14px; line-height:1.6; color:var(--text-main); overflow-wrap:anywhere; }
        .sms-copy .sms-cue { padding:0 0 1px; background:transparent; color:var(--text-main); border-bottom:1.5px dashed var(--border-medium); font-weight:560; }
        .traps-block { padding:0 2px; }
        .traps-title { margin:0 0 4px; font-size:13px; font-weight:650; color:var(--text-main); }
        .traps-list { list-style:none; margin:0; padding:0; display:grid; }
        .traps-list li { display:grid; grid-template-columns:22px 1fr; gap:10px; align-items:baseline; padding:10px 0; border-bottom:1px solid var(--border-light); }
        .traps-list li:last-child { border-bottom:0; }
        .traps-list li > span { color:var(--text-muted); font-size:12px; font-weight:600; }
        .traps-list strong { display:block; font-size:13px; font-weight:600; color:var(--text-main); }
        .traps-list p { margin:2px 0 0; font-size:12.5px; line-height:1.45; color:var(--text-muted); }
        :global(.demo-check-link) { display:inline-flex; align-items:center; gap:6px; margin-top:8px; color:var(--link-color); font-size:13px; font-weight:600; text-decoration:none; }
        :global(.demo-check-link:hover) { text-decoration:underline; }
        .landing-gallery { padding:38px 0 45px; border-bottom:1px solid var(--border-light); }
        .gallery-heading { display:flex; justify-content:space-between; align-items:end; gap:20px; margin-bottom:20px; }
        .section-kicker { color:var(--text-muted); font:10px var(--font-mono); font-weight:600; letter-spacing:.12em; }
        .gallery-heading h2 { margin-top:8px; font-size:26px; font-weight:630; letter-spacing:-.035em; }
        .gallery-heading > div > p:last-child { margin-top:6px; color:var(--text-muted); font-size:14px; }
        .gallery-count { display:flex; align-items:center; gap:9px; color:var(--text-muted); font:11px var(--font-mono); }
        .gallery-count i { width:30px; height:1px; background:var(--border-medium); }
        .entry-gallery { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
        .entry-card { display:grid; grid-template-rows:auto 140px 1fr; gap:13px; min-width:0; padding:15px; border:1px solid var(--border-light); border-radius:var(--radius-md); background:var(--gallery-card); box-shadow:var(--shadow-card); transition:transform .16s,border-color .16s; }
        .entry-card:hover { transform:translateY(-2px); border-color:var(--border-medium); }
        .entry-head { display:flex; align-items:center; justify-content:space-between; color:var(--text-muted); font:11px var(--font-mono); }
        .entry-icon { display:grid; place-items:center; width:31px; height:31px; border:1px solid var(--border-light); border-radius:var(--radius-sm); color:var(--text-muted); }
        .entry-preview { display:flex; align-items:center; justify-content:center; overflow:hidden; min-width:0; border-radius:var(--radius-sm); background:var(--preview-bg); color:var(--preview-ink); }
        .upload-preview { flex-direction:column; gap:9px; border:1px dashed var(--preview-border); color:var(--text-muted); cursor:pointer; transition:border-color 140ms ease, background 140ms ease; }
        .upload-preview:hover, .upload-preview-active { border-color:var(--link-color); }
        .upload-preview strong { color:var(--preview-ink); font-size:13px; font-weight:560; }
        .upload-preview small { font-size:10px; color:var(--text-muted); }
        .text-entry-preview { position:relative; align-items:flex-start; justify-content:flex-start; padding:25px; border:1px solid var(--preview-border); }
        .text-lines { display:grid; gap:10px; width:88%; }
        .text-lines i { height:6px; border-radius:4px; background:var(--preview-line); }
        .text-lines i:nth-child(2) { width:81%; }
        .text-lines i:nth-child(3) { width:58%; }
        .text-caret { position:absolute; top:67px; left:calc(25px + 59%); width:1px; height:15px; background:var(--link-color); }
        .practice-entry-preview { flex-direction:column; align-items:flex-end; gap:9px; padding:18px; }
        .practice-bubble { max-width:94%; padding:11px 13px; border-radius:var(--radius-md) var(--radius-md) 3px var(--radius-md); background:var(--sample-bubble); color:var(--sample-ink); font-size:12px; line-height:1.45; }
        .practice-entry-preview small { color:var(--text-muted); font-size:10px; }
        .entry-copy { display:flex; align-items:center; justify-content:space-between; gap:12px; }
        .entry-copy h3 { font-size:16px; font-weight:620; letter-spacing:-.015em; }
        .entry-copy p { margin-top:5px; color:var(--text-muted); font-size:12px; line-height:1.5; }
        :global(.entry-link) { display:grid; place-items:center; width:36px; height:36px; flex:none; border:1px solid var(--border-light); border-radius:var(--radius-sm); color:var(--text-main); background:var(--work-card); text-decoration:none; }
        :global(.entry-link:hover) { color:var(--link-color); border-color:var(--link-color); }
        .how-panel { display:grid; grid-template-columns:.85fr 1.15fr; gap:clamp(28px,5vw,68px); align-items:center; margin:36px 0; padding:26px clamp(18px,3vw,36px); border:1px solid var(--border-light); border-radius:var(--radius-lg); background:var(--bg-muted); box-shadow:none; }
        .how-copy h2 { margin-top:12px; font-size:clamp(24px,3vw,35px); line-height:1.1; letter-spacing:-.04em; font-weight:630; }
        .how-copy > p:last-child { max-width:340px; margin-top:12px; color:var(--text-muted); font-size:14px; line-height:1.55; }
        .steps-list { list-style:none; display:grid; }
        .steps-list li { display:grid; grid-template-columns:28px 1fr; align-items:center; gap:12px; padding:14px 0; border-bottom:1px solid var(--border-light); }
        .steps-list li:last-child { border-bottom:0; }
        .steps-list li > span { color:var(--link-color); font:11px var(--font-mono); font-weight:600; }
        .steps-list h3 { font-size:14px; font-weight:620; }
        .steps-list p { margin-top:4px; color:var(--text-muted); font-size:12px; line-height:1.45; }
        .steps-list li > svg { color:var(--text-muted); }
        .family-band { display:flex; align-items:center; gap:16px; padding:19px 21px; border:1px solid var(--border-light); border-radius:var(--radius-md); background:var(--gallery-card); box-shadow:var(--shadow-card); }
        .family-symbol { display:grid; place-items:center; width:43px; height:43px; flex:none; border:1px solid var(--border-light); border-radius:var(--radius-sm); color:var(--brand-mark-bg); background:var(--bg-muted); }
        .family-copy .section-kicker { margin-bottom:6px; }
        .family-band h2 { font-size:16px; font-weight:620; }
        .family-band p:not(.section-kicker) { margin-top:4px; color:var(--text-muted); font-size:13px; }
        :global(.family-cta) { display:inline-flex; align-items:center; gap:12px; margin-left:auto; padding:10px 13px; border:1px solid var(--border-light); border-radius:var(--radius-sm); color:var(--text-main); background:var(--work-card); text-decoration:none; font-size:12px; font-weight:560; white-space:nowrap; }
        :global(.family-cta:hover) { color:var(--link-color); border-color:var(--link-color); }
        .landing-footer { display:flex; justify-content:space-between; gap:18px; padding:22px 0 4px; color:var(--text-muted); font-size:12px; font-weight:500; }
        :global(.landing-footer a) { display:flex; align-items:center; gap:6px; color:var(--text-muted); text-decoration:none; }
        :global(.landing-footer a:hover) { color:var(--link-color); }
        @media(max-width:1050px) { .landing-hero { grid-template-columns:minmax(0,1fr); gap:26px; } .hero-art { width:100%; max-width:640px; margin:0 auto; padding-left:0; border-left:0; border-top:1px solid var(--border-light); padding-top:24px; } }
        @media(max-width:800px) { .entry-gallery { grid-template-columns:1fr; } .entry-card { grid-template-columns:36px minmax(100px,.7fr) 1.4fr; grid-template-rows:auto auto; align-items:center; gap:5px 12px; } .entry-head { grid-row:1 / 3; align-self:start; } .entry-head > span:not(.entry-icon) { display:none; } .entry-preview { grid-row:1 / 3; grid-column:2; height:95px; } .entry-copy { grid-column:3; } .how-panel { grid-template-columns:1fr; gap:18px; } .how-copy h2 br { display:none; } }
        @media(max-width:680px) {
          .landing-hero { grid-template-columns:1fr; padding:6px 0 28px; gap:22px; }
          .hero-actions { flex-direction:column; align-items:stretch; gap:10px; }
          :global(.primary-action) { width:100%; justify-content:center; min-height:50px; }
          :global(.secondary-action) { justify-content:center; min-height:44px; }
          .hero-art { min-height:0; padding:18px 0 6px; }
          .message-window { margin-top:14px; }
          .hero-trust { flex-direction:column; gap:10px; align-items:flex-start; }
          .landing-gallery { padding:26px 0 32px; }
          .gallery-heading h2 { font-size:22px; }
          .entry-card { grid-template-columns:1fr; grid-template-rows:auto; gap:12px; padding:14px; }
          .entry-head { grid-row:auto; display:flex; align-items:center; justify-content:space-between; }
          .entry-head > span:not(.entry-icon) { display:inline; }
          .entry-preview { grid-row:auto; grid-column:auto; height:116px; }
          .entry-copy { grid-column:auto; }
          .entry-copy h3 { font-size:15px; }
          .entry-copy p { font-size:13px; }
          :global(.entry-link) { width:40px; height:40px; }
          .how-panel { margin:24px 0; padding:18px 16px; border-radius:var(--radius-md); }
          .steps-list li { grid-template-columns:28px 1fr 16px; gap:10px; }
          .family-band { flex-direction:column; align-items:stretch; padding:16px; gap:12px; }
          .family-copy { min-width:0; }
          .family-band h2 { font-size:15px; }
          .family-band p:not(.section-kicker) { line-height:1.45; font-size:13px; }
          :global(.family-cta) { margin-left:0; width:100%; justify-content:space-between; min-height:44px; padding:10px 14px; font-size:13px; gap:8px; }
          .family-cta svg { width:16px; height:16px; }
          .landing-footer { flex-direction:column; align-items:flex-start; gap:10px; font-size:12px; }
        }
      `}</style>
    </Shell>
  );
}
