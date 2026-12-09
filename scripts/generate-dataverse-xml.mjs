#!/usr/bin/env node
/**
 * Generates standard Microsoft Dataverse unpacked solution XML files
 * from solution/schema/dataverse-model.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const model = JSON.parse(
  fs.readFileSync(path.join(root, 'solution/schema/dataverse-model.json'), 'utf8')
);

const xmlEscape = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const ensureDir = (p) => fs.mkdirSync(p, { recursive: true });

// 1. Global OptionSets XML
const optionSetXml = `<?xml version="1.0" encoding="utf-8"?>
<optionsets xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
${model.optionSets
  .map((os, osIdx) => {
    const baseVal = model.publisher.optionValuePrefix + osIdx * 100;
    return `  <optionset Name="${xmlEscape(os.name)}" localizedName="${xmlEscape(os.displayName)}">
    <OptionSetType>picklist</OptionSetType>
    <IsGlobal>1</IsGlobal>
    <IsCustomizable>1</IsCustomizable>
    <displaynames>
      <displayname description="${xmlEscape(os.displayName)}" languagecode="1033" />
    </displaynames>
    <options>
${os.options
  .map(
    (label, optIdx) => `      <option value="${baseVal + optIdx}">
        <labels>
          <label description="${xmlEscape(label)}" languagecode="1033" />
        </labels>
      </option>`
  )
  .join('\n')}
    </options>
  </optionset>`;
  })
  .join('\n')}
</optionsets>
`;

ensureDir(path.join(root, 'solution/src/OptionSets'));
fs.writeFileSync(path.join(root, 'solution/src/OptionSets/wp_optionsets.xml'), optionSetXml);

// 2. Entity XML files + collect relationships
const relationships = [];

const dataverseTypeMap = {
  String: 'nvarchar',
  Memo: 'ntext',
  Integer: 'int',
  Decimal: 'decimal',
  Boolean: 'bit',
  DateTime: 'datetime',
  Picklist: 'picklist',
  Lookup: 'lookup',
};

for (const entity of model.entities) {
  const entDir = path.join(root, 'solution/src/Entities', entity.logicalName);
  ensureDir(entDir);

  const attrsXml = entity.columns
    .map((col) => {
      const dvType = dataverseTypeMap[col.type] || 'nvarchar';
      if (col.type === 'Lookup') {
        relationships.push({
          name: `${entity.logicalName}_${col.name}_${col.target}`,
          referencingEntity: entity.logicalName,
          referencingAttribute: col.name,
          referencedEntity: col.target,
        });
      }
      const extra = [];
      if (col.maxLength) extra.push(`        <MaxLength>${col.maxLength}</MaxLength>`);
      if (col.autoNumber) extra.push(`        <AutoNumberFormat>${xmlEscape(col.autoNumber)}</AutoNumberFormat>`);
      if (col.optionSet) extra.push(`        <OptionSetName>${xmlEscape(col.optionSet)}</OptionSetName>`);
      if (col.target) extra.push(`        <LookupTarget>${xmlEscape(col.target)}</LookupTarget>`);

      return `      <attribute PhysicalName="${xmlEscape(col.name)}">
        <Type>${dvType}</Type>
        <Name>${xmlEscape(col.name)}</Name>
        <LogicalName>${xmlEscape(col.name)}</LogicalName>
        <RequiredLevel>${col.required ? 'required' : 'none'}</RequiredLevel>
        <DisplayMask>ValidForAdvancedFind|ValidForForm|ValidForGrid</DisplayMask>
        <IsAuditEnabled>1</IsAuditEnabled>
        <IsCustomizable>1</IsCustomizable>
${extra.join('\n')}
        <displaynames>
          <displayname description="${xmlEscape(col.displayName)}" languagecode="1033" />
        </displaynames>
      </attribute>`;
    })
    .join('\n');

  const formFields = entity.columns
    .slice(0, 12)
    .map(
      (col) => `              <row>
                <cell id="${xmlEscape(entity.logicalName)}_${xmlEscape(col.name)}">
                  <labels><label description="${xmlEscape(col.displayName)}" languagecode="1033" /></labels>
                  <control id="${xmlEscape(col.name)}" datafieldname="${xmlEscape(col.name)}" />
                </cell>
              </row>`
    )
    .join('\n');

  const viewCols = entity.columns
    .slice(0, 6)
    .map((col) => `            <cell name="${xmlEscape(col.name)}" width="150" />`)
    .join('\n');

  const entityXml = `<?xml version="1.0" encoding="utf-8"?>
<Entity xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Name LocalizedName="${xmlEscape(entity.displayName)}" OriginalName="${xmlEscape(entity.displayName)}">${xmlEscape(entity.logicalName)}</Name>
  <EntityInfo>
    <entity Name="${xmlEscape(entity.logicalName)}">
      <LocalizedNames>
        <LocalizedName description="${xmlEscape(entity.displayName)}" languagecode="1033" />
      </LocalizedNames>
      <LocalizedCollectionNames>
        <LocalizedCollectionName description="${xmlEscape(entity.pluralName)}" languagecode="1033" />
      </LocalizedCollectionNames>
      <Descriptions>
        <Description description="${xmlEscape(entity.description)}" languagecode="1033" />
      </Descriptions>
      <OwnershipTypeMask>${xmlEscape(entity.ownership)}</OwnershipTypeMask>
      <PrimaryNameAttribute>${xmlEscape(entity.primaryAttribute)}</PrimaryNameAttribute>
      <IsAuditEnabled>1</IsAuditEnabled>
      <IsActivity>0</IsActivity>
      <ChangeTrackingEnabled>1</ChangeTrackingEnabled>
      <IsAvailableOffline>1</IsAvailableOffline>
      <attributes>
${attrsXml}
      </attributes>
    </entity>
  </EntityInfo>
  <FormXml>
    <forms type="main">
      <systemform>
        <formid>{${entity.logicalName}-main-form}</formid>
        <LocalizedNames>
          <LocalizedName description="${xmlEscape(entity.displayName)} Main Form" languagecode="1033" />
        </LocalizedNames>
        <form>
          <tabs>
            <tab name="general" expanded="true">
              <labels><label description="General" languagecode="1033" /></labels>
              <columns>
                <column width="100%">
                  <sections>
                    <section name="summary" showlabel="true">
                      <labels><label description="Summary" languagecode="1033" /></labels>
                      <rows>
${formFields}
                      </rows>
                    </section>
                  </sections>
                </column>
              </columns>
            </tab>
          </tabs>
        </form>
      </systemform>
    </forms>
  </FormXml>
  <SavedQueries>
    <savedqueries>
      <savedquery>
        <savedqueryid>{${entity.logicalName}-active-view}</savedqueryid>
        <LocalizedNames>
          <LocalizedName description="Active ${xmlEscape(entity.pluralName)}" languagecode="1033" />
        </LocalizedNames>
        <layoutxml>
          <grid name="resultset" jump="${xmlEscape(entity.primaryAttribute)}" select="1">
            <row name="result" id="${xmlEscape(entity.logicalName)}id">
${viewCols}
            </row>
          </grid>
        </layoutxml>
        <fetchxml>
          <fetch version="1.0" mapping="logical">
            <entity name="${xmlEscape(entity.logicalName)}">
              <attribute name="${xmlEscape(entity.primaryAttribute)}" />
              <filter type="and">
                <condition attribute="statecode" operator="eq" value="0" />
              </filter>
            </entity>
          </fetch>
        </fetchxml>
      </savedquery>
    </savedqueries>
  </SavedQueries>
</Entity>
`;

  fs.writeFileSync(path.join(entDir, 'Entity.xml'), entityXml);
}

// 3. Relationships.xml
const relationshipsXml = `<?xml version="1.0" encoding="utf-8"?>
<EntityRelationships xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
${relationships
  .map(
    (rel) => `  <EntityRelationship Name="${xmlEscape(rel.name)}">
    <EntityRelationshipType>OneToMany</EntityRelationshipType>
    <IsCustomizable>1</IsCustomizable>
    <ReferencingEntityName>${xmlEscape(rel.referencingEntity)}</ReferencingEntityName>
    <ReferencedEntityName>${xmlEscape(rel.referencedEntity)}</ReferencedEntityName>
    <ReferencingAttributeName>${xmlEscape(rel.referencingAttribute)}</ReferencingAttributeName>
    <CascadeDelete>RemoveLink</CascadeDelete>
    <CascadeAssign>NoCascade</CascadeAssign>
    <CascadeShare>NoCascade</CascadeShare>
    <CascadeUnshare>NoCascade</CascadeUnshare>
  </EntityRelationship>`
  )
  .join('\n')}
</EntityRelationships>
`;
ensureDir(path.join(root, 'solution/src/Other'));
fs.writeFileSync(path.join(root, 'solution/src/Other/Relationships.xml'), relationshipsXml);

// 4. EnvironmentVariables.xml
const envVarsXml = `<?xml version="1.0" encoding="utf-8"?>
<environmentvariabledefinitions>
  <environmentvariabledefinition schemaname="wp_SupportMailbox">
    <displayname default="Waypost Support Intake Mailbox" />
    <description default="Shared Exchange Online mailbox monitored by the Email-to-Ticket Power Automate flow." />
    <type>100000000</type>
    <defaultvalue>servicedesk@example.org</defaultvalue>
  </environmentvariabledefinition>
  <environmentvariabledefinition schemaname="wp_PortalBaseUrl">
    <displayname default="Waypost Power Pages Portal URL" />
    <description default="Base HTTPS URL of the Waypost Power Pages self-service portal used in ticket, approval, and survey links." />
    <type>100000000</type>
    <defaultvalue>https://portal.example.org</defaultvalue>
  </environmentvariabledefinition>
  <environmentvariabledefinition schemaname="wp_WebhookSigningSecret">
    <displayname default="Inbound Event Gateway Signing Secret" />
    <description default="HMAC-SHA256 shared secret (preferably bound to Azure Key Vault) verifying inbound monitoring and issue-sync webhooks." />
    <type>100000005</type>
    <defaultvalue></defaultvalue>
  </environmentvariabledefinition>
  <environmentvariabledefinition schemaname="wp_AiFeaturesEnabled">
    <displayname default="Enable AI Triage, Brief &amp; KCS Drafts" />
    <description default="Toggle autonomous AI classification, Ticket Brief summarisation, sentiment detection, and KCS article drafting." />
    <type>100000002</type>
    <defaultvalue>no</defaultvalue>
  </environmentvariabledefinition>
  <environmentvariabledefinition schemaname="wp_AiEndpointUrl">
    <displayname default="AI Model Endpoint URL" />
    <description default="Regional Azure OpenAI or AI Builder endpoint URL (keep inside your tenant geo for strict data residency)." />
    <type>100000000</type>
    <defaultvalue></defaultvalue>
  </environmentvariabledefinition>
  <environmentvariabledefinition schemaname="wp_ExternalTrackerWebhookUrl">
    <displayname default="External Engineering Tracker Sync Endpoint" />
    <description default="Outbound REST/Webhook URL for bi-directional work item synchronisation with external engineering boards." />
    <type>100000000</type>
    <defaultvalue></defaultvalue>
  </environmentvariabledefinition>
  <environmentvariabledefinition schemaname="wp_RunbookWebhookUrl">
    <displayname default="Automation Runbook Dispatch Endpoint" />
    <description default="Azure Automation or HTTPS webhook endpoint invoked by Automation Stream script steps." />
    <type>100000000</type>
    <defaultvalue></defaultvalue>
  </environmentvariabledefinition>
</environmentvariabledefinitions>
`;
fs.writeFileSync(path.join(root, 'solution/src/Other/EnvironmentVariables.xml'), envVarsXml);

// 5. ConnectionReferences.xml
const connRefsXml = `<?xml version="1.0" encoding="utf-8"?>
<connectionreferences>
  <connectionreference connectionreferencelogicalname="wp_sharedcommondataserviceforapps">
    <connectionreferencedisplayname>Waypost Dataverse Connection</connectionreferencedisplayname>
    <connectorid>/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps</connectorid>
    <iscustomizable>1</iscustomizable>
  </connectionreference>
  <connectionreference connectionreferencelogicalname="wp_sharedoffice365">
    <connectionreferencedisplayname>Waypost Outlook / Exchange Connection</connectionreferencedisplayname>
    <connectorid>/providers/Microsoft.PowerApps/apis/shared_office365</connectorid>
    <iscustomizable>1</iscustomizable>
  </connectionreference>
  <connectionreference connectionreferencelogicalname="wp_sharedteams">
    <connectionreferencedisplayname>Waypost Microsoft Teams Connection</connectionreferencedisplayname>
    <connectorid>/providers/Microsoft.PowerApps/apis/shared_teams</connectorid>
    <iscustomizable>1</iscustomizable>
  </connectionreference>
  <connectionreference connectionreferencelogicalname="wp_sharedapprovals">
    <connectionreferencedisplayname>Waypost Power Automate Approvals Connection</connectionreferencedisplayname>
    <connectorid>/providers/Microsoft.PowerApps/apis/shared_approvals</connectorid>
    <iscustomizable>1</iscustomizable>
  </connectionreference>
</connectionreferences>
`;
fs.writeFileSync(path.join(root, 'solution/src/Other/ConnectionReferences.xml'), connRefsXml);

// 6. Solution.xml
const rootComponents = [
  ...model.entities.map(
    (e) => `      <RootComponent type="1" schemaName="${xmlEscape(e.logicalName)}" behavior="0" />`
  ),
  ...model.optionSets.map(
    (os) => `      <RootComponent type="9" schemaName="${xmlEscape(os.name)}" behavior="0" />`
  ),
  `      <RootComponent type="80" schemaName="wp_WaypostITSM" behavior="0" />`,
  `      <RootComponent type="62" schemaName="wp_WaypostITSM" behavior="0" />`,
];

const solutionXml = `<?xml version="1.0" encoding="utf-8"?>
<ImportExportXml version="9.2.26011.180" SolutionPackageVersion="9.2" languagecode="1033" generatedBy="WaypostSolutionGenerator" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <SolutionManifest>
    <UniqueName>${xmlEscape(model.solution.uniqueName)}</UniqueName>
    <LocalizedNames>
      <LocalizedName description="${xmlEscape(model.solution.friendlyName)}" languagecode="1033" />
    </LocalizedNames>
    <Descriptions>
      <Description description="${xmlEscape(model.solution.description)}" languagecode="1033" />
    </Descriptions>
    <Version>${xmlEscape(model.solution.version)}</Version>
    <Managed>0</Managed>
    <Publisher>
      <UniqueName>${xmlEscape(model.publisher.uniqueName)}</UniqueName>
      <LocalizedNames>
        <LocalizedName description="${xmlEscape(model.publisher.friendlyName)}" languagecode="1033" />
      </LocalizedNames>
      <CustomizationPrefix>${xmlEscape(model.publisher.prefix)}</CustomizationPrefix>
      <CustomizationOptionValuePrefix>${model.publisher.optionValuePrefix}</CustomizationOptionValuePrefix>
      <Addresses />
    </Publisher>
    <RootComponents>
${rootComponents.join('\n')}
    </RootComponents>
    <MissingDependencies />
  </SolutionManifest>
</ImportExportXml>
`;
fs.writeFileSync(path.join(root, 'solution/src/Other/Solution.xml'), solutionXml);

// 7. Model-Driven App + SiteMap
const appModuleXml = `<?xml version="1.0" encoding="utf-8"?>
<AppModule>
  <UniqueName>wp_WaypostITSM</UniqueName>
  <IntroducedVersion>1.0.0.0</IntroducedVersion>
  <WebResourceId>00000000-0000-0000-0000-000000000000</WebResourceId>
  <OptimizedFor></OptimizedFor>
  <statecode>0</statecode>
  <statuscode>1</statuscode>
  <FormFactor>1</FormFactor>
  <ClientType>4</ClientType>
  <NavigationType>0</NavigationType>
  <AppModuleComponents>
${model.entities
  .map((e) => `    <AppModuleComponent type="1" schemaName="${xmlEscape(e.logicalName)}" />`)
  .join('\n')}
    <AppModuleComponent type="62" schemaName="wp_WaypostITSM" />
  </AppModuleComponents>
  <LocalizedNames>
    <LocalizedName description="Waypost ITSM" languagecode="1033" />
  </LocalizedNames>
  <Descriptions>
    <Description description="Open-source Dynamics 365 &amp; Dataverse IT Service Management workspace." languagecode="1033" />
  </Descriptions>
</AppModule>
`;

const siteMapXml = `<?xml version="1.0" encoding="utf-8"?>
<AppModuleSiteMap>
  <SiteMapUniqueName>wp_WaypostITSM</SiteMapUniqueName>
  <EnableCollapsibleGroups>true</EnableCollapsibleGroups>
  <ShowHome>true</ShowHome>
  <ShowPinned>true</ShowPinned>
  <ShowRecents>true</ShowRecents>
  <SiteMap>
    <Area Id="area_servicedesk" Title="Service Desk" ShowGroups="true">
      <Group Id="grp_work" Title="Daily Operations">
        <SubArea Id="sub_tickets" Entity="wp_ticket" Title="Tickets &amp; Incidents" />
        <SubArea Id="sub_workitems" Entity="wp_workitem" Title="Fulfilment Work Items" />
        <SubArea Id="sub_approvals" Entity="wp_approvalstep" Title="Master Approvals" />
        <SubArea Id="sub_events" Entity="wp_eventalert" Title="Event Alerts" />
      </Group>
      <Group Id="grp_prob_chg" Title="Problems &amp; Changes">
        <SubArea Id="sub_problems" Entity="wp_problem" Title="Problems &amp; Known Errors" />
        <SubArea Id="sub_changes" Entity="wp_changerequest" Title="Change Requests" />
        <SubArea Id="sub_workplans" Entity="wp_workplan" Title="Deployment Work Plans" />
        <SubArea Id="sub_impacts" Entity="wp_impactassessment" Title="Impact Assessments" />
      </Group>
      <Group Id="grp_knowledge" Title="Knowledge &amp; Portal">
        <SubArea Id="sub_kb" Entity="wp_knowledgearticle" Title="Knowledge Articles (KCS)" />
        <SubArea Id="sub_offerings" Entity="wp_requestoffering" Title="Request Catalogue" />
        <SubArea Id="sub_announcements" Entity="wp_announcement" Title="Announcements &amp; Notices" />
        <SubArea Id="sub_surveys" Entity="wp_surveyresponse" Title="CSAT Surveys" />
      </Group>
    </Area>
    <Area Id="area_cmdb" Title="Services &amp; CMDB" ShowGroups="true">
      <Group Id="grp_catalogue" Title="Services, Assets &amp; CMDB">
        <SubArea Id="sub_services" Entity="wp_service" Title="Service Catalogue" />
        <SubArea Id="sub_assets" Entity="wp_asset" Title="Hardware &amp; Software Assets" />
        <SubArea Id="sub_cis" Entity="wp_configurationitem" Title="Configuration Items (CMDB)" />
        <SubArea Id="sub_cirels" Entity="wp_cirelationship" Title="Service Mapping &amp; Dependencies" />
        <SubArea Id="sub_ciaudit" Entity="wp_ciauditlog" Title="CI Change Audit Log" />
        <SubArea Id="sub_discovery" Entity="wp_discoverysource" Title="Microsoft Discovery Sources" />
      </Group>
      <Group Id="grp_customers" Title="Customers &amp; Entitlements">
        <SubArea Id="sub_accounts" Entity="account" Title="Customer Accounts" />
        <SubArea Id="sub_contacts" Entity="contact" Title="Contacts" />
        <SubArea Id="sub_agreements" Entity="wp_agreement" Title="Agreements &amp; Entitlements" />
        <SubArea Id="sub_time" Entity="wp_timeentry" Title="Time Capture &amp; Billing" />
      </Group>
    </Area>
    <Area Id="area_admin" Title="Automation &amp; Setup" ShowGroups="true">
      <Group Id="grp_automation" Title="Workflows &amp; Gateways">
        <SubArea Id="sub_streams" Entity="wp_automationstream" Title="Automation Streams" />
        <SubArea Id="sub_runs" Entity="wp_automationrun" Title="Active Stream Runs" />
        <SubArea Id="sub_recurring" Entity="wp_recurringschedule" Title="Recurring Procedures" />
        <SubArea Id="sub_extsync" Entity="wp_externalsync" Title="External Issue Sync" />
      </Group>
      <Group Id="grp_governance" Title="SLAs, Policies &amp; Migration">
        <SubArea Id="sub_slas" Entity="wp_slapolicy" Title="SLA Policies" />
        <SubArea Id="sub_hours" Entity="wp_businesshours" Title="Business Hours &amp; Holidays" />
        <SubArea Id="sub_approvalpolicies" Entity="wp_approvalpolicy" Title="Approval Policies" />
        <SubArea Id="sub_migrations" Entity="wp_migrationjob" Title="ITSM Migration Jobs" />
      </Group>
    </Area>
  </SiteMap>
</AppModuleSiteMap>
`;

ensureDir(path.join(root, 'solution/src/AppModules/wp_WaypostITSM'));
fs.writeFileSync(path.join(root, 'solution/src/AppModules/wp_WaypostITSM/AppModule.xml'), appModuleXml);
fs.writeFileSync(path.join(root, 'solution/src/AppModules/wp_WaypostITSM/SiteMap.xml'), siteMapXml);

// 8. Business Process Flows (Incident, Change, Problem)
const bpfs = [
  {
    file: 'wp_incident_bpf.xml',
    name: 'wp_incident_lifecycle_bpf',
    displayName: 'Incident & Request Lifecycle',
    primaryEntity: 'wp_ticket',
    stages: [
      { name: 'Capture & Triage', steps: ['wp_callerid', 'wp_serviceid', 'wp_impact', 'wp_urgency', 'wp_priority'] },
      { name: 'Investigate & Swarm', steps: ['wp_primaryciid', 'wp_problemid', 'wp_teamschaturl'] },
      { name: 'Resolve & KCS Draft', steps: ['wp_resolutionnotes', 'wp_resolvedon'] },
      { name: 'Close & CSAT', steps: ['wp_ticketstatus'] },
    ],
  },
  {
    file: 'wp_change_bpf.xml',
    name: 'wp_change_lifecycle_bpf',
    displayName: 'Change Management Lifecycle',
    primaryEntity: 'wp_changerequest',
    stages: [
      { name: 'Draft & Categorise', steps: ['wp_changetype', 'wp_serviceid', 'wp_description'] },
      { name: 'Impact & Risk Assessment', steps: ['wp_riskscore', 'wp_backoutplan'] },
      { name: 'CAB Authorization', steps: ['wp_approvalpolicyid'] },
      { name: 'Schedule & Communicate', steps: ['wp_plannedstart', 'wp_plannedend', 'wp_publishchangenotice'] },
      { name: 'Implement & Work Plan', steps: ['wp_changestage'] },
      { name: 'Post-Implementation Review', steps: ['wp_outcomesuccess'] },
    ],
  },
  {
    file: 'wp_problem_bpf.xml',
    name: 'wp_problem_lifecycle_bpf',
    displayName: 'Problem & Known Error Lifecycle',
    primaryEntity: 'wp_problem',
    stages: [
      { name: 'Detect & Link Incidents', steps: ['wp_serviceid', 'wp_symptoms'] },
      { name: 'Root Cause & Workaround', steps: ['wp_rootcause', 'wp_workaround'] },
      { name: 'Publish Known Error', steps: ['wp_isknownerror', 'wp_publishonportal'] },
      { name: 'Permanent Fix Change', steps: ['wp_changerequestid'] },
    ],
  },
];

ensureDir(path.join(root, 'solution/src/BusinessProcessFlows'));
for (const bpf of bpfs) {
  const bpfXml = `<?xml version="1.0" encoding="utf-8"?>
<Workflow Name="${xmlEscape(bpf.name)}" Category="4" PrimaryEntity="${xmlEscape(bpf.primaryEntity)}">
  <LocalizedNames>
    <LocalizedName description="${xmlEscape(bpf.displayName)}" languagecode="1033" />
  </LocalizedNames>
  <Stages>
${bpf.stages
  .map(
    (st, i) => `    <Stage order="${i + 1}" name="${xmlEscape(st.name)}">
${st.steps.map((s) => `      <Step datafieldname="${xmlEscape(s)}" required="true" />`).join('\n')}
    </Stage>`
  )
  .join('\n')}
  </Stages>
</Workflow>
`;
  fs.writeFileSync(path.join(root, 'solution/src/BusinessProcessFlows', bpf.file), bpfXml);
}

// 9. Six Least-Privilege Dataverse Security Roles (with Business Unit scoping for MSP / Multi-Tenant)
const roles = [
  {
    file: 'WaypostSystemAdmin.xml',
    name: 'Waypost System Administrator',
    description: 'Full configuration, SLA, automation stream, gateway, and cross-Business Unit governance access.',
    defaultDepth: 'Global',
    perms: ['Create', 'Read', 'Write', 'Delete', 'Append', 'AppendTo', 'Assign', 'Share'],
  },
  {
    file: 'WaypostServiceDeskManager.xml',
    name: 'Waypost Service Desk Manager',
    description: 'Manages queues, SLA escalations, time billing approvals, agreements, and Power BI reporting within assigned Business Unit hierarchy.',
    defaultDepth: 'Deep',
    perms: ['Create', 'Read', 'Write', 'Append', 'AppendTo', 'Assign', 'Share'],
  },
  {
    file: 'WaypostServiceDeskAgent.xml',
    name: 'Waypost Service Desk Agent',
    description: 'Handles tickets, work items, problems, time capture, CMDB reads, and KCS drafting compartmentalised to own Business Unit.',
    defaultDepth: 'Local',
    perms: ['Create', 'Read', 'Write', 'Append', 'AppendTo', 'Assign'],
  },
  {
    file: 'WaypostChangeManager.xml',
    name: 'Waypost Change Manager / CAB',
    description: 'Governs Change Requests, impact assessments, work plans, CAB approvals, and change notices.',
    defaultDepth: 'Deep',
    perms: ['Create', 'Read', 'Write', 'Append', 'AppendTo', 'Assign'],
  },
  {
    file: 'WaypostKnowledgeManager.xml',
    name: 'Waypost Knowledge Manager',
    description: 'Reviews AI-drafted KCS articles, manages audience targeting, expiry reviews, and portal publication.',
    defaultDepth: 'Deep',
    perms: ['Create', 'Read', 'Write', 'Append', 'AppendTo'],
  },
  {
    file: 'WaypostBusinessUser.xml',
    name: 'Waypost Business User',
    description: 'Basic self-service role scoped strictly to records owned by the user or their Business Unit.',
    defaultDepth: 'Basic',
    perms: ['Create', 'Read', 'AppendTo'],
  },
];

ensureDir(path.join(root, 'solution/src/Roles'));
for (const role of roles) {
  const roleXml = `<?xml version="1.0" encoding="utf-8"?>
<Role name="${xmlEscape(role.name)}">
  <Description>${xmlEscape(role.description)}</Description>
  <IsCustomizable>1</IsCustomizable>
  <RolePrivileges>
${model.entities
  .flatMap((e) =>
    role.perms.map(
      (p) => `    <RolePrivilege name="prv${p}${e.logicalName}" level="${role.defaultDepth}" />`
    )
  )
  .join('\n')}
  </RolePrivileges>
</Role>
`;
  fs.writeFileSync(path.join(root, 'solution/src/Roles', role.file), roleXml);
}

console.log(
  `Generated Dataverse solution XML: ${model.entities.length} entities, ${model.optionSets.length} option sets, ${relationships.length} relationships, ${bpfs.length} BPFs, ${roles.length} security roles.`
);
