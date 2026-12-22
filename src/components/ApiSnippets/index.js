import React from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";
import CodeBlock from "@theme/CodeBlock";
import styles from "./styles.module.css";

// The same task in each language: start a process instance. The snippets are
// taken from the docs pages they link to. Check them against those pages when
// a client API changes.
const SNIPPETS = [
  {
    value: "java",
    label: "Java",
    language: "java",
    to: "/docs/apis-tools/java-client/getting-started/",
    linkLabel: "Java client",
    code: `try (CamundaClient client = CamundaClient.newClientBuilder().build()) {

    final ProcessInstanceEvent processInstanceEvent = client.newCreateInstanceCommand()
        .bpmnProcessId("my-process")
        .latestVersion()
        .variables(Map.of("orderId", "12345", "amount", 100.0))
        .execute();
}`,
  },
  {
    value: "typescript",
    label: "TypeScript",
    language: "typescript",
    to: "/docs/apis-tools/typescript/typescript-sdk/",
    linkLabel: "TypeScript SDK",
    code: `import { createCamundaClient } from "@camunda8/orchestration-cluster-api";

const camunda = createCamundaClient();

const result = await camunda.createProcessInstance({
  processDefinitionId: "my-process",
  variables: {
    orderId: "ORD-12345",
    amount: 99.95,
  },
});

console.log(\`Started process instance: \${result.processInstanceKey}\`);`,
  },
  {
    value: "python",
    label: "Python",
    language: "python",
    to: "/docs/apis-tools/python-sdk/",
    linkLabel: "Python SDK",
    code: `from camunda_orchestration_sdk import CamundaClient, ProcessCreationByKey

with CamundaClient() as client:
    # Deploy and capture the typed key
    deployment = client.deploy_resources_from_files(["process.bpmn"])
    process_key = deployment.processes[0].process_definition_key

    # Use it directly — the type flows through without conversion
    result = client.create_process_instance(
        data=ProcessCreationByKey(process_definition_key=process_key)
    )
    print(f"Process instance key: {result.process_instance_key}")`,
  },
  {
    value: "curl",
    label: "cURL",
    language: "bash",
    to: "/docs/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview/",
    linkLabel: "Orchestration Cluster REST API",
    code: `curl -X POST http://localhost:8080/v2/process-instances \\
  -H "Content-Type: application/json" \\
  -d '{"processDefinitionId": "my-process"}'`,
  },
];

const FEATURES = [
  {
    title: "REST API",
    text: "Manage processes, tasks, and incidents over HTTP.",
    to: "/docs/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview/",
    icon: "M8 9l-3 3 3 3M16 9l3 3-3 3M13.5 6l-3 12",
  },
  {
    title: "Official SDKs",
    text: "Build process applications and job workers in Java, TypeScript, or Python.",
    to: "/docs/apis-tools/working-with-apis-tools/",
    icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5",
  },
  {
    title: "Spring Boot Starter",
    text: "Use Camunda from a Spring Boot application.",
    to: "/docs/apis-tools/camunda-spring-boot-starter/getting-started/",
    icon: "M12 3v9M7.5 6.5a7 7 0 1 0 9 0",
  },
  {
    title: "CLI and MCP",
    text: "Deploy and manage processes from the command line, or give AI assistants tools to work with your cluster.",
    to: "/docs/apis-tools/c8ctl/getting-started/",
    icon: "M5 7l5 5-5 5M12 17h7",
  },
];

function Feature({ item }) {
  return (
    <li className={styles.feature}>
      <span className={styles.tile} aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={item.icon} />
        </svg>
      </span>
      <div>
        <h3 className={styles.featureTitle}>
          <Link to={useBaseUrl(item.to)} title={`${item.title}: ${item.text}`}>
            {item.title}
          </Link>
        </h3>
        <p className={styles.featureText}>{item.text}</p>
      </div>
    </li>
  );
}

function Snippet({ item }) {
  return (
    <>
      <CodeBlock language={item.language}>{item.code}</CodeBlock>
      <p className={styles.source}>
        <Link
          to={useBaseUrl(item.to)}
          title={`Open the ${item.linkLabel} documentation`}
        >
          {item.linkLabel} documentation <span aria-hidden="true">→</span>
        </Link>
      </p>
    </>
  );
}

export default function ApiSnippets() {
  return (
    <section className={styles.section} aria-labelledby="api-snippets">
      <div className="container">
        <div className={styles.grid}>
          <div>
            <h2 id="api-snippets" className={styles.title}>
              Build in your language
            </h2>
            <p className={styles.intro}>
              Start a process instance with a few lines of code, using an SDK or
              the REST API.
            </p>
            <Link
              className={styles.more}
              to={useBaseUrl("/docs/apis-tools/working-with-apis-tools/")}
              title="Open the APIs and tools overview"
            >
              Explore APIs and tools <span aria-hidden="true">→</span>
            </Link>
            <ul className={styles.features}>
              {FEATURES.map((f) => (
                <Feature key={f.title} item={f} />
              ))}
            </ul>
          </div>
          <div className={styles.code}>
            <p className={styles.codeLabel}>Start a process instance</p>
            <Tabs groupId="home-api-language">
              {SNIPPETS.map((s) => (
                <TabItem key={s.value} value={s.value} label={s.label}>
                  <Snippet item={s} />
                </TabItem>
              ))}
            </Tabs>
          </div>
        </div>
      </div>
    </section>
  );
}
