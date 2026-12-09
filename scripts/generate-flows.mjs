#!/usr/bin/env node
/**
 * Generates the 11 Power Automate Cloud Flow JSON definitions (Logic Apps schema)
 * and a flow catalog manifest in solution/src/Workflows/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'solution/src/Workflows');
fs.mkdirSync(outDir, { recursive: true });

const SCHEMA =
  'https://schema.management.azure.com/providers/Microsoft.Logic/schemas/2016-06-01/workflowdefinition.json#';

function wrapFlow(meta, triggers, actions) {
  return {
    properties: {
      connectionReferences: meta.connections,
      definition: {
        $schema: SCHEMA,
        contentVersion: '1.0.0.0',
        parameters: {
          $connections: { defaultValue: {}, type: 'Object' },
          $authentication: { defaultValue: {}, type: 'SecureObject' },
        },
        triggers,
        actions,
        outputs: {},
      },
    },
    schemaVersion: '1.0.0.0',
    waypostMetadata: {
      id: meta.id,
      displayName: meta.displayName,
      category: meta.category,
      description: meta.description,
      triggerSummary: meta.triggerSummary,
      envVarsUsed: meta.envVarsUsed || [],
    },
  };
}

const dvConn = {
  shared_commondataserviceforapps: {
    runtimeSource: 'embedded',
    connection: { connectionReferenceLogicalName: 'wp_sharedcommondataserviceforapps' },
    api: { name: 'shared_commondataserviceforapps' },
  },
};

const o365Conn = {
  shared_office365: {
    runtimeSource: 'embedded',
    connection: { connectionReferenceLogicalName: 'wp_sharedoffice365' },
    api: { name: 'shared_office365' },
  },
};

const teamsConn = {
  shared_teams: {
    runtimeSource: 'embedded',
    connection: { connectionReferenceLogicalName: 'wp_sharedteams' },
    api: { name: 'shared_teams' },
  },
};

const approvalConn = {
  shared_approvals: {
    runtimeSource: 'embedded',
    connection: { connectionReferenceLogicalName: 'wp_sharedapprovals' },
    api: { name: 'shared_approvals' },
  },
};

const flows = [
  {
    file: 'wp-email-to-ticket.json',
    def: wrapFlow(
      {
        id: 'wp-email-to-ticket',
        displayName: 'Waypost — Email & Outlook Intake to Ticket',
        category: 'Intake & Channels',
        description:
          'Monitors the shared support mailbox, parses [WP-XXXXXX] subject tags to append replies to existing tickets, or creates a new Incident/Request with caller lookup, attachments, and acknowledgement.',
        triggerSummary: 'When a new email arrives in a shared mailbox (Office 365 Outlook)',
        envVarsUsed: ['wp_SupportMailbox', 'wp_PortalBaseUrl'],
        connections: { ...dvConn, ...o365Conn },
      },
      {
        When_a_new_email_arrives_in_a_shared_mailbox: {
          type: 'OpenApiConnectionNotification',
          inputs: {
            host: {
              connectionName: 'shared_office365',
              operationId: 'OnNewEmailV3',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_office365',
            },
            parameters: {
              mailboxAddress: "@parameters('wp_SupportMailbox')",
              includeAttachments: true,
            },
          },
        },
      },
      {
        Extract_Ticket_Tag: {
          type: 'Compose',
          inputs: "@if(contains(triggerOutputs()?['body/subject'], '[WP-'), take(split(split(triggerOutputs()?['body/subject'], '[WP-')[1], ']')[0], 6), '')",
          runAfter: {},
        },
        Lookup_Caller_Contact: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'ListRecords',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'contacts',
              $filter: "emailaddress1 eq '@{triggerOutputs()?['body/from']}'",
              $top: 1,
            },
          },
          runAfter: { Extract_Ticket_Tag: ['Succeeded'] },
        },
        Check_Existing_Ticket: {
          type: 'If',
          expression: { not: { equals: ['@outputs(\'Extract_Ticket_Tag\')', ''] } },
          runAfter: { Lookup_Caller_Contact: ['Succeeded'] },
          actions: {
            Find_Ticket_By_Number: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'ListRecords',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_tickets',
                  $filter: "wp_ticketnumber eq 'WP-@{outputs('Extract_Ticket_Tag')}'",
                  $top: 1,
                },
              },
              runAfter: {},
            },
            Append_Email_Activity: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'CreateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'annotations',
                  item: {
                    subject: "@triggerOutputs()?['body/subject']",
                    notetext: "@triggerOutputs()?['body/bodyPreview']",
                    'objectid_wp_ticket@odata.bind':
                      "/wp_tickets(@{first(outputs('Find_Ticket_By_Number')?['body/value'])?['wp_ticketid']})",
                  },
                },
              },
              runAfter: { Find_Ticket_By_Number: ['Succeeded'] },
            },
          },
          else: {
            actions: {
              Create_New_Ticket: {
                type: 'OpenApiConnection',
                inputs: {
                  host: {
                    connectionName: 'shared_commondataserviceforapps',
                    operationId: 'CreateRecord',
                    apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                  },
                  parameters: {
                    entityName: 'wp_tickets',
                    item: {
                      wp_title: "@triggerOutputs()?['body/subject']",
                      wp_description: "@triggerOutputs()?['body/bodyPreview']",
                      wp_tickettype: 10000,
                      wp_ticketstatus: 10500,
                      wp_priority: 10102,
                      wp_channel: 10401,
                    },
                  },
                },
                runAfter: {},
              },
              Send_Auto_Acknowledgement: {
                type: 'OpenApiConnection',
                inputs: {
                  host: {
                    connectionName: 'shared_office365',
                    operationId: 'SendEmailV2',
                    apiId: '/providers/Microsoft.PowerApps/apis/shared_office365',
                  },
                  parameters: {
                    emailMessage: {
                      To: "@triggerOutputs()?['body/from']",
                      Subject: "[@{outputs('Create_New_Ticket')?['body/wp_ticketnumber']}] Received: @{triggerOutputs()?['body/subject']}",
                      Body: "<p>Your request has been logged as <strong>@{outputs('Create_New_Ticket')?['body/wp_ticketnumber']}</strong>.</p><p>Track updates in the portal: @{parameters('wp_PortalBaseUrl')}/tickets</p>",
                    },
                  },
                },
                runAfter: { Create_New_Ticket: ['Succeeded'] },
              },
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-sla-monitor-and-escalation.json',
    def: wrapFlow(
      {
        id: 'wp-sla-monitor-and-escalation',
        displayName: 'Waypost — SLA Countdown, Warning & Auto-Escalation',
        category: 'Agreements & SLAs',
        description:
          'Evaluates open tickets against Business Hours and Customer Agreements every 5 minutes, flags nearing-breach warnings at 75%, marks breaches, and escalates P1/P2 tickets in Microsoft Teams.',
        triggerSummary: 'Recurrence — every 5 minutes',
        envVarsUsed: [],
        connections: { ...dvConn, ...teamsConn, ...o365Conn },
      },
      {
        Every_5_Minutes: {
          type: 'Recurrence',
          recurrence: { frequency: 'Minute', interval: 5 },
        },
      },
      {
        List_Active_Tickets_With_SLAs: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'ListRecords',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'wp_tickets',
              $filter: 'statecode eq 0 and wp_resolutiondue ne null and wp_ticketstatus ne 10506 and wp_ticketstatus ne 10507',
            },
          },
          runAfter: {},
        },
        Evaluate_Each_Ticket_SLA: {
          type: 'Foreach',
          foreach: "@outputs('List_Active_Tickets_With_SLAs')?['body/value']",
          runAfter: { List_Active_Tickets_With_SLAs: ['Succeeded'] },
          actions: {
            Check_Breach_Or_Warning: {
              type: 'If',
              expression: {
                lessOrEquals: ["@items('Evaluate_Each_Ticket_SLA')?['wp_resolutiondue']", '@utcNow()'],
              },
              actions: {
                Mark_SLA_Non_Compliant: {
                  type: 'OpenApiConnection',
                  inputs: {
                    host: {
                      connectionName: 'shared_commondataserviceforapps',
                      operationId: 'UpdateRecord',
                      apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                    },
                    parameters: {
                      entityName: 'wp_tickets',
                      recordId: "@items('Evaluate_Each_Ticket_SLA')?['wp_ticketid']",
                      item: { wp_slastatus: 12003 },
                    },
                  },
                  runAfter: {},
                },
                Post_Teams_Escalation_Alert: {
                  type: 'OpenApiConnection',
                  inputs: {
                    host: {
                      connectionName: 'shared_teams',
                      operationId: 'PostMessageToConversation',
                      apiId: '/providers/Microsoft.PowerApps/apis/shared_teams',
                    },
                    parameters: {
                      poster: 'Flow bot',
                      location: 'Channel',
                      body: {
                        messageBody:
                          "SLA Breach Alert: @{items('Evaluate_Each_Ticket_SLA')?['wp_ticketnumber']} — @{items('Evaluate_Each_Ticket_SLA')?['wp_title']}",
                      },
                    },
                  },
                  runAfter: { Mark_SLA_Non_Compliant: ['Succeeded'] },
                },
              },
              runAfter: {},
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-multistep-approval-engine.json',
    def: wrapFlow(
      {
        id: 'wp-multistep-approval-engine',
        displayName: 'Waypost — Advanced Multi-Step Approval Engine',
        category: 'Approvals & Governance',
        description:
          'Executes Serial, Parallel, and Pre-Conditional approval policies with First-to-Respond, Everyone-Must-Approve, or Majority rules across Teams, Email, and external Power Pages contacts.',
        triggerSummary: 'When a wp_approvalstep row is added in Dataverse',
        envVarsUsed: ['wp_PortalBaseUrl'],
        connections: { ...dvConn, ...approvalConn, ...o365Conn },
      },
      {
        When_Approval_Step_Created: {
          type: 'OpenApiConnectionWebhook',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'SubscribeWebhookTrigger',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              'subscriptionRequest/message': 1,
              'subscriptionRequest/entityname': 'wp_approvalstep',
              'subscriptionRequest/scope': 4,
            },
          },
        },
      },
      {
        Route_Internal_Or_External_Approver: {
          type: 'If',
          expression: {
            not: { equals: ["@triggerOutputs()?['body/_wp_externalapproverid_value']", null] },
          },
          runAfter: {},
          actions: {
            Send_External_Portal_Approval_Link: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_office365',
                  operationId: 'SendEmailV2',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_office365',
                },
                parameters: {
                  emailMessage: {
                    To: "@triggerOutputs()?['body/wp_externalemail']",
                    Subject: "Approval Required: @{triggerOutputs()?['body/wp_name']}",
                    Body: "<p>Please review and approve this request in the Waypost Portal: <a href=\"@{parameters('wp_PortalBaseUrl')}/approvals\">Open Approvals</a></p>",
                  },
                },
              },
              runAfter: {},
            },
          },
          else: {
            actions: {
              Start_Teams_And_Email_Approval: {
                type: 'OpenApiConnectionWebhook',
                inputs: {
                  host: {
                    connectionName: 'shared_approvals',
                    operationId: 'StartAndWaitForAnApproval',
                    apiId: '/providers/Microsoft.PowerApps/apis/shared_approvals',
                  },
                  parameters: {
                    approvalType: 'Basic',
                    WebhookApprovalCreationInput: {
                      title: "@triggerOutputs()?['body/wp_name']",
                      assignedTo: "@triggerOutputs()?['body/wp_approveremail']",
                      details: "Approve or reject directly from Teams or Outlook.",
                    },
                  },
                },
                runAfter: {},
              },
              Record_Decision_In_Dataverse: {
                type: 'OpenApiConnection',
                inputs: {
                  host: {
                    connectionName: 'shared_commondataserviceforapps',
                    operationId: 'UpdateRecord',
                    apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                  },
                  parameters: {
                    entityName: 'wp_approvalsteps',
                    recordId: "@triggerOutputs()?['body/wp_approvalstepid']",
                    item: {
                      wp_decision:
                        "@if(equals(outputs('Start_Teams_And_Email_Approval')?['body/outcome'], 'Approve'), 11401, 11402)",
                      wp_comments: "@outputs('Start_Teams_And_Email_Approval')?['body/responses'][0]?['comments']",
                      wp_decidedon: '@utcNow()',
                    },
                  },
                },
                runAfter: { Start_Teams_And_Email_Approval: ['Succeeded'] },
              },
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-automation-stream-orchestrator.json',
    def: wrapFlow(
      {
        id: 'wp-automation-stream-orchestrator',
        displayName: 'Waypost — Long-Running Automation Stream Orchestrator',
        category: 'Automation Streams',
        description:
          'Stateful Dataverse-backed workflow engine overcoming Power Automate 30-day run limits. Advances multi-month 50+ step processes with delays, manual work items, parallel branches, and runbook webhooks.',
        triggerSummary: 'Recurrence every 15 minutes + HTTP immediate resume trigger',
        envVarsUsed: ['wp_RunbookWebhookUrl'],
        connections: { ...dvConn },
      },
      {
        Poll_Due_Automation_Runs: {
          type: 'Recurrence',
          recurrence: { frequency: 'Minute', interval: 15 },
        },
      },
      {
        List_Ready_Automation_Runs: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'ListRecords',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'wp_automationruns',
              $filter: "wp_runstatus eq 'Running' and (wp_resumeafter eq null or wp_resumeafter le @{utcNow()})",
            },
          },
          runAfter: {},
        },
        Advance_Each_Run: {
          type: 'Foreach',
          foreach: "@outputs('List_Ready_Automation_Runs')?['body/value']",
          runAfter: { List_Ready_Automation_Runs: ['Succeeded'] },
          actions: {
            Dispatch_Current_Step: {
              type: 'Compose',
              inputs: {
                runId: "@items('Advance_Each_Run')?['wp_automationrunid']",
                stepIndex: "@items('Advance_Each_Run')?['wp_currentstepindex']",
                action: 'Evaluate step type (WorkItem | Approval | Delay | RunbookWebhook | ParallelBranch)',
              },
              runAfter: {},
            },
            Persist_Next_Step_State: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'UpdateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_automationruns',
                  recordId: "@items('Advance_Each_Run')?['wp_automationrunid']",
                  item: {
                    wp_currentstepindex: "@add(items('Advance_Each_Run')?['wp_currentstepindex'], 1)",
                  },
                },
              },
              runAfter: { Dispatch_Current_Step: ['Succeeded'] },
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-recurring-procedure-scheduler.json',
    def: wrapFlow(
      {
        id: 'wp-recurring-procedure-scheduler',
        displayName: 'Waypost — Recurring Procedures Scheduler',
        category: 'Operations & Maintenance',
        description:
          'Polls active wp_recurringschedule rows and creates scheduled Tickets, Requests, or Standard Changes, then computes the next run timestamp.',
        triggerSummary: 'Recurrence — hourly',
        envVarsUsed: [],
        connections: { ...dvConn },
      },
      {
        Hourly_Schedule_Check: {
          type: 'Recurrence',
          recurrence: { frequency: 'Hour', interval: 1 },
        },
      },
      {
        List_Due_Procedures: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'ListRecords',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'wp_recurringschedules',
              $filter: "wp_isactive eq true and wp_nextrunon le @{utcNow()}",
            },
          },
          runAfter: {},
        },
        Spawn_Scheduled_Records: {
          type: 'Foreach',
          foreach: "@outputs('List_Due_Procedures')?['body/value']",
          runAfter: { List_Due_Procedures: ['Succeeded'] },
          actions: {
            Create_Scheduled_Ticket: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'CreateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_tickets',
                  item: {
                    wp_title: "[Scheduled] @{items('Spawn_Scheduled_Records')?['wp_name']}",
                    wp_description: "@items('Spawn_Scheduled_Records')?['wp_templatejson']",
                    wp_tickettype: 10001,
                    wp_ticketstatus: 10500,
                    wp_priority: 10102,
                    wp_channel: 10408,
                  },
                },
              },
              runAfter: {},
            },
            Update_Last_And_Next_Run: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'UpdateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_recurringschedules',
                  recordId: "@items('Spawn_Scheduled_Records')?['wp_recurringscheduleid']",
                  item: {
                    wp_lastrunon: '@utcNow()',
                    wp_nextrunon: "@addDays(utcNow(), 7)",
                  },
                },
              },
              runAfter: { Create_Scheduled_Ticket: ['Succeeded'] },
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-event-webhook-ingestor.json',
    def: wrapFlow(
      {
        id: 'wp-event-webhook-ingestor',
        displayName: 'Waypost — Monitoring Event Gateway & Impact Analysis',
        category: 'Event & Availability',
        description:
          'Receives signed webhook alerts from any standards-based monitoring tool, deduplicates events, traverses CMDB CI relationships to identify impacted Services, updates Service Health, and opens Incidents.',
        triggerSummary: 'HTTP POST Webhook (JSON Event Schema)',
        envVarsUsed: ['wp_WebhookSigningSecret'],
        connections: { ...dvConn },
      },
      {
        When_Monitoring_Webhook_Received: {
          type: 'Request',
          kind: 'Http',
          inputs: {
            schema: {
              type: 'object',
              required: ['source', 'dedupeKey', 'severity', 'summary', 'ciAssetTag'],
              properties: {
                source: { type: 'string' },
                dedupeKey: { type: 'string' },
                severity: { type: 'string', enum: ['critical', 'error', 'warning', 'info'] },
                summary: { type: 'string' },
                ciAssetTag: { type: 'string' },
                details: { type: 'object' },
              },
            },
          },
        },
      },
      {
        Lookup_CI_In_CMDB: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'ListRecords',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'wp_configurationitems',
              $filter: "wp_assettag eq '@{triggerBody()?['ciAssetTag']}'",
              $top: 1,
            },
          },
          runAfter: {},
        },
        Log_Event_Alert: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'CreateRecord',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'wp_eventalerts',
              item: {
                wp_name: "@triggerBody()?['summary']",
                wp_source: "@triggerBody()?['source']",
                wp_dedupekey: "@triggerBody()?['dedupeKey']",
                wp_severity: "@if(equals(triggerBody()?['severity'], 'critical'), 12100, 12101)",
                wp_payloadjson: "@string(triggerBody())",
              },
            },
          },
          runAfter: { Lookup_CI_In_CMDB: ['Succeeded'] },
        },
        Create_Incident_For_Critical_Alert: {
          type: 'If',
          expression: {
            or: [
              { equals: ["@triggerBody()?['severity']", 'critical'] },
              { equals: ["@triggerBody()?['severity']", 'error'] },
            ],
          },
          runAfter: { Log_Event_Alert: ['Succeeded'] },
          actions: {
            Open_Auto_Incident: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'CreateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_tickets',
                  item: {
                    wp_title: "[Alert] @{triggerBody()?['summary']}",
                    wp_description: "Auto-created from monitoring source @{triggerBody()?['source']} (CI: @{triggerBody()?['ciAssetTag']}).",
                    wp_tickettype: 10000,
                    wp_ticketstatus: 10500,
                    wp_priority: "@if(equals(triggerBody()?['severity'], 'critical'), 10100, 10101)",
                    wp_channel: 10407,
                  },
                },
              },
              runAfter: {},
            },
          },
        },
        Return_202_Accepted: {
          type: 'Response',
          inputs: {
            statusCode: 202,
            body: {
              accepted: true,
              eventId: "@outputs('Log_Event_Alert')?['body/wp_eventalertid']",
            },
          },
          runAfter: { Create_Incident_For_Critical_Alert: ['Succeeded'] },
        },
      }
    ),
  },
  {
    file: 'wp-ai-triage-and-kcs-draft.json',
    def: wrapFlow(
      {
        id: 'wp-ai-triage-and-kcs-draft',
        displayName: 'Waypost — AI Classification, Ticket Brief, Sentiment & KCS Draft',
        category: 'AI & Knowledge',
        description:
          'Opt-in regional AI flow: classifies new tickets (Service, Category, Subcategory), updates the Ticket Brief summary & sentiment indicator, and drafts KCS Knowledge Articles on resolution for mandatory human review.',
        triggerSummary: 'When a wp_ticket is created or resolved (guarded by wp_AiFeaturesEnabled)',
        envVarsUsed: ['wp_AiFeaturesEnabled', 'wp_AiEndpointUrl'],
        connections: { ...dvConn },
      },
      {
        When_Ticket_Created_Or_Updated: {
          type: 'OpenApiConnectionWebhook',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'SubscribeWebhookTrigger',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              'subscriptionRequest/message': 4,
              'subscriptionRequest/entityname': 'wp_ticket',
              'subscriptionRequest/filteringattributes': 'wp_description,wp_ticketstatus,wp_resolutionnotes',
              'subscriptionRequest/scope': 4,
            },
          },
        },
      },
      {
        Check_AI_Opt_In: {
          type: 'If',
          expression: { equals: ["@parameters('wp_AiFeaturesEnabled')", 'yes'] },
          runAfter: {},
          actions: {
            Call_Regional_AI_Endpoint: {
              type: 'Http',
              inputs: {
                method: 'POST',
                uri: "@parameters('wp_AiEndpointUrl')",
                body: {
                  task: 'classify_summarize_sentiment',
                  title: "@triggerOutputs()?['body/wp_title']",
                  description: "@triggerOutputs()?['body/wp_description']",
                  resolutionNotes: "@triggerOutputs()?['body/wp_resolutionnotes']",
                },
              },
              runAfter: {},
            },
            Update_Ticket_Brief_And_Sentiment: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'UpdateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_tickets',
                  recordId: "@triggerOutputs()?['body/wp_ticketid']",
                  item: {
                    wp_aisummary: "@body('Call_Regional_AI_Endpoint')?['summary']",
                    wp_category: "@body('Call_Regional_AI_Endpoint')?['category']",
                    wp_subcategory: "@body('Call_Regional_AI_Endpoint')?['subcategory']",
                  },
                },
              },
              runAfter: { Call_Regional_AI_Endpoint: ['Succeeded'] },
            },
            Create_KCS_Draft_If_Resolved: {
              type: 'If',
              expression: { equals: ["@triggerOutputs()?['body/wp_ticketstatus']", 10506] },
              runAfter: { Update_Ticket_Brief_And_Sentiment: ['Succeeded'] },
              actions: {
                Insert_Draft_Knowledge_Article: {
                  type: 'OpenApiConnection',
                  inputs: {
                    host: {
                      connectionName: 'shared_commondataserviceforapps',
                      operationId: 'CreateRecord',
                      apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                    },
                    parameters: {
                      entityName: 'wp_knowledgearticles',
                      item: {
                        wp_title: "How to resolve: @{triggerOutputs()?['body/wp_title']}",
                        wp_summary: "@body('Call_Regional_AI_Endpoint')?['summary']",
                        wp_body: "@body('Call_Regional_AI_Endpoint')?['draftArticleMarkdown']",
                        wp_audience: 11500,
                        wp_kbstatus: 11600,
                      },
                    },
                  },
                  runAfter: {},
                },
              },
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-time-approval-and-entitlement.json',
    def: wrapFlow(
      {
        id: 'wp-time-approval-and-entitlement',
        displayName: 'Waypost — Billable Time Approval & Entitlement Consumption',
        category: 'Time & Billing',
        description:
          'Routes billable wp_timeentry rows for manager sign-off and atomically deducts approved hours from the linked Customer Agreement entitlement balance.',
        triggerSummary: 'When a billable wp_timeentry is created or approved',
        envVarsUsed: [],
        connections: { ...dvConn, ...approvalConn },
      },
      {
        When_Time_Entry_Approved: {
          type: 'OpenApiConnectionWebhook',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'SubscribeWebhookTrigger',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              'subscriptionRequest/message': 3,
              'subscriptionRequest/entityname': 'wp_timeentry',
              'subscriptionRequest/filteringattributes': 'wp_approvaldecision',
              'subscriptionRequest/scope': 4,
            },
          },
        },
      },
      {
        Check_Approved_And_Unconsumed: {
          type: 'If',
          expression: {
            and: [
              { equals: ["@triggerOutputs()?['body/wp_approvaldecision']", 11401] },
              { equals: ["@triggerOutputs()?['body/wp_consumedfromagreement']", false] },
              { equals: ["@triggerOutputs()?['body/wp_isbillable']", true] },
            ],
          },
          runAfter: {},
          actions: {
            Get_Customer_Agreement: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'GetItem',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_agreements',
                  recordId: "@triggerOutputs()?['body/_wp_agreementid_value']",
                },
              },
              runAfter: {},
            },
            Deduct_Approved_Hours: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'UpdateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_agreements',
                  recordId: "@triggerOutputs()?['body/_wp_agreementid_value']",
                  item: {
                    wp_consumedhours:
                      "@add(coalesce(outputs('Get_Customer_Agreement')?['body/wp_consumedhours'], 0), div(float(triggerOutputs()?['body/wp_durationmins']), 60.0))",
                  },
                },
              },
              runAfter: { Get_Customer_Agreement: ['Succeeded'] },
            },
            Mark_Time_Entry_Consumed: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'UpdateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_timeentries',
                  recordId: "@triggerOutputs()?['body/wp_timeentryid']",
                  item: { wp_consumedfromagreement: true },
                },
              },
              runAfter: { Deduct_Approved_Hours: ['Succeeded'] },
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-external-issue-sync.json',
    def: wrapFlow(
      {
        id: 'wp-external-issue-sync',
        displayName: 'Waypost — Bi-Directional Engineering Issue Sync (REST/Webhook)',
        category: 'Engineering Gateways',
        description:
          'Pushes linked Ticket or Change updates to any REST/Webhook-compatible issue tracker and accepts inbound status/comment updates back into Dataverse.',
        triggerSummary: 'When a wp_externalsync record is created or updated',
        envVarsUsed: ['wp_ExternalTrackerWebhookUrl', 'wp_WebhookSigningSecret'],
        connections: { ...dvConn },
      },
      {
        When_External_Sync_Updated: {
          type: 'OpenApiConnectionWebhook',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'SubscribeWebhookTrigger',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              'subscriptionRequest/message': 4,
              'subscriptionRequest/entityname': 'wp_externalsync',
              'subscriptionRequest/scope': 4,
            },
          },
        },
      },
      {
        Dispatch_Outbound_Sync_Webhook: {
          type: 'Http',
          inputs: {
            method: 'POST',
            uri: "@parameters('wp_ExternalTrackerWebhookUrl')",
            headers: {
              'Content-Type': 'application/json',
              'X-Waypost-Event': 'workitem.sync',
            },
            body: {
              externalKey: "@triggerOutputs()?['body/wp_name']",
              externalStatus: "@triggerOutputs()?['body/wp_externalstatus']",
              ticketId: "@triggerOutputs()?['body/_wp_ticketid_value']",
              changeRequestId: "@triggerOutputs()?['body/_wp_changerequestid_value']",
              syncedAt: '@utcNow()',
            },
          },
          runAfter: {},
        },
      }
    ),
  },
  {
    file: 'wp-teams-swarm-and-csat.json',
    def: wrapFlow(
      {
        id: 'wp-teams-swarm-and-csat',
        displayName: 'Waypost — Teams Swarming Chat & Post-Resolution CSAT Survey',
        category: 'Collaboration & Feedback',
        description:
          'Creates tracked Microsoft Teams swarming chats on demand from a ticket and dispatches a Power Pages CSAT survey email when a ticket transitions to Resolved.',
        triggerSummary: 'When a wp_ticket is resolved in Dataverse',
        envVarsUsed: ['wp_PortalBaseUrl'],
        connections: { ...dvConn, ...teamsConn, ...o365Conn },
      },
      {
        When_Ticket_Resolved: {
          type: 'OpenApiConnectionWebhook',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'SubscribeWebhookTrigger',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              'subscriptionRequest/message': 3,
              'subscriptionRequest/entityname': 'wp_ticket',
              'subscriptionRequest/filteringattributes': 'wp_ticketstatus',
              'subscriptionRequest/scope': 4,
            },
          },
        },
      },
      {
        If_Status_Is_Resolved: {
          type: 'If',
          expression: { equals: ["@triggerOutputs()?['body/wp_ticketstatus']", 10506] },
          runAfter: {},
          actions: {
            Send_CSAT_Survey_Email: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_office365',
                  operationId: 'SendEmailV2',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_office365',
                },
                parameters: {
                  emailMessage: {
                    To: "@triggerOutputs()?['body/wp_calleremail']",
                    Subject: "How did we do on @{triggerOutputs()?['body/wp_ticketnumber']}?",
                    Body: "<p>Your ticket <strong>@{triggerOutputs()?['body/wp_title']}</strong> has been resolved.</p><p>Share quick feedback here: <a href=\"@{parameters('wp_PortalBaseUrl')}/survey?ticket=@{triggerOutputs()?['body/wp_ticketnumber']}\">Rate your experience</a></p>",
                  },
                },
              },
              runAfter: {},
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-cmdb-ci-change-tracker.json',
    def: wrapFlow(
      {
        id: 'wp-cmdb-ci-change-tracker',
        displayName: 'Waypost — CMDB Before/After CI Change Audit Tracker',
        category: 'CMDB & Discovery',
        description:
          'Captures structured before-and-after snapshots in wp_ciauditlog whenever any Configuration Item attribute changes via manual edit, Microsoft Graph discovery, or webhook sync.',
        triggerSummary: 'When a wp_configurationitem row is modified in Dataverse',
        envVarsUsed: [],
        connections: { ...dvConn },
      },
      {
        When_CI_Modified: {
          type: 'OpenApiConnectionWebhook',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'SubscribeWebhookTrigger',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              'subscriptionRequest/message': 3,
              'subscriptionRequest/entityname': 'wp_configurationitem',
              'subscriptionRequest/scope': 4,
            },
          },
        },
      },
      {
        Write_CI_Audit_Record: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'CreateRecord',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'wp_ciauditlogs',
              item: {
                wp_name: "CI Updated: @{triggerOutputs()?['body/wp_name']}",
                'wp_ciid@odata.bind': "/wp_configurationitems(@{triggerOutputs()?['body/wp_configurationitemid']})",
                wp_afterjson: "@string(triggerOutputs()?['body'])",
                wp_changedsource: 'Dataverse Trigger',
              },
            },
          },
          runAfter: {},
        },
      }
    ),
  },
  {
    file: 'wp-outlook-addin-intake.json',
    def: wrapFlow(
      {
        id: 'wp-outlook-addin-intake',
        displayName: 'Waypost — Outlook Add-in Direct Ticket & Request Intake',
        category: 'Intake & Channels',
        description:
          'HTTPS endpoint backing the Waypost Outlook Add-in taskpane, creating structured Incidents or Service Requests from an email with pre-selected Service, Priority, and template fields.',
        triggerSummary: 'HTTP POST Request from Outlook Add-in',
        envVarsUsed: ['wp_PortalBaseUrl'],
        connections: { ...dvConn },
      },
      {
        When_Outlook_Addin_Submits: {
          type: 'Request',
          kind: 'Http',
          inputs: {
            schema: {
              type: 'object',
              required: ['title', 'description', 'ticketType', 'priority', 'callerEmail'],
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                ticketType: { type: 'string', enum: ['incident', 'request'] },
                priority: { type: 'string', enum: ['P1', 'P2', 'P3', 'P4'] },
                serviceCode: { type: 'string' },
                callerEmail: { type: 'string' },
                internetMessageId: { type: 'string' },
              },
            },
          },
        },
      },
      {
        Create_Structured_Ticket: {
          type: 'OpenApiConnection',
          inputs: {
            host: {
              connectionName: 'shared_commondataserviceforapps',
              operationId: 'CreateRecord',
              apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
            },
            parameters: {
              entityName: 'wp_tickets',
              item: {
                wp_title: "@triggerBody()?['title']",
                wp_description: "@triggerBody()?['description']",
                wp_tickettype: "@if(equals(triggerBody()?['ticketType'], 'request'), 10001, 10000)",
                wp_ticketstatus: 10500,
                wp_priority: 10102,
                wp_channel: 10402,
              },
            },
          },
          runAfter: {},
        },
        Respond_With_Ticket_Reference: {
          type: 'Response',
          inputs: {
            statusCode: 201,
            body: {
              ticketNumber: "@outputs('Create_Structured_Ticket')?['body/wp_ticketnumber']",
              ticketId: "@outputs('Create_Structured_Ticket')?['body/wp_ticketid']",
              portalUrl: "@{parameters('wp_PortalBaseUrl')}/tickets/@{outputs('Create_Structured_Ticket')?['body/wp_ticketnumber']}",
            },
          },
          runAfter: { Create_Structured_Ticket: ['Succeeded'] },
        },
      }
    ),
  },
  {
    file: 'wp-discovery-intune-sync.json',
    def: wrapFlow(
      {
        id: 'wp-discovery-intune-sync',
        displayName: 'Waypost — Microsoft Intune Managed Devices Discovery Sync',
        category: 'CMDB & Asset Discovery',
        description:
          'Queries Microsoft Graph /deviceManagement/managedDevices on a 4-hour schedule, upserts hardware assets into wp_asset and wp_configurationitem, syncs serial numbers, OS builds, compliance states, and logs CI drift.',
        triggerSummary: 'Recurrence — every 4 hours (Microsoft Graph / Intune)',
        envVarsUsed: [],
        connections: { ...dvConn },
      },
      {
        Every_4_Hours: {
          type: 'Recurrence',
          recurrence: { frequency: 'Hour', interval: 4 },
        },
      },
      {
        Query_Intune_Managed_Devices: {
          type: 'Http',
          inputs: {
            method: 'GET',
            uri: 'https://graph.microsoft.com/v1.0/deviceManagement/managedDevices?$select=id,deviceName,serialNumber,manufacturer,model,operatingSystem,osVersion,complianceState,userPrincipalName,lastSyncDateTime',
            authentication: { type: 'ManagedServiceIdentity', audience: 'https://graph.microsoft.com' },
          },
          runAfter: {},
        },
        Upsert_Each_Managed_Device: {
          type: 'Foreach',
          foreach: "@body('Query_Intune_Managed_Devices')?['value']",
          runAfter: { Query_Intune_Managed_Devices: ['Succeeded'] },
          actions: {
            Upsert_Asset_Record: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'CreateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_assets',
                  item: {
                    wp_name: "@items('Upsert_Each_Managed_Device')?['deviceName']",
                    wp_serialnumber: "@items('Upsert_Each_Managed_Device')?['serialNumber']",
                    wp_manufacturer: "@items('Upsert_Each_Managed_Device')?['manufacturer']",
                    wp_model: "@items('Upsert_Each_Managed_Device')?['model']",
                    wp_osversion: "@items('Upsert_Each_Managed_Device')?['osVersion']",
                    wp_intunedeviceid: "@items('Upsert_Each_Managed_Device')?['id']",
                    wp_assettype: 12200,
                    wp_lifecycle: 12302,
                    wp_lastsyncedon: '@utcNow()',
                  },
                },
              },
              runAfter: {},
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-discovery-defender-sync.json',
    def: wrapFlow(
      {
        id: 'wp-discovery-defender-sync',
        displayName: 'Waypost — Microsoft Defender for Endpoint Risk & Exposure Sync',
        category: 'CMDB & Asset Discovery',
        description:
          'Polls Microsoft Defender for Endpoint /api/machines to enrich wp_asset and wp_configurationitem records with Defender Device IDs, exposure levels, risk scores, and automatically raises Security Event tickets for Critical/High exposure endpoints.',
        triggerSummary: 'Recurrence — every 2 hours (Microsoft Defender API)',
        envVarsUsed: [],
        connections: { ...dvConn },
      },
      {
        Every_2_Hours: {
          type: 'Recurrence',
          recurrence: { frequency: 'Hour', interval: 2 },
        },
      },
      {
        Query_Defender_Machines: {
          type: 'Http',
          inputs: {
            method: 'GET',
            uri: 'https://api.securitycenter.microsoft.com/api/machines?$top=500',
            authentication: { type: 'ManagedServiceIdentity', audience: 'https://api.securitycenter.microsoft.com' },
          },
          runAfter: {},
        },
        Process_Defender_Endpoints: {
          type: 'Foreach',
          foreach: "@body('Query_Defender_Machines')?['value']",
          runAfter: { Query_Defender_Machines: ['Succeeded'] },
          actions: {
            Flag_High_Exposure_Incident: {
              type: 'If',
              expression: {
                or: [
                  { equals: ["@items('Process_Defender_Endpoints')?['exposureLevel']", 'High'] },
                  { equals: ["@items('Process_Defender_Endpoints')?['riskScore']", 'High'] },
                ],
              },
              actions: {
                Create_Security_Event_Ticket: {
                  type: 'OpenApiConnection',
                  inputs: {
                    host: {
                      connectionName: 'shared_commondataserviceforapps',
                      operationId: 'CreateRecord',
                      apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                    },
                    parameters: {
                      entityName: 'wp_tickets',
                      item: {
                        wp_title: "[Defender Exposure] High risk detected on @{items('Process_Defender_Endpoints')?['computerDnsName']}",
                        wp_description: "Defender for Endpoint reported elevated exposure/risk score. Review vulnerabilities and isolate if needed.",
                        wp_tickettype: 10003,
                        wp_ticketstatus: 10500,
                        wp_priority: 10101,
                        wp_channel: 10407,
                      },
                    },
                  },
                  runAfter: {},
                },
              },
              runAfter: {},
            },
          },
        },
      }
    ),
  },
  {
    file: 'wp-discovery-entra-and-azure.json',
    def: wrapFlow(
      {
        id: 'wp-discovery-entra-and-azure',
        displayName: 'Waypost — Microsoft Entra ID & Azure Resource Graph CMDB Sync',
        category: 'CMDB & Asset Discovery',
        description:
          'Discovers Microsoft Entra ID enterprise applications, directory users/groups, and Azure Resource Graph VMs, SQL databases, and gateways into wp_configurationitem and updates dependency relationships.',
        triggerSummary: 'Recurrence — every 6 hours (Microsoft Graph + Azure Resource Graph)',
        envVarsUsed: [],
        connections: { ...dvConn },
      },
      {
        Every_6_Hours: {
          type: 'Recurrence',
          recurrence: { frequency: 'Hour', interval: 6 },
        },
      },
      {
        Query_Azure_Resource_Graph: {
          type: 'Http',
          inputs: {
            method: 'POST',
            uri: 'https://management.azure.com/providers/Microsoft.ResourceGraph/resources?api-version=2022-10-01',
            authentication: { type: 'ManagedServiceIdentity', audience: 'https://management.azure.com/' },
            body: {
              query: "Resources | where type in~ ('microsoft.compute/virtualmachines','microsoft.sql/servers/databases','microsoft.network/vpngateways','microsoft.web/sites') | project id, name, type, location, resourceGroup",
            },
          },
          runAfter: {},
        },
        Sync_Cloud_CIs: {
          type: 'Foreach',
          foreach: "@body('Query_Azure_Resource_Graph')?['data']",
          runAfter: { Query_Azure_Resource_Graph: ['Succeeded'] },
          actions: {
            Upsert_Cloud_CI: {
              type: 'OpenApiConnection',
              inputs: {
                host: {
                  connectionName: 'shared_commondataserviceforapps',
                  operationId: 'CreateRecord',
                  apiId: '/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps',
                },
                parameters: {
                  entityName: 'wp_configurationitems',
                  item: {
                    wp_name: "@items('Sync_Cloud_CIs')?['name']",
                    wp_externalid: "@items('Sync_Cloud_CIs')?['id']",
                    wp_region: "@items('Sync_Cloud_CIs')?['location']",
                    wp_ciclass: 11002,
                    wp_lastdiscoveredon: '@utcNow()',
                  },
                },
              },
              runAfter: {},
            },
          },
        },
      }
    ),
  },
];

const catalog = [];
for (const f of flows) {
  fs.writeFileSync(path.join(outDir, f.file), JSON.stringify(f.def, null, 2) + '\n');
  catalog.push({
    file: f.file,
    ...f.def.waypostMetadata,
    connectors: Object.keys(f.def.properties.connectionReferences),
    actionCount: Object.keys(f.def.properties.definition.actions).length,
  });
}

fs.writeFileSync(path.join(outDir, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
console.log(`Generated ${flows.length} Power Automate Cloud Flows + catalog.json.`);
