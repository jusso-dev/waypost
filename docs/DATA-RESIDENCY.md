# Regional Data Residency & Governance

Because Waypost runs entirely inside your own Microsoft Dataverse environment, data residency follows your Power Platform geography.

## Deploying in Australia (or Any Sovereign / Regional Geo)

- **Dataverse Database:** Provision your environment in the **Australia** geo (Australia East in New South Wales and Australia Southeast in Victoria). Core operational tables (`wp_ticket`, `wp_configurationitem`, `wp_knowledgearticle`, `wp_timeentry`, etc.) remain in-region.
- **Power Pages Portal:** Reads and writes directly to your regional Dataverse environment without duplicating data into an external database.
- **Power Automate Flows:** Execute inside the same environment region as Dataverse.
- **AI Features (Opt-In by Design):** `wp_AiFeaturesEnabled` defaults to `no`. Before enabling AI classification, Ticket Brief summarisation, sentiment detection, or Copilot Studio agents, verify that your configured `wp_AiEndpointUrl` and Copilot Studio environment comply with your organisation's regional data-processing policy.
- **Licensing Transparency:** Every Waypost component is MIT-licensed open source with zero per-seat vendor fees or minimum user counts. You only license the underlying Microsoft Power Platform capabilities you choose to enable (Power Apps / Dynamics 365 for agents, Power Pages capacity if exposing an authenticated portal, Power BI Pro for report authors, and Copilot Studio if enabling conversational AI).
