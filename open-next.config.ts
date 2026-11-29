import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Current app routes do not use ISR or on-demand revalidation, so the default
// Workers cache is sufficient and avoids requiring an account-specific R2.
export default defineCloudflareConfig();
