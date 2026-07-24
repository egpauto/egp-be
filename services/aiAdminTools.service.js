/**
 * COMPAT FACADE — admin read tools now live under services/ai/tools/.
 * Re-exports the previous public surface so existing require() paths
 * (services/aiChat.service / orchestrator) and tests keep working unchanged.
 * New code should import from "./services/ai/tools" instead.
 */

module.exports = require("./ai/tools");
