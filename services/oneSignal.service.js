const axios = require("axios");

const ONE_SIGNAL_API_URL = "https://api.onesignal.com/notifications";
const MAX_EXTERNAL_IDS_PER_REQUEST = 20000;

const getConfig = () => {
  const appId = process.env.ONESIGNAL_APP_ID;
  const apiKey = process.env.ONESIGNAL_API_KEY;

  if (!appId || !apiKey) {
    return null;
  }

  return { appId, apiKey };
};

const chunk = (items, size) => {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
};

const sanitizeExternalIds = (externalIds) => {
  return [
    ...new Set(
      externalIds
        .map((id) => (id === undefined || id === null ? "" : String(id).trim()))
        .filter(Boolean)
    ),
  ];
};

exports.sendPushToExternalIds = async ({
  externalIds,
  title,
  message,
  data = {},
  url,
}) => {
  const config = getConfig();
  if (!config) {
    return { skipped: true, reason: "OneSignal is not configured" };
  }

  const ids = sanitizeExternalIds(externalIds || []);
  if (ids.length === 0) {
    return { skipped: true, reason: "No OneSignal external IDs provided" };
  }

  const responses = [];

  for (const idBatch of chunk(ids, MAX_EXTERNAL_IDS_PER_REQUEST)) {
    const payload = {
      app_id: config.appId,
      target_channel: "push",
      include_aliases: {
        external_id: idBatch,
      },
      headings: { en: title },
      contents: { en: message },
      data,
    };

    if (url) {
      payload.url = url;
    }

    const response = await axios.post(ONE_SIGNAL_API_URL, payload, {
      headers: {
        Authorization: `Key ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 10000,
    });

    responses.push(response.data);
  }

  return { skipped: false, responses };
};
