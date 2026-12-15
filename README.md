# ShiftSage

ShiftSage is a shift coach for independent restaurants, cafes, and small multi-unit food brands. Crew ask a question in the chat apps they already use. The answer comes from the restaurant's own recipes, SOPs, and allergen sheets, and it names the section. New hires get a short lesson and a quiz. Opening, mid-shift, and closing lists run per location. Questions the binder cannot answer show up for the owner, and allergen or food-safety questions go to the shift manager.

![ShiftSage landing page](docs/screenshot-landing.png)

![ShiftSage crew chat for the fictional Hearth & Rye cafes](docs/screenshot-app.png)

## Pain point

The procedure already exists. It is in a binder, a shared doc, or one manager's head. On a busy shift the question is at the station: how long the brioche proofs, whether the pesto has nuts, what the cold well is allowed to read. The person who knows is off the line. New hires guess, the checklist stays on a clipboard in the office, and the owner does not see which SOP is missing until something goes wrong.

## Target users

Owners and operators of independent restaurants, cafes, and small food brands with about 1 to 10 locations. Day to day, the users are deskless crew and shift managers who already text, plus the owner who writes the SOPs and looks at the gaps.

## Why it's fundable now

Recent funding and launches are clustering around the same job: turn frontline procedures into something a person can use while they work, often inside the chat tools crews already have. The notes below use only these public sources.

- Bites raised a $40M Series A on October 29, 2026 to turn frontline procedures into short training delivered via WhatsApp and Teams. [GlobeNewswire](https://www.globenewswire.com/news-release/2026/10/29/3391083/0/en/bites-raises-40m-series-a-to-turn-frontline-training-into-a-business-performance-engine.html) and [Calcalist Tech](https://www.calcalistech.com/ctechnews/article/s1t5soetmx).
- Humand raised a $66M Series A on February 26, 2026 to build an AI operating system for deskless workers. [Humand](https://humand.co/en/press/humand-raises-66-million-series-a-to-build-the-ai-operating-system-for-the-worlds-2-7-billion-deskless-workers/).
- Orbio raised $21M to automate hiring and onboarding for frontline workers, reported by TechCrunch on June 14, 2026. [TechCrunch](https://techcrunch.com/2026/06/14/orbio-raises-21-million-to-automate-hiring-and-onboarding-for-frontline-workers/).
- Opus Training raised a Series B to scale AI-powered training and operations for the frontline workforce. [Opus](https://www.opus.so/blog/opus-training-raises-series-b-to-scale-ai-powered-training-and-operations-for-the-frontline-workforce).
- Y Combinator launched Sidekick, an AI agent that handles frontline operations over text. [Y Combinator](https://www.ycombinator.com/launches/SNH-sidekick-ai-agent-that-handles-frontline-operations-over-text).
- Open-source work is moving in the same direction: agents that live inside chat apps, and processes written down as skills an agent can follow. [LangBot](https://github.com/langbot-app/LangBot), [obra/superpowers](https://github.com/obra/superpowers), and [mattpocock/skills](https://github.com/mattpocock/skills).

## How it differs

ShiftSage is for independent restaurants and small cafe groups, not a global deskless suite. Answers are cited from the SOP section the owner uploaded. The demo matcher does not guess: if the library is silent, the question is logged as a knowledge gap and the owner can turn it into the next SOP. Allergen and food-safety questions are escalated to that location's shift manager even when an SOP answer exists. The sample brand, Hearth & Rye, is fictional.

## How to run

Open `index.html` in a browser, or use the GitHub Pages site once it is published:

https://shelly6243346.github.io/shiftsage/

The workspace is `app.html`. There is no build step, no server, and no API key. Demo data stays in `localStorage` on that browser. **Reset demo data** is in the sidebar and under Settings. It restores the fictional cafe and leaves waitlist notes on the marketing page alone.

## Next steps

- Connect real WhatsApp, SMS, and Slack. In this demo those channels are simulated.
- Replace the on-device keyword matcher with retrieval over the owner's documents, still required to cite a section.
- Connect the POS so item names and checks stay aligned with what the cafe actually sells.
- Support more than one language, so a lesson and a chat answer can follow the person on shift.
