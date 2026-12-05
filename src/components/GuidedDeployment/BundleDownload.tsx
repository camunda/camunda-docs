/**
 * The download of Find your architecture: the bundle of the reader's choices,
 * assembled in the browser from the reference snapshot that the docs build
 * verified and serves (`snapshot.js`), with the support status, what the
 * reader fills in and creates, the pinned versions, and the comparison with a
 * bundle downloaded before.
 *
 * Nothing here accepts or refuses a choice set: the snapshot's manifest does
 * (`download.js`, `bundle.js`). A manifest that doesn't match the pin, a file
 * that doesn't match its sha256, or a zip that doesn't match the manifest
 * stops the download with the reason.
 */
import React, { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import engine from "./engine";
import model from "./model";
import bundleLib from "./bundle";
import download from "./download";
import pin from "./snapshot.pin.json";
import { useGuided } from "./store";
import styles from "./styles.module.css";

type Manifest = any;
type Lock = any;

type SnapshotState =
  | { status: "loading" }
  | { status: "unavailable"; reasons: string[] }
  | { status: "ready"; manifest: Manifest };

/** The manifest of the pinned snapshot, checked against the pin. */
function useSnapshot(url: string): SnapshotState {
  const [state, setState] = useState<SnapshotState>({ status: "loading" });
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!globalThis.crypto?.subtle) {
        throw new Error(
          "checking the files needs Web Crypto, which browsers offer only on HTTPS pages"
        );
      }
      const response = await fetch(`${url}manifest.json`);
      if (!response.ok) {
        throw new Error(
          `this site serves no reference snapshot (HTTP ${response.status} for ${pin.name})`
        );
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      const manifest = await bundleLib.loadManifest(bytes, pin.manifestSha256);
      const problems = download.compatibility(manifest, pin);
      return problems.length > 0
        ? ({ status: "unavailable", reasons: problems } as SnapshotState)
        : ({ status: "ready", manifest } as SnapshotState);
    })()
      .catch((error: Error): SnapshotState => ({
        status: "unavailable",
        reasons: [error.message],
      }))
      .then((next) => {
        if (!cancelled) setState(next);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);
  return state;
}

function blobFetcher(url: string) {
  return async (digest: string) => {
    const response = await fetch(`${url}${download.blobPath(digest)}`);
    if (!response.ok) {
      throw new Error(`file ${digest} is missing (HTTP ${response.status})`);
    }
    return new Uint8Array(await response.arrayBuffer());
  };
}

/** The lock of a bundle in the manifest, fetched and checked by sha256. */
async function lockOf(manifest: Manifest, name: string, url: string) {
  const entry = manifest.bundles[name].files.find(
    ([path]: [string]) => path === "camunda-bundle.lock.json"
  );
  if (!entry) throw new Error(`${name} has no camunda-bundle.lock.json`);
  const data = await blobFetcher(url)(entry[2]);
  if ((await bundleLib.sha256Hex(data)) !== entry[2]) {
    throw new Error(
      `${name}: camunda-bundle.lock.json doesn't match its sha256`
    );
  }
  return JSON.parse(new TextDecoder().decode(data));
}

function useLock(
  manifest: Manifest | undefined,
  name: string | undefined,
  url: string
) {
  const [lock, setLock] = useState<{
    name: string;
    lock?: Lock;
    error?: string;
  }>();
  useEffect(() => {
    if (!manifest || !name) return undefined;
    let cancelled = false;
    lockOf(manifest, name, url)
      .then((value) => ({ name, lock: value }))
      .catch((error: Error) => ({ name, error: error.message }))
      .then((next) => {
        if (!cancelled) setLock(next);
      });
    return () => {
      cancelled = true;
    };
  }, [manifest, name, url]);
  return lock?.name === name ? lock : undefined;
}

/** Offers bytes as a file download. */
function save(name: string, data: Uint8Array) {
  const href = URL.createObjectURL(
    new Blob([data], { type: "application/zip" })
  );
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}

function DownloadButton({
  manifest,
  family,
  choices,
  url,
  label,
  id,
}: {
  manifest: Manifest;
  family: string;
  choices: Record<string, unknown>;
  url: string;
  label: string;
  id: string;
}) {
  const [state, setState] = useState<{
    status: "idle" | "working" | "done" | "failed";
    text?: string;
  }>({ status: "idle" });
  const onClick = async () => {
    setState({
      status: "working",
      text: "Assembling and checking the bundle…",
    });
    try {
      const result = await bundleLib.bundle(choices, manifest, {
        family,
        fetchBlob: blobFetcher(url),
      });
      if ("refused" in result) {
        setState({ status: "failed", text: result.refused.join(" ") });
        return;
      }
      save(`${result.name}.zip`, result.zip);
      setState({
        status: "done",
        text: `Saved ${result.name}.zip (${result.zip.length} bytes, sha256 ${result.sha256}). It matches the reference snapshot.`,
      });
    } catch (error) {
      setState({
        status: "failed",
        text: `The bundle failed a check, so nothing was saved: ${(error as Error).message}`,
      });
    }
  };
  return (
    <>
      <p>
        <button
          type="button"
          id={id}
          className="button button--primary"
          onClick={onClick}
          disabled={state.status === "working"}
          data-guided-action="download"
        >
          {label}
        </button>
      </p>
      <p
        role="status"
        className={clsx(
          state.status === "failed" && "alert alert--danger",
          styles.notice
        )}
        data-guided-download-result={state.status}
      >
        {state.text ?? ""}
      </p>
    </>
  );
}

function LockDetails({ lock }: { lock: Lock }) {
  const described = download.describeLock(lock);
  return (
    <>
      <h4>What you fill in and create</h4>
      <p>
        The bundle holds no credentials. Before you deploy, you replace{" "}
        {described.placeholders.length} placeholders with your values
        {described.secrets.length > 0 && (
          <>
            {" "}
            and create {described.secrets.length} Kubernetes Secrets with
            passwords you choose
          </>
        )}
        . You keep these values and the Terraform state safe: the bundle doesn't
        store them, and you need them again to update or destroy the deployment.
      </p>
      <details className={styles.details}>
        <summary>Placeholders and Secrets</summary>
        <ul data-guided-download-placeholders="">
          {described.placeholders.map(
            (p: { name: string; description: string }) => (
              <li key={p.name}>
                <code>{p.name}</code>: {p.description}
              </li>
            )
          )}
          {described.secrets.map(
            (s: { name: string; keys: string[]; createdBy: string }) => (
              <li key={s.name}>
                Secret <code>{s.name}</code> ({s.keys.join(", ")}), created by{" "}
                <code>{s.createdBy}</code>
              </li>
            )
          )}
        </ul>
      </details>
      {described.notes.length > 0 && (
        <details className={styles.details}>
          <summary>Notes to read before you deploy</summary>
          <ul>
            {described.notes.map((note: string) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </details>
      )}
      <details className={styles.details}>
        <summary>Versions and pins</summary>
        <table data-guided-download-versions="">
          <tbody>
            {described.versions.map(([what, value]: [string, string]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>
                  <code>{value}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

function optionLabel(value: unknown) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return String(value);
}

/** Reads `camunda-bundle.lock.json` from a lock file or a bundle zip. */
async function readLock(file: File): Promise<Lock> {
  const data = new Uint8Array(await file.arrayBuffer());
  if (data[0] === 0x50 && data[1] === 0x4b) {
    const entry = bundleLib
      .unzip(data)
      .find((e: { name: string }) =>
        e.name.endsWith("/camunda-bundle.lock.json")
      );
    if (!entry) throw new Error("the zip has no camunda-bundle.lock.json");
    return JSON.parse(new TextDecoder().decode(entry.data));
  }
  return JSON.parse(new TextDecoder().decode(data));
}

function Regenerate({
  manifest,
  url,
  architectureUrl,
}: {
  manifest: Manifest;
  url: string;
  architectureUrl: string;
}) {
  const [earlier, setEarlier] = useState<{ lock?: Lock; error?: string }>();
  const regenerated = useMemo(() => {
    if (!earlier?.lock) return undefined;
    try {
      const recorded = download.choicesOfLock(earlier.lock);
      if ("refused" in recorded) return { refused: recorded.refused };
      const found = bundleLib.lookup(
        manifest,
        recorded.family,
        recorded.choices
      );
      return { ...recorded, found };
    } catch (error) {
      return { refused: [(error as Error).message] };
    }
  }, [earlier, manifest]);
  const name =
    regenerated && "found" in regenerated && "bundle" in regenerated.found
      ? regenerated.found.bundle
      : undefined;
  const newer = useLock(manifest, name, url);
  const comparison =
    earlier?.lock && newer?.lock
      ? download.compareLocks(earlier.lock, newer.lock)
      : undefined;
  const unmatched =
    regenerated &&
    "family" in regenerated &&
    regenerated.family === download.ECS
      ? download.ecsAnswers(regenerated.choices).unmatched
      : [];
  const reopen = useMemo(() => {
    if (!regenerated || !("family" in regenerated)) return undefined;
    const answers =
      regenerated.family === download.ECS
        ? download.ecsAnswers(regenerated.choices).answers
        : regenerated.choices;
    const choices: Record<string, string> = {};
    for (const [key, value] of Object.entries(answers)) {
      if (model.questionsById[key]) choices[key] = String(value);
    }
    return `${architectureUrl}${engine.searchWithChoices("", choices)}`;
  }, [regenerated, architectureUrl]);

  return (
    <details className={styles.details} data-guided-regenerate="">
      <summary>Update a bundle that you downloaded before</summary>
      <p>
        Every bundle records its choices and versions in{" "}
        <code>camunda-bundle.lock.json</code>. Choose that file, or the zip of
        the bundle, to generate the same choices from the current reference
        snapshot and see what changed. The file stays in your browser.
      </p>
      <p>
        <label htmlFor="guided-regenerate-file">
          Lock or zip of the earlier bundle
        </label>{" "}
        <input
          id="guided-regenerate-file"
          type="file"
          accept=".json,.zip,application/json,application/zip"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            try {
              const lock = await readLock(file);
              download.describeLock(lock);
              setEarlier({ lock });
            } catch (error) {
              setEarlier({
                error: `This is not the lock of a bundle: ${(error as Error).message}`,
              });
            }
          }}
        />
      </p>
      {earlier?.error && (
        <p role="alert" className={clsx("alert alert--danger", styles.notice)}>
          {earlier.error}
        </p>
      )}
      {regenerated && "refused" in regenerated && (
        <div
          role="alert"
          className={clsx("alert alert--warning", styles.notice)}
        >
          <ul>
            {regenerated.refused.map((r: string) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      {regenerated &&
        "found" in regenerated &&
        "refused" in regenerated.found && (
          <div
            role="alert"
            className={clsx("alert alert--warning", styles.notice)}
            data-guided-regenerate-result="refused"
          >
            The current reference snapshot has no bundle for the choices of{" "}
            <code>{earlier?.lock?.name}</code>:
            <ul>
              {regenerated.found.refused.map((r: string) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            {reopen && <Link to={reopen}>Open these choices</Link>} to pick a
            supported combination.
          </div>
        )}
      {comparison && name && regenerated && "family" in regenerated && (
        <div data-guided-regenerate-result="bundle">
          <p>
            <code>{comparison.name.before}</code> becomes{" "}
            <code>{comparison.name.after}</code>
            {comparison.name.before === comparison.name.after &&
            comparison.changed.length === 0 &&
            comparison.added.length === 0 &&
            comparison.removed.length === 0
              ? ": nothing changed."
              : `: ${comparison.changed.length} files changed, ${comparison.added.length} added, ${comparison.removed.length} removed, ${comparison.values.length} recorded values changed.`}
          </p>
          {comparison.values.length > 0 && (
            <details className={styles.details}>
              <summary>Recorded values that changed</summary>
              <table data-guided-regenerate-values="">
                <thead>
                  <tr>
                    <th scope="col">Value</th>
                    <th scope="col">Before</th>
                    <th scope="col">Now</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.values.map((v) => (
                    <tr key={v.path}>
                      <th scope="row">
                        <code>{v.path}</code>
                      </th>
                      <td>
                        <code>{v.before ?? "(none)"}</code>
                      </td>
                      <td>
                        <code>{v.after ?? "(none)"}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          )}
          {comparison.changed.length +
            comparison.added.length +
            comparison.removed.length >
            0 && (
            <details className={styles.details}>
              <summary>Files that changed</summary>
              <ul>
                {comparison.changed.map((p) => (
                  <li key={`c-${p}`}>Changed: {p}</li>
                ))}
                {comparison.added.map((p) => (
                  <li key={`a-${p}`}>Added: {p}</li>
                ))}
                {comparison.removed.map((p) => (
                  <li key={`r-${p}`}>Removed: {p}</li>
                ))}
              </ul>
            </details>
          )}
          <p>
            {unmatched.length > 0 &&
              `Find your architecture has no answer for ${unmatched.join(", ")}: Open these choices uses the default for it, but the download keeps the value of the lock. `}
            Keep the values you filled in and your Terraform state, copy them
            into the new bundle, review the changes, then follow{" "}
            <strong>Update</strong> in its <code>README.md</code>.
            {reopen && (
              <>
                {" "}
                <Link to={reopen}>Open these choices</Link> to change one first.
              </>
            )}
          </p>
          <DownloadButton
            manifest={manifest}
            family={regenerated.family}
            choices={regenerated.choices}
            url={url}
            id="guided-regenerate-download"
            label={`Download ${name}.zip`}
          />
        </div>
      )}
    </details>
  );
}

/**
 * The download section of Your architecture. Its children are the generated
 * description of the snapshot and its coverage, as text: shown collapsed, and
 * part of the Markdown export.
 */
export function BundleDownload({
  platformUrl,
  architectureUrl,
  children,
}: {
  platformUrl: string;
  architectureUrl: string;
  children?: React.ReactNode;
}) {
  const url = useBaseUrl(`/${download.SNAPSHOT_PATH}/${pin.name}/`);
  const snapshot = useSnapshot(url);
  const { resolution, loaded } = useGuided();
  const [options, setOptions] = useState<Record<string, unknown>>({});
  const manifest = snapshot.status === "ready" ? snapshot.manifest : undefined;
  const values = resolution.values as Record<string, string>;
  const req = useMemo(
    () => (manifest ? download.request(manifest, values, options) : undefined),
    [manifest, values, options]
  );
  const found =
    manifest && req ? download.resolveRequest(manifest, req) : undefined;
  const name = found && "bundle" in found ? found.bundle : undefined;
  const lock = useLock(manifest, name, url);
  const entry = name ? manifest.bundles[name] : undefined;
  const target = entry
    ? manifest.families[entry.family].targets[entry.target]
    : undefined;
  const support = entry ? manifest.families[entry.family].support : undefined;

  let body: React.ReactNode;
  if (!loaded || snapshot.status === "loading") {
    body = (
      <p role="status" data-guided-download-state="loading">
        Checking the reference snapshot…
      </p>
    );
  } else if (snapshot.status === "unavailable") {
    body = (
      <div
        className={clsx("alert alert--warning", styles.notice)}
        data-guided-download-state="unavailable"
      >
        <p>
          This site offers no bundle download: {snapshot.reasons.join(" ")} The
          reference architectures above link to their Terraform and procedures.
        </p>
      </div>
    );
  } else if (values.platform === undefined) {
    body = (
      <p data-guided-download-state="no-platform">
        Choose a platform on the <Link to={platformUrl}>Platform</Link> step to
        get the bundle of your architecture.
      </p>
    );
  } else if (found && "refused" in found) {
    body = (
      <div
        className={clsx("alert alert--info", styles.notice)}
        data-guided-download-state="refused"
      >
        <p>
          There is no bundle for your choices, so there is nothing to download.
          The reference snapshot gives these reasons:
        </p>
        <ul data-guided-download-reasons="">
          {found.refused.map((reason: string) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
        <p>
          Change a choice on the steps that the reasons name, or deploy from the
          reference architecture and its procedure.
        </p>
      </div>
    );
  } else if (name && entry && req) {
    const status =
      (download.STATUS_WORDS as Record<string, string>)[entry.status] ??
      entry.status;
    body = (
      <div
        data-guided-download-state="bundle"
        data-guided-download-bundle={name}
      >
        <p>
          <strong>{target?.title}</strong>: <code>{name}.zip</code>.{" "}
          {req.family === download.ECS
            ? "Terraform stages, their configuration, and a deploy script."
            : "The reference Terraform and procedure, the merged Helm values of each release with the component configuration (extraConfiguration), and a deploy script."}
        </p>
        <p data-guided-download-status={entry.status}>
          Support status: <strong>{status}</strong>.
          {support?.statement && <> {support.statement}</>}
        </p>
        {req.unread.length > 0 && (
          <div
            className={clsx("alert alert--warning", styles.notice)}
            data-guided-download-unread=""
          >
            <p>
              This bundle has no choice for these answers, so it deploys what
              its reference architecture deploys, whatever you answered. Your
              architecture above can differ from it:
            </p>
            <ul>
              {req.unread.map((u) => (
                <li key={u.question}>
                  {u.label} You answered: {u.answer}.
                </li>
              ))}
            </ul>
            {lock?.lock?.camunda?.images && (
              <p>
                It deploys these images:{" "}
                {Object.keys(lock.lock.camunda.images).map((image, index) => (
                  <React.Fragment key={image}>
                    {index > 0 && ", "}
                    <code>{image}</code>
                  </React.Fragment>
                ))}
                .
              </p>
            )}
          </div>
        )}
        {req.options.length > 0 && (
          <fieldset className={styles.bundleOptions}>
            <legend>Bundle options that no step asks</legend>
            {req.options.map((option) => (
              <p key={option.axis}>
                <label htmlFor={`guided-bundle-${option.axis}`}>
                  {option.description}
                </label>{" "}
                <select
                  id={`guided-bundle-${option.axis}`}
                  value={option.values.findIndex(
                    (v) => JSON.stringify(v) === JSON.stringify(option.value)
                  )}
                  onChange={(event) =>
                    setOptions({
                      ...options,
                      [option.axis]: option.values[Number(event.target.value)],
                    })
                  }
                >
                  {option.values.map((v, index) => (
                    <option key={String(v)} value={index}>
                      {optionLabel(v)}
                    </option>
                  ))}
                </select>
              </p>
            ))}
          </fieldset>
        )}
        <DownloadButton
          key={name}
          manifest={manifest}
          family={req.family}
          choices={req.choices}
          url={url}
          id="guided-download"
          label={`Download ${name}.zip`}
        />
        {lock?.lock && <LockDetails lock={lock.lock} />}
        {lock?.error && (
          <p
            role="alert"
            className={clsx("alert alert--danger", styles.notice)}
          >
            {lock.error}
          </p>
        )}
        <h4>Deploy, update, and destroy</h4>
        <p>
          Unzip the bundle and follow its <code>README.md</code>: fill in the
          placeholders, create the Secrets, then deploy with the script it
          names. To update, generate the bundle again with the same choices from
          a newer reference snapshot (below), compare the locks, and apply. To
          remove the deployment, follow <strong>Destroy</strong> in the README.
          Downloading creates nothing in your cloud account.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.download} data-guided-download="">
      {body}
      {manifest && (
        <Regenerate
          manifest={manifest}
          url={url}
          architectureUrl={architectureUrl}
        />
      )}
      {children && (
        <details className={styles.details}>
          <summary>Reference snapshot and bundle coverage, as text</summary>
          {children}
        </details>
      )}
    </div>
  );
}
