/**
 * COMPAT FACADE — admin action-proposal pipeline now lives at
 * services/ai/adminActions.service.js. Re-exports the previous public surface so
 * existing require() paths and tests keep working unchanged. New code should
 * import from "./services/ai/adminActions.service" instead.
 */

module.exports = require("./ai/adminActions.service");
