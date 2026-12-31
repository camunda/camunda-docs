import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";
import CodeBlock from "@theme/CodeBlock";
import styles from "./styles.module.css";
import IconJava from "./icons/java.svg";
import IconSpring from "./icons/spring.svg";
import IconTypescript from "./icons/typescript.svg";
import IconCli from "./icons/cli.svg";
import IconPython from "./icons/python.svg";
import IconCsharp from "./icons/csharp.svg";
import IconRust from "./icons/rust.svg";
import IconGo from "./icons/go.svg";
import IconPhp from "./icons/php.svg";

// Official clients, as listed under "API clients" on the APIs and tools page.
// Keep in step with clientCards in
// docs/apis-tools/react-components/_apitools-card-data.js.
// `id` matches the `client` of a code card row, or the `value` of a snippet
// tab, so the box of the client shown in the code card can be marked.
// `color` is the brand color the icon takes on hover and when marked, and
// `dark` an alternative with enough contrast in dark mode.
const CLIENTS = [
  {
    id: "java",
    name: "Java Client",
    to: "/docs/apis-tools/java-client/getting-started/",
    icon: IconJava,
    color: "#e76f00",
  },
  {
    id: "spring",
    name: "Spring Boot Starter",
    to: "/docs/apis-tools/camunda-spring-boot-starter/getting-started/",
    icon: IconSpring,
    color: "#6db33f",
  },
  {
    id: "typescript",
    name: "TypeScript SDK",
    to: "/docs/apis-tools/typescript/typescript-sdk/",
    icon: IconTypescript,
    color: "#3178c6",
    dark: "#5a9be6",
  },
  {
    id: "cli",
    name: "Camunda 8 CLI",
    to: "/docs/apis-tools/c8ctl/getting-started/",
    icon: IconCli,
    color: "#6b69f0",
    dark: "#8785ff",
  },
  {
    id: "python",
    name: "Python SDK",
    to: "/docs/apis-tools/python-sdk/",
    icon: IconPython,
  },
  {
    id: "csharp",
    name: "C# SDK",
    to: "/docs/apis-tools/csharp-sdk/",
    icon: IconCsharp,
    color: "#512bd4",
    dark: "#9b7bff",
  },
  {
    id: "rust",
    name: "Rust SDK",
    to: "/docs/apis-tools/rust-sdk/",
    icon: IconRust,
    color: "#ce422b",
    dark: "#f0684f",
  },
  {
    id: "go",
    name: "Go SDK",
    to: "/docs/apis-tools/go-sdk/",
    icon: IconGo,
    color: "#00add8",
  },
  {
    id: "php",
    name: "PHP SDK",
    to: "/docs/apis-tools/php-sdk/",
    icon: IconPhp,
    color: "#777bb4",
    dark: "#a3a6e0",
  },
];

function ClientLink({ client, active }) {
  const brand = client.color
    ? {
        "--as-brand": client.color,
        "--as-brand-dark": client.dark || client.color,
      }
    : undefined;
  return (
    <li>
      <Link
        className={clsx(styles.client, active && styles.clientOn)}
        to={useBaseUrl(client.to)}
        style={brand}
        aria-current={active ? "true" : undefined}
      >
        <client.icon width="24" height="24" aria-hidden="true" />
        <span>{client.name}</span>
        <span className={styles.clientArrow} aria-hidden="true">
          →
        </span>
      </Link>
    </li>
  );
}

// Each row on the left has its own code on the right. The card shows one row
// at a time and moves down the list on a timer. The snippets are taken from
// the docs pages they link to. Check them against those pages when a client
// API or command changes.
const ITEMS = [
  {
    title: "REST API",
    text: "Manage processes, tasks, and incidents over HTTP.",
    to: "/docs/apis-tools/orchestration-cluster-api-rest/orchestration-cluster-api-rest-overview/",
    icon: "M8 9l-3 3 3 3M16 9l3 3-3 3M13.5 6l-3 12",
    label: "Start a process instance over REST",
    linkLabel: "Orchestration Cluster REST API",
    snippets: [
      {
        language: "bash",
        code: `curl -X POST http://localhost:8080/v2/process-instances \\
  -H "Content-Type: application/json" \\
  -d '{"processDefinitionId": "my-process"}'`,
      },
    ],
  },
  {
    title: "Clients and SDKs",
    text: "Build applications and job workers in your chosen language.",
    to: "/docs/apis-tools/working-with-apis-tools/#api-clients",
    icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5",
    label: "Start a process instance with an SDK",
    linkLabel: "Clients and SDKs",
    snippets: [
      {
        value: "java",
        to: "/docs/apis-tools/java-client/getting-started/",
        linkLabel: "Java Client",
        tab: "Java",
        language: "java",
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
        to: "/docs/apis-tools/typescript/typescript-sdk/",
        linkLabel: "TypeScript SDK",
        tab: "TypeScript",
        language: "typescript",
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
        to: "/docs/apis-tools/python-sdk/",
        linkLabel: "Python SDK",
        tab: "Python",
        language: "python",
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
        value: "csharp",
        tab: "C#",
        to: "/docs/apis-tools/csharp-sdk/",
        linkLabel: "C# SDK",
        language: "csharp",
        code: `using Camunda.Orchestration.Sdk;

using var client = CamundaClient.Create();

var deployment = await client.DeployResourcesFromFilesAsync(["process.bpmn"]);
var processKey = deployment.Processes[0].ProcessDefinitionKey;

var result = await client.CreateProcessInstanceAsync(
    new ProcessInstanceCreationInstructionByKey
    {
        ProcessDefinitionKey = processKey,
    });

Console.WriteLine($"Process instance key: {result.ProcessInstanceKey}");`,
      },
    ],
  },
  {
    title: "Spring Boot Starter",
    text: "Use Camunda from a Spring Boot application.",
    to: "/docs/apis-tools/camunda-spring-boot-starter/getting-started/",
    icon: "M12 3v9M7.5 6.5a7 7 0 1 0 9 0",
    label: "Deploy a process and add a job worker",
    linkLabel: "Spring Boot Starter",
    client: "spring",
    snippets: [
      {
        language: "java",
        code: `@SpringBootApplication
@Deployment(resources = "classpath:demoProcess.bpmn")
public class MySpringBootApplication {

  @JobWorker
  public void processOrder(@Variable String orderId, @Variable BigDecimal amount) {
    // only 'orderId' and 'amount' are fetched; types are enforced automatically
  }
}`,
      },
    ],
  },
  {
    title: "CLI and MCP",
    text: "Deploy and manage processes from the command line, or give AI assistants tools to work with your cluster.",
    to: "/docs/apis-tools/c8ctl/getting-started/",
    icon: "M5 7l5 5-5 5M12 17h7",
    label: "Run a local cluster from the command line",
    linkLabel: "Camunda 8 CLI (c8ctl)",
    client: "cli",
    snippets: [
      {
        language: "bash",
        code: `npm install @camunda8/cli -g

# Start a local cluster, deploy a process, and list its instances
c8 cluster start
c8 deploy ./process.bpmn
c8 list pi

# Connect your AI assistant to the local cluster
c8ctl mcp install --profile local`,
      },
    ],
  },
];

const ROTATE_MS = 7000;

function Feature({ item, active, onSelect }) {
  return (
    <li
      className={clsx(
        styles.feature,
        active && styles.featureOn,
        // Rows with one snippet are clickable as a whole. The "Clients and
        // SDKs" row is not: it has language tabs to choose from.
        item.snippets.length === 1 && styles.featureLink
      )}
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onClick={onSelect}
    >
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

// One snippet shows as a plain code block, several as tabs. The tabs keep
// their own state (and remember the choice), so a change is read back from the
// selected tab and reported, which lets the link below follow the language.
function Code({ item, onLanguage }) {
  const ref = useRef(null);
  const multiple = item.snippets.length > 1;

  useEffect(() => {
    const el = ref.current;
    if (!multiple || !el) return undefined;
    const report = () => {
      const tab = el.querySelector('[role="tab"][aria-selected="true"]');
      const label = tab ? tab.textContent.trim() : "";
      const match = item.snippets.find((s) => s.tab === label);
      onLanguage(match ? match.value : null);
    };
    report();
    const observer = new MutationObserver(report);
    observer.observe(el, {
      attributes: true,
      attributeFilter: ["aria-selected"],
      subtree: true,
    });
    return () => observer.disconnect();
  }, [item, multiple, onLanguage]);

  if (!multiple) {
    const [only] = item.snippets;
    return <CodeBlock language={only.language}>{only.code}</CodeBlock>;
  }
  return (
    <div ref={ref}>
      <Tabs groupId="home-api-language">
        {item.snippets.map((s) => (
          <TabItem key={s.value} value={s.value} label={s.tab}>
            <CodeBlock language={s.language}>{s.code}</CodeBlock>
          </TabItem>
        ))}
      </Tabs>
    </div>
  );
}

export default function ApiSnippets() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [language, setLanguage] = useState(null);
  const rootRef = useRef(null);
  const moreUrl = useBaseUrl("/docs/apis-tools/working-with-apis-tools/");
  const current = ITEMS[active];
  // The selected tab can have its own page, such as the Java client.
  const snippet = current.snippets.find((x) => x.value === language);
  const target = snippet && snippet.to ? snippet : current;
  const currentUrl = useBaseUrl(target.to || current.to);
  const linkLabel = target.linkLabel || current.linkLabel;
  // The client shown in the code card: the row's own client, or the selected
  // tab's language. The REST API row has none.
  const activeClient =
    current.snippets.length > 1 ? snippet && snippet.value : current.client;

  // Rotate only while the section is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Move down the list on a timer, wrapping back to the top. Pauses while the
  // pointer or keyboard focus is inside, and is off for reduced-motion users.
  // The timer restarts after any change, including a manual one.
  useEffect(() => {
    if (paused || !inView) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = setTimeout(
      () => setActive((active + 1) % ITEMS.length),
      ROTATE_MS
    );
    return () => clearTimeout(timer);
  }, [active, paused, inView]);

  return (
    <section className={styles.section} aria-labelledby="api-snippets">
      <div className="container">
        <div
          ref={rootRef}
          className={styles.grid}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div>
            <h2 id="api-snippets" className={styles.title}>
              Build your way
            </h2>
            <p className={styles.intro}>
              Start a process instance with a few lines of code.
            </p>
            <ul className={styles.features}>
              {ITEMS.map((item, i) => (
                <Feature
                  key={item.title}
                  item={item}
                  active={i === active}
                  onSelect={() => setActive(i)}
                />
              ))}
            </ul>
            <Link
              className={styles.more}
              to={moreUrl}
              title="Open the APIs and tools overview"
            >
              Explore APIs and tools <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div>
            {/* The key restarts the fade-in each time the row changes. */}
            <div className={styles.code} key={current.title}>
              <p className={styles.codeLabel}>{current.label}</p>
              <Code item={current} onLanguage={setLanguage} />
              <p className={styles.source}>
                <Link
                  to={currentUrl}
                  title={`Open the ${linkLabel} documentation`}
                >
                  {linkLabel} documentation <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
            <ul className={styles.clients} aria-label="Official clients">
              {CLIENTS.map((c) => (
                <ClientLink
                  key={c.name}
                  client={c}
                  active={c.id === activeClient}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
