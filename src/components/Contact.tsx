/* eslint-disable */
"use client";

import { useState } from "react";
import * as motion from "framer-motion/client";
import styles from "./Contact.module.css";
import type { Profile } from "@/lib/supabase/types";
import { supabase } from "@/lib/supabase/client";
import { getSocialLinks } from "@/lib/social";
import {
  APPLE_EASE,
  APPLE_VIEWPORT,
  APPLE_HEADER_INITIAL,
  APPLE_HEADER_ANIMATE,
  APPLE_HEADER_TRANSITION,
  APPLE_CARD_INITIAL,
  APPLE_CARD_ANIMATE,
} from "@/lib/apple-motion";

export default function Contact({ profile }: { profile: Profile | null }) {
  const { githubUrl, linkedinUrl, email } = getSocialLinks(profile);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    hp_company: "", // Anti-bot honeypot
  });

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [lastSubmittedAt, setLastSubmittedAt] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (status === "error") {
      setStatus("idle");
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "Name is required.";
    if (!formData.email.trim()) return "Email is required.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) return "Please enter a valid email address.";
    if (!formData.message.trim()) return "Message is required.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Silent honeypot check: If bot filled the hidden field, pretend success without writing to DB
    if (formData.hp_company && formData.hp_company.trim().length > 0) {
      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "", hp_company: "" });
      return;
    }

    // 2. Client-side throttle: enforce minimum 15 seconds between submissions
    const now = Date.now();
    if (now - lastSubmittedAt < 15000) {
      setErrorMessage("Please wait a moment before sending another message.");
      setStatus("error");
      return;
    }
    
    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const { error } = await supabase.from("messages").insert([
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim() || null,
          message: formData.message.trim(),
          status: "unread",
        },
      ]);

      if (error) throw new Error(error.message);

      setLastSubmittedAt(Date.now());
      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "", hp_company: "" });
    } catch (err: any) {
      console.error("Submission error:", err);
      setErrorMessage("Failed to send message. Please try again later.");
      setStatus("error");
    }
  };

  return (
    <section id="contact" className={styles.contactSection}>
      <div className={styles.container}>
        <motion.div
          initial={APPLE_HEADER_INITIAL}
          whileInView={APPLE_HEADER_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={APPLE_HEADER_TRANSITION}
        >
          <h2 className={styles.heading}>Let's build something.</h2>
          <p className={styles.text}>
            Interested in hardware, VLSI, FPGA or intelligent embedded systems? Let's connect.
          </p>
        </motion.div>
        
        <motion.div
          className={styles.buttonGroup}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={APPLE_VIEWPORT}
          transition={{ duration: 0.72, delay: 0.1, ease: APPLE_EASE }}
        >
          <a href={`mailto:${email}`} data-magnetic="true" data-sheen="true" className={styles.primaryBtn}>
            Direct Email
          </a>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic="true"
            data-sheen="true"
            className={styles.secondaryBtn}
          >
            GitHub ↗
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic="true"
            data-sheen="true"
            className={styles.secondaryBtn}
          >
            LinkedIn ↗
          </a>
        </motion.div>

        <motion.div
          data-spotlight="card"
          className={styles.formContainer}
          initial={APPLE_CARD_INITIAL}
          whileInView={APPLE_CARD_ANIMATE}
          viewport={APPLE_VIEWPORT}
          transition={{ duration: 0.8, delay: 0.16, ease: APPLE_EASE }}
        >
          {status === "success" && (
            <div className={styles.successMsg}>
              Message sent successfully. Thank you for reaching out!
            </div>
          )}
          
          {status === "error" && (
            <div className={styles.errorMsg}>
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Anti-bot honeypot field - visually hidden from human users */}
            <div style={{ display: "none", position: "absolute", left: "-9999px" }} aria-hidden="true">
              <label htmlFor="hp_company">Company Website</label>
              <input
                type="text"
                id="hp_company"
                name="hp_company"
                tabIndex={-1}
                autoComplete="off"
                value={formData.hp_company}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.label}>Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={styles.input}
                disabled={status === "submitting"}
                placeholder="Your Name"
                required
              />
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="email" className={styles.label}>Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={styles.input}
                disabled={status === "submitting"}
                placeholder="your.email@example.com"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="subject" className={styles.label}>Subject (Optional)</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className={styles.input}
                disabled={status === "submitting"}
                placeholder="What is this regarding?"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="message" className={styles.label}>Message *</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                className={styles.textarea}
                disabled={status === "submitting"}
                placeholder="Write your message here..."
                required
              />
            </div>

            <button 
              type="submit" 
              data-magnetic="true"
              data-sheen="true"
              className={styles.submitBtn}
              disabled={status === "submitting"}
            >
              {status === "submitting" ? "Sending..." : "Send Message"}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
