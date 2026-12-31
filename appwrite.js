// Public browser configuration. Never place server API keys here.
const client = new globalThis.Appwrite.Client()
  .setEndpoint("https://sgp.cloud.appwrite.io/v1")
  .setProject("6b35cd700035853e7d84");

export { client };

export const connectionReady = Promise.resolve()
  .then(() => client.ping())
  .then(() => {
    console.info("[ARTELIER] Appwrite connection successful");
    return true;
  })
  .catch(error => {
    console.warn("[ARTELIER] Appwrite connection failed:", error.message);
    return false;
  });
