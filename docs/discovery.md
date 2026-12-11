# SafeAid search and discovery

The canonical site is [getsafeaid.vercel.app](https://getsafeaid.vercel.app). The public discovery set includes the homepage, FAQ, How It Works, About, Emergency Contacts and Privacy. The sitemap and llms.txt use the same six canonical URLs. The two new pages use extensionless routes and their backing HTML aliases redirect permanently.

The homepage describes SafeAid as a WebSite and WebApplication published by the SafeAid project. Each public page describes its own canonical URL. About uses AboutPage, FAQ uses FAQPage, and interior pages use BreadcrumbList matching the visible breadcrumb. The Organization entity identifies the project by name without implying a registered entity, institutional affiliation or clinical credentials. JSON-LD is embedded as data under the existing CSP. The FAQ entries reproduce the visible wording. Schema markup and llms.txt do not guarantee rich results, citations, or indexing.

## Crawler policy

Public discovery and user-requested retrieval groups exclude `/api`, `/api/`, and `/404.html`. The deployed configuration also sends `X-Robots-Tag: noindex, nofollow` on noncanonical hosts. Preview access should remain protected by the hosting platform. Robots rules are crawler directives, and actual adherence varies by operator. User-initiated fetches can be handled differently from automated crawling.

| Agent | Purpose | Policy and official reference |
| --- | --- | --- |
| Googlebot | Google Search crawling | Public pages allowed. [Google common crawlers](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers) |
| Bingbot | Bing search crawling | Public pages allowed. [Bing crawler verification](https://www.bing.com/webmasters/help/how-to-verify-bingbot-3905dc26) |
| OAI-SearchBot | OpenAI search discovery | Public pages allowed. [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots) |
| PerplexityBot | Perplexity search indexing | Public pages allowed. [Perplexity crawler documentation](https://docs.perplexity.ai/guides/bots) |
| Claude-SearchBot | Anthropic search discovery | Public pages allowed. [Anthropic crawler documentation](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| ChatGPT-User, Perplexity-User, Claude-User | Retrieval initiated by an individual user | Public paths only where the operator honors robots.txt. [OpenAI](https://developers.openai.com/api/docs/bots) · [Perplexity](https://docs.perplexity.ai/guides/bots) · [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| Applebot | Apple search and discovery | Public pages allowed. [Applebot documentation](https://support.apple.com/en-us/119829) |
| GPTBot | Automated crawling for model improvement | All paths disallowed. [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots) |
| Google-Extended | Robots control for certain Gemini training and grounding uses | All paths disallowed for this token. Googlebot retains public search access. This can also limit some Gemini grounding. [Google common crawlers](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers) |
| ClaudeBot | Crawling for model training | All paths disallowed. [Anthropic crawler documentation](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| CCBot | Common Crawl's open web corpus, which can be used for training | All paths disallowed for the corpus crawler. [Common Crawl CCBot](https://commoncrawl.org/ccbot) |
| Applebot-Extended | Robots control for Apple foundation model training | All paths disallowed for this token. Applebot retains public search access. [Applebot documentation](https://support.apple.com/en-us/119829) |
| Other agents | Default robots group | Public pages allowed and API and error paths excluded. |

Live checks of the official crawler references were blocked by the Cloud proxy. The mappings reflect the published agent identifiers and should be checked against the linked operator documentation before production. The repository tests verify SafeAid's policy syntax and explicit exclusions.

## Research and page mapping

On 2026-12-11, GitHub repository search for `first aid assistant in:name,description` and `campus emergency in:name,description` returned the public projects below. Their READMEs supplied descriptions for a qualitative comparison. Web search, live competitor websites and autocomplete were unavailable because of restricted network access and the lack of a search connector. There are no verified impressions, rankings, search volumes, difficulty scores, live SERPs or answer-engine citation results in this analysis.

| Comparable project | Observed scope | Opportunity for SafeAid |
| --- | --- | --- |
| [LLAMA First Aid](https://github.com/Amatofrancesco99/llama-first-aid) | Describes a GenAI first-aid assistant with step-by-step guidance. | Explain SafeAid's photo input, visible educational samples, and emergency escalation independently of the AI response. |
| [MIT Manipal Directory](https://github.com/aaditagrawal/campus-dir) | Describes campus-specific services and emergency contact lookup. | Give a direct answer for India's 112 and explain how to find an institution's official local contacts. |
| [CERS](https://github.com/leonardogendo/CERS) | Archived project describing emergency reporting, GPS location and campus responder coordination. | Make SafeAid's informational scope and call-first behavior explicit so readers do not confuse guidance with emergency dispatch. |

The primary, secondary and long-tail terms below are editorial targets informed by the observed project descriptions and SafeAid's actual features. The questions are proposed queries users might enter in Google or an answer engine. They were neither taken from autocomplete nor verified as query-volume data.

| Canonical page | Primary target | Secondary and long-tail targets | Conversational queries and intent |
| --- | --- | --- | --- |
| `/` | AI-assisted campus first-aid information | AI first-aid assistant, student first-aid information | “What AI first-aid information tool can students explore?” Discover what the app does and find the information pages. |
| `/faq` | SafeAid first-aid FAQ | Can AI diagnose an injury from a photo, first-aid educational tools, AI unavailable | “Can SafeAid analyze a photo?”, “Does it store photos?”, “Will it still tell me to call for help if Gemini is down?” Find a concise answer and its limit. |
| `/how-it-works` | How AI-assisted first aid works | Image-based first-aid assistance, incident descriptions, AI-assisted translations | “What happens when I upload a photo for first-aid information?”, “How does SafeAid decide when to show an emergency alert?” Understand inputs, processing and output. |
| `/about.html` | SafeAid scope and safety | Campus emergency assistance limits, general first-aid educational information | “Can SafeAid replace a medical professional?”, “What are the limitations of AI first-aid guidance?” Evaluate suitability. |
| `/emergency-contacts.html` | India emergency number 112 | Emergency helpline information in India, campus emergency contacts | “What number do I call for an emergency in India?”, “Where do I verify my campus’s emergency number?” Find an immediate action and an official source. |
| `/privacy.html` | SafeAid privacy and AI processing | First-aid photo privacy, Google Gemini processing | “What first-aid information does SafeAid send to Gemini?” Understand data handling. |

## IndexNow

The public ownership file is [58fb98bc95cef8432206501f2a7aea65.txt](../public/58fb98bc95cef8432206501f2a7aea65.txt). The key is a public ownership identifier. After the updated production site is live and the key file returns HTTP 200 with its exact key, run one of the following commands from the checkout:

```sh
npm run indexnow -- /faq
npm run indexnow -- /faq /how-it-works https://getsafeaid.vercel.app/
```

Pass only pages that changed. The script uses the canonical sitemap as its allowlist and checks the deployed key, HTTP status, indexing directives and self-canonical for each submitted page. It then sends a single request to the shared endpoint. HTTP 200 indicates acceptance and HTTP 202 indicates pending key validation. Neither is evidence of indexing. The script exits nonzero on verification or submission failure and performs no automatic retries. No URLs were sent while building or testing this feature. [IndexNow protocol](https://www.indexnow.org/documentation) · [Microsoft reference implementation](https://github.com/microsoft/indexnow-wordpress-plugin)

The owner handles Search Console, Bing Webmaster Tools, analytics and any external verification separately after deployment.
