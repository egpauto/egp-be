/**
 * COMPAT FACADE — the AI chat logic now lives under services/ai/.
 * This file re-exports the previous public surface so existing require() paths
 * (controllers/aiChat.controller.js) keep working. New code should import from
 * "./services/ai" instead.
 */

module.exports = require("./ai");
