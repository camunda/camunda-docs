import React, { useState } from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import "./_connectors-table.css";
import AmazonBedrockImg from "../img/connector-amazon-bedrock.png";
import AmazonDynamoImg from "../img/connector-aws-dynamodb.png";
import AmazonEventbridgeImg from "../img/connector-amazon-eventbridge.png";
import AmazonSnsImg from "../img/connector-amazon-sns.png";
import AmazonSqsImg from "../img/connector-amazon-sqs.png";
import AmazonLambdaImg from "../img/connector-aws-lambda.png";
import AwsContextImg from "../img/connector-aws-context.png";
import AmazonS3Img from "../img/connector-amazon-s3.png";
import AppIntegrationsImg from "../img/connector-app-integrations.png";
import AsanaImg from "../img/connector-asana.png";
import AutomationImg from "../img/connector-automation.png";
import AzureaiImg from "../img/connector-azure-openai.png";
import AzureBlobStorageImg from "../img/connector-azure-blob-storage.png";
import BoxImg from "../img/connector-box.png";
import BluePrismImg from "../img/connector-blueprism.png";
import CamundaImg from "../img/connector-camunda.png";
import CSVImg from "../img/connector-csv.png";
import DatabricksImg from "../img/connector-databricks.png";
import EasypostImg from "../img/connector-easypost.png";
import ElevenlabsImg from "../img/connector-elevenlabs.png";
import EmailImg from "../img/connector-email.png";
import GithubImg from "../img/connector-github.png";
import GitlabImg from "../img/connector-gitlab.png";
import GoogleCloudImg from "../img/connector-google-cloud-storage.png";
import GoogleDriveImg from "../img/connector-google-drive.png";
import GoogleGeminiImg from "../img/connector-google-gemini.png";
import GoogleMapsImg from "../img/connector-google-maps.png";
import GoogleSheetsImg from "../img/connector-google-sheets.png";
import GraphqlImg from "../img/connector-graphql.png";
import HubSpotImg from "../img/connector-hubspot.png";
import HuggingFaceImg from "../img/connector-hugging-face.png";
import IntercomImg from "../img/connector-intercom.png";
import KafkaImg from "../img/connector-kafka.png";
import MessageSendImg from "../img/connector-message-send.png";
import Microsoft365Img from "../img/connector-365.png";
import MicrosoftTeamsImg from "../img/connector-teams.png";
import MixpanelImg from "../img/connector-mixpanel.png";
import NotionImg from "../img/connector-notion.png";
import OpenaiImg from "../img/connector-openai.png";
import PagerDutyImg from "../img/connector-pagerduty.png";
import RestImg from "../img/connector-rest.png";
import RabbitmqImg from "../img/connector-rabbitmq.png";
import SalesforceImg from "../img/connector-salesforce.png";
import ODataImg from "../img/connector-sap-odata.png";
import RFCImg from "../img/connector-sap-rfc.png";
import SendgridImg from "../img/connector-sendgrid.png";
import SlackImg from "../img/connector-slack.png";
import SnowflakeImg from "../img/connector-snowflake.png";
import SoapImg from "../img/connector-soap.png";
import SqlImg from "../img/connector-sql.png";
import TwilioImg from "../img/connector-twilio.png";
import UipathImg from "../img/connector-uipath.png";
import WebhookImg from "../img/connector-webhook.png";
import WhatsappImg from "../img/connector-whatsapp.png";
import AiagentImg from "../img/connector-aiagent.png";
import VectorImg from "../img/connector-vector.png";

const SearchableTable = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");

  const connectors = [
    {
      name: "AI Agent",
      description: "Integrate large language models (LLMs) with AI agents.",
      type: "Outbound",
      link: "../agentic-ai-aiagent",
      image: AiagentImg,
    },
    {
      name: "Ad-hoc Tools Schema Resolver",
      description: "Implement tool resolution of the AI Agent connector.",
      type: "Outbound",
      link: "../agentic-ai-ad-hoc-tools-schema-resolver",
      image: AiagentImg,
    },
    {
      name: "Amazon Bedrock",
      description: "Interact with Amazon Bedrock from your processes.",
      type: "Outbound",
      link: "../amazon-bedrock",
      image: AmazonBedrockImg,
    },
    {
      name: "Amazon Comprehend",
      description:
        "Interact with the Amazon Comprehend service from your processes.",
      type: "Outbound",
      link: "../amazon-comprehend",
      image: AmazonBedrockImg,
    },
    {
      name: "Amazon DynamoDB",
      description: "Interact with the Amazon DynamoDB NoSQL database service.",
      type: "Outbound",
      link: "../amazon-dynamodb/",
      image: AmazonDynamoImg,
    },
    {
      name: "Amazon EventBridge Service",
      description:
        "Send events using Amazon EventBridge service within your processes.",
      type: "Outbound",
      link: "../amazon-eventbridge-outbound/",
      image: AmazonEventbridgeImg,
    },
    {
      name: "Amazon EventBridge Webhook",
      description: "Start a process instance triggered by Amazon EventBridge.",
      type: "Inbound",
      link: "../amazon-eventbridge-inbound/",
      image: AmazonEventbridgeImg,
    },
    {
      name: "AWS Context",
      description:
        "Search, traverse, and ask an AWS Context agent context, and send corrections back to it.",
      type: "Outbound",
      link: "../aws-context/",
      image: AwsContextImg,
    },
    {
      name: "AWS Lambda",
      description: "Invoke AWS Lambda Functions from your processes.",
      type: "Outbound",
      link: "../aws-lambda/",
      image: AmazonLambdaImg,
    },
    {
      name: "Amazon SageMaker",
      description:
        "Interact with the Amazon SageMaker service from your processes.",
      type: "Outbound",
      link: "../amazon-sagemaker/",
      image: AmazonBedrockImg,
    },
    {
      name: "Amazon S3",
      description: "Interact with Amazon S3 from your processes.",
      type: "Outbound",
      link: "../amazon-s3/",
      image: AmazonS3Img,
    },
    {
      name: "Amazon SNS inbound",
      description: "Trigger your process with an Amazon SNS notification.",
      type: "Inbound",
      link: "../amazon-sns-inbound/",
      image: AmazonSnsImg,
    },
    {
      name: "Amazon SNS outbound",
      description: "Send messages to Amazon SNS from your processes.",
      type: "Outbound",
      link: "../amazon-sns-outbound/",
      image: AmazonSnsImg,
    },
    {
      name: "Amazon SQS",
      description: "Send messages to Amazon SQS from your processes.",
      type: "Outbound",
      link: "../amazon-sqs-outbound/",
      image: AmazonSqsImg,
    },
    {
      name: "Amazon SQS",
      description: "Receive messages from Amazon SQS in your processes.",
      type: "Inbound",
      link: "../amazon-sqs-inbound/",
      image: AmazonSqsImg,
    },
    {
      name: "Amazon Textract",
      description:
        "Interact with the Amazon Textract Service from your processes.",
      type: "Outbound",
      link: "../amazon-textract/",
      image: AmazonBedrockImg,
    },
    {
      name: "App Integrations",
      description:
        "Send messages to Microsoft Teams and Slack, and create channels, from your processes.",
      type: "Outbound",
      link: "../app-integrations/",
      image: AppIntegrationsImg,
    },
    {
      name: "Asana",
      description: "Manage Asana projects and tasks from your processes.",
      type: "Outbound",
      link: "../asana/",
      image: AsanaImg,
    },
    {
      name: "Automation Anywhere",
      description:
        "Orchestrate your Automation Anywhere queue from your processes.",
      type: "Outbound",
      link: "../automation-anywhere/",
      image: AutomationImg,
    },
    {
      name: "Azure OpenAI",
      description: "Interact with Azure OpenAI from your processes.",
      type: "Outbound",
      link: "../azure-open-ai/",
      image: AzureaiImg,
    },
    {
      name: "Azure Blob Storage",
      description:
        "Handle documents with Azure Blob Storage from your processes.",
      type: "Outbound",
      link: "../azure-blob-storage/",
      image: AzureBlobStorageImg,
    },
    {
      name: "Blue Prism",
      description:
        "Orchestrate your Blue Prism queue items from your processes.",
      type: "Outbound",
      link: "../blueprism/",
      image: BluePrismImg,
    },
    {
      name: "Box",
      description: "Interact with the Box storage API from your processes.",
      type: "Outbound",
      link: "../box/",
      image: BoxImg,
    },
    {
      name: "CSV",
      description: "Read and write CSV documents.",
      type: "Outbound",
      link: "../csv/",
      image: CSVImg,
    },
    {
      name: "Databricks",
      description:
        "Run SQL statements, control warehouses, trigger jobs, invoke Model Serving endpoints, and query Vector Search indexes.",
      type: "Outbound",
      link: "../databricks/",
      image: DatabricksImg,
    },
    {
      name: "EasyPost",
      description:
        "Create EasyPost addresses, parcels, shipments from your processes.",
      type: "Outbound",
      link: "../easy-post/",
      image: EasypostImg,
    },
    {
      name: "ElevenLabs",
      description:
        "Generate speech, transcribe audio, and run AI voice agent calls from your processes.",
      type: "Outbound",
      link: "../elevenlabs/",
      image: ElevenlabsImg,
    },
    {
      name: "Email",
      description:
        "Connect your BPMN service to an email POP3, IMAP or SMTP server.",
      type: "Outbound",
      link: "../email-outbound/",
      image: EmailImg,
    },
    {
      name: "Email",
      description: "Connect your BPMN service to an email IMAP server.",
      type: "Inbound",
      link: "../email-inbound/",
      image: EmailImg,
    },
    {
      name: "GitHub",
      description: "Manage GitHub issues and releases from your processes.",
      type: "Outbound",
      link: "../github-outbound/",
      image: GithubImg,
    },
    {
      name: "GitHub Webhook",
      description: "Start a process instance triggered by a GitHub event.",
      type: "Inbound",
      link: "../github-inbound/",
      image: GithubImg,
    },
    {
      name: "GitLab",
      description: "Manage GitLab issues and releases from your processes.",
      type: "Outbound",
      link: "../gitlab/",
      image: GitlabImg,
    },
    {
      name: "Google Cloud Storage (gcs)",
      description:
        "Handle documents with Google Cloud Storage from your processes",
      type: "Outbound",
      link: "../google-cloud-storage/",
      image: GoogleCloudImg,
    },
    {
      name: "Google Drive",
      description: "Create folders or files from Google Drive templates.",
      type: "Outbound",
      link: "../googledrive/",
      image: GoogleDriveImg,
    },
    {
      name: "Google Gemini",
      description: "Access Google Gemini multimodal models.",
      type: "Outbound",
      link: "../google-gemini/",
      image: GoogleGeminiImg,
    },
    {
      name: "Google Maps Platform",
      description:
        "Validate addresses, retrieve postal addresses, and calculate distances.",
      type: "Outbound",
      link: "../google-maps-platform/",
      image: GoogleMapsImg,
    },
    {
      name: "Google Sheets",
      description:
        "Work with spreadsheets on Google Drive from your processes.",
      type: "Outbound",
      link: "../google-sheets/",
      image: GoogleSheetsImg,
    },
    {
      name: "GraphQL",
      description: "Execute a GraphQL query or mutation from your processes.",
      type: "Outbound",
      link: "../../protocol/graphql/",
      image: GraphqlImg,
    },
    {
      name: "HTTP Webhook",
      description:
        "Start a process instance with your custom webhook configuration.",
      type: "Inbound",
      link: "../../protocol/http-webhook/",
      image: WebhookImg,
    },
    {
      name: "HubSpot",
      description: "Interact with Hubspot objects from your processes.",
      type: "Outbound",
      link: "../hubspot/",
      image: HubSpotImg,
    },
    {
      name: "Hugging Face",
      description: "Interact with Hugging Face models from your processes.",
      type: "Outbound",
      link: "../hugging-face/",
      image: HuggingFaceImg,
    },
    {
      name: "Intercom",
      description:
        "Manage Intercom contacts, conversations, messages, and tickets from your processes.",
      type: "Outbound",
      link: "../intercom/",
      image: IntercomImg,
    },
    {
      name: "Kafka Consumer",
      description: "Consume messages from Kafka from your processes.",
      type: "Inbound",
      link: "../kafka-inbound/",
      image: KafkaImg,
    },
    {
      name: "Kafka Producer",
      description: "Produce messages to Kafka from your processes.",
      type: "Outbound",
      link: "../kafka-outbound/",
      image: KafkaImg,
    },
    {
      name: "Message Send",
      description: "Send Camunda BPMN Messages.",
      type: "Outbound",
      link: "../message-send/",
      image: MessageSendImg,
    },
    {
      name: "Microsoft 365 Email outbound",
      description: "Send Outlook emails from Microsoft 365 in your processes.",
      type: "Outbound",
      link: "../microsoft-o365-mail/",
      image: Microsoft365Img,
    },
    {
      name: "Microsoft 365 Email inbound",
      description:
        "Consume Outlook emails from Microsoft 365 mailboxes and trigger processes.",
      type: "Inbound",
      link: "../microsoft-o365-mail-inbound/",
      image: Microsoft365Img,
    },
    {
      name: "Microsoft Teams",
      description: "Interactions with Microsoft Teams from your processes.",
      type: "Outbound",
      link: "../microsoft-teams/",
      image: MicrosoftTeamsImg,
    },
    {
      name: "Mixpanel",
      description:
        "Record process milestones as events and read saved reports from your processes.",
      type: "Outbound",
      link: "../mixpanel/",
      image: MixpanelImg,
    },
    {
      name: "Notion",
      description:
        "Create, update, find, and read Notion pages and database items from your processes.",
      type: "Outbound",
      link: "../notion/",
      image: NotionImg,
    },
    {
      name: "OpenAI",
      description: "Interact with ChatGPT and OpenAI Moderation API.",
      type: "Outbound",
      link: "../openai/",
      image: OpenaiImg,
    },
    {
      name: "Orchestration Cluster API",
      description:
        "Query process, decision, user task, and audit data from the Orchestration Cluster API.",
      type: "Outbound",
      link: "../orchestration-cluster-api/",
      image: CamundaImg,
    },
    {
      name: "PagerDuty",
      description:
        "Create, find, and update PagerDuty incidents, and find who is on call from your processes.",
      type: "Outbound",
      link: "../pagerduty/",
      image: PagerDutyImg,
    },
    {
      name: "Polling",
      description:
        "Poll an endpoint at regular intervals, enabling periodic data fetching.",
      type: "Inbound",
      link: "../../protocol/polling/",
      image: RestImg,
    },
    {
      name: "RabbitMQ Consumer",
      description: "Receive messages from RabbitMQ in your processes.",
      type: "Inbound",
      link: "../rabbitmq-inbound/",
      image: RabbitmqImg,
    },
    {
      name: "RabbitMQ Producer",
      description: "Send messages to RabbitMQ from your processes.",
      type: "Outbound",
      link: "../rabbitmq-outbound/",
      image: RabbitmqImg,
    },
    {
      name: "REST",
      description:
        "Send a request to a REST API and use the response in your processes.",
      type: "Outbound",
      link: "../../protocol/rest/",
      image: RestImg,
    },
    {
      name: "Salesforce",
      description: "Manage your Salesforce instance from your processes.",
      type: "Outbound",
      link: "../salesforce/",
      image: SalesforceImg,
    },
    {
      name: "SAP OData",
      description: "Orchestrate SAP tasks and data.",
      type: "Outbound",
      link: "../../../camunda-integrations/sap/odata-connector/",
      image: ODataImg,
    },
    {
      name: "SAP RFC",
      description: "Orchestrate SAP tasks and data.",
      type: "Outbound",
      link: "../../../camunda-integrations/sap/rfc-connector/",
      image: RFCImg,
    },
    {
      name: "SendGrid",
      description: "Quickly send emails from your processes.",
      type: "Outbound",
      link: "../sendgrid/",
      image: SendgridImg,
    },
    {
      name: "Slack inbound",
      description:
        "Trigger a Slack bot to start a process with an event or slash command.",
      type: "Inbound",
      link: "../slack-inbound/",
      image: SlackImg,
    },
    {
      name: "Slack outbound",
      description:
        "Send messages to Slack workspace channels or users from your processes.",
      type: "Outbound",
      link: "../slack-outbound/",
      image: SlackImg,
    },
    {
      name: "Snowflake",
      description:
        "Run SQL statements on Snowflake to query and write data from your processes.",
      type: "Outbound",
      link: "../snowflake/",
      image: SnowflakeImg,
    },
    {
      name: "SOAP",
      description:
        "Connect with Simple Object Access Protocol (SOAP) services.",
      type: "Outbound",
      link: "../../protocol/soap/",
      image: SoapImg,
    },
    {
      name: "SQL",
      description:
        "Connect with SQL databases (Microsoft SQL Server, PostgreSQL, MySQL).",
      type: "Outbound",
      link: "../sql/",
      image: SqlImg,
    },
    {
      name: "Twilio",
      description:
        "Send and get SMS messages with Twilio service from your processes.",
      type: "Outbound",
      link: "../twilio-outbound/",
      image: TwilioImg,
    },
    {
      name: "Twilio Webhook",
      description: "Start a process instance triggered by a Twilio webhook.",
      type: "Inbound",
      link: "../twilio-inbound/",
      image: TwilioImg,
    },
    {
      name: "UiPath",
      description: "Orchestrate your UiPath Bots with Camunda.",
      type: "Outbound",
      link: "../uipath/",
      image: UipathImg,
    },
    {
      name: "Vector database",
      description:
        "Embed, store, and retrieve large language model (LLM) embeddings.",
      type: "Outbound",
      link: "../embeddings-vector-db/",
      image: VectorImg,
    },
    {
      name: "WhatsApp",
      description: "Send messages with WhatsApp Business from your processes.",
      type: "Outbound",
      link: "../whatsapp/",
      image: WhatsappImg,
    },
  ];

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleFilterType = (type) => {
    setFilterType(type);
  };

  const filteredConnectors = connectors.filter((connector) => {
    const matchesSearchTerm =
      connector.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      connector.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilterType =
      filterType === "All" || connector.type === filterType;
    return matchesSearchTerm && matchesFilterType;
  });

  return (
    <div className="connector-input">
      <input
        type="text"
        placeholder="Find a built-in connector"
        value={searchTerm}
        onChange={handleSearch}
        className="connector-input-box"
      />
      <div className="filter-badges">
        <span
          className={`badge--default ${
            filterType === "All" ? "badge--active" : ""
          }`}
          onClick={() => handleFilterType("All")}
        >
          All
        </span>
        <span
          className={`badge--default ${
            filterType === "Inbound" ? "badge--active--inbound" : ""
          }`}
          onClick={() => handleFilterType("Inbound")}
        >
          Inbound
        </span>
        <span
          className={`badge--default ${
            filterType === "Outbound" ? "badge--active--outbound" : ""
          }`}
          onClick={() => handleFilterType("Outbound")}
        >
          Outbound
        </span>
      </div>
      <span className="connector-input-link-about">
        <a href="../../connector-types">About connector types</a>
      </span>
      {filteredConnectors.length > 0 ? (
        <div className="connector-grid">
          {filteredConnectors.map((connector, index) => (
            <a key={index} href={connector.link} className="connector-card">
              <div className="connector-card-image">
                <img src={connector.image} alt={connector.name} />
              </div>
              <div className="connector-name">
                <h3>{connector.name}</h3>
              </div>
              <div className="connector-description">
                <p>{connector.description}</p>
              </div>
              <div className="connector-type">
                <span
                  className={`badge badge--${connector.type.toLowerCase()}`}
                >
                  {connector.type}
                </span>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div>
          <p className="connector-no-results">
            Sorry, no connectors were found matching that search term and type.
          </p>
          <p className="connector-no-results-list">
            <ul>
              <li>Check your spelling.</li>
              <li>
                Try a different search term. For example, search for "Amazon"
                instead of "AWS".
              </li>
              <li>
                Change the type filter. For example, apply the "All" filter to
                see if the connector exists.
              </li>
            </ul>
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchableTable;
