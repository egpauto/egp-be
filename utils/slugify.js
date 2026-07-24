// Slug utilities for blog (and reusable elsewhere).
// Latinises, lowercases, hyphen-joins; returns "" for scripts that yield no
// latin chars (e.g. a pure Bengali title) so the caller can fall back.

const crypto = require("crypto");

const COMBINING_DIACRITICS = /[̀-ͯ]/g;

const slugify = (text) =>
  String(text || "")
    .normalize("NFKD")
    .replace(COMBINING_DIACRITICS, "") // strip combining diacritics
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // drop non url-safe chars
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

/**
 * Guarantee a unique slug for a Mongoose model.
 * @param {import("mongoose").Model} Model
 * @param {string} rawSlug           preferred slug text (already latin, or a title)
 * @param {string|null} excludeId    _id to ignore (used on update)
 * @param {string} fallbackPrefix    used when rawSlug yields nothing
 */
const ensureUniqueSlug = async (Model, rawSlug, excludeId = null, fallbackPrefix = "item") => {
  let base = slugify(rawSlug);
  if (!base) base = `${fallbackPrefix}-${crypto.randomBytes(3).toString("hex")}`;

  let slug = base;
  let attempt = 1;
  while (attempt < 100) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Model.findOne(query).lean().select("_id");
    if (!exists) return slug;
    attempt += 1;
    slug = `${base}-${attempt}`;
  }
  return `${base}-${crypto.randomBytes(2).toString("hex")}`;
};

module.exports = { slugify, ensureUniqueSlug };
