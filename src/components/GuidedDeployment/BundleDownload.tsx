/**
 * The download of Find your architecture: a link to the zip of the reader's
 * choices among the assets of the pinned reference release, with its
 * SHA-256, its support status, and the commands that check the zip and its
 * provenance. The docs host no bundle and assemble none: the build serves
 * only the release's docs manifest, verified against the pin (`release.js`).
 *
 * Nothing here accepts or refuses a choice set: the manifest does
 * (`download.js`, `manifest.js`). A manifest that doesn't match the pin, or
 * that names a download outside the pinned release, offers no download, with
 * the reason.
 */
import React, { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import engine from "./engine";
import model from "./model";
import manifestLib from "./manifest";
import download from "./download";
import pin from "./release.pin.json";
import { useGuided } from "./store";
import styles from "./styles.module.css";

type Manifest = any;
type Lock = any;
type Offer = ReturnType<typeof download.offerOf>;

type ManifestState =
  | { status: "loading" }
  | { status: "unavailable"; reasons: string[] }
  | { status: "ready"; manifest: Manifest };

/** The docs manifest of the pinned release, checked against the pin. */
function useManifest(url: string): ManifestState {
  const [state, setState] = useState<ManifestState>({ status: "loading" });
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!globalThis.crypto?.subtle) {
        throw new Error(
          "checking the manifest needs Web Crypto, which browsers offer only on HTTPS pages."
        );
      }
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(
          pin.release
            ? `this site serves no manifest of release ${pin.release.tag} (HTTP ${response.status}).`
            : "no release of the reference architectures is pinned in these docs yet."
        );
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length !== pin.manifest.size) {
        throw new Error(
          `the manifest has ${bytes.length} bytes, the pin says ${pin.manifest.size}.`
        );
      }
      const manifest = await manifestLib.loadManifest(
        bytes,
        pin.manifest.sha256
      );
      const problems = download.compatibility(manifest, pin as any);
      return problems.length > 0
        ? ({ status: "unavailable", reasons: problems } as ManifestState)
        : ({ status: "ready", manifest } as ManifestState);
    })()
      .catch((error: Error): ManifestState => ({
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

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
}

/**
 * The link to a bundle's release asset with its SHA-256 and checks, or,
 * without a release, the bundle's name and why there is nothing to download.
 */
function OfferLink({ offer, id }: { offer: Offer; id: string }) {
  if (!offer.url || !offer.release) {
    return (
      <p
        className={clsx("alert alert--info", styles.notice)}
        data-guided-download-unpublished=""
      >
        No release of the reference architectures is pinned in these docs yet,
        so there is nothing to download. Once a release is pinned, this section
        links <code>{offer.file}</code> among its assets.
      </p>
    );
  }
  return (
    <>
      <p>
        <a
          id={id}
          className="button button--primary"
          href={offer.url}
          rel="noopener noreferrer"
          data-guided-action="download"
        >
          Download {offer.file}
        </a>
      </p>
      <ul data-guided-download-asset="">
        <li>
          Release:{" "}
          <a href={offer.release.url} rel="noopener noreferrer">
            <code>{offer.release.tag}</code>
          </a>{" "}
          of camunda-deployment-references. The link names the release by its
          tag, so it always gets the same zip.
        </li>
        <li>
          SHA-256:{" "}
          <code data-guided-download-sha256={offer.sha256}>{offer.sha256}</code>{" "}
          ({formatSize(offer.size)}, {offer.size} bytes)
        </li>
      </ul>
      <details className={styles.details} data-guided-download-verify="">
        <summary>Check the zip and its provenance before you use it</summary>
        <p>
          Compare the SHA-256 of the file you downloaded with the one above (on
          macOS, <code>shasum -a 256</code>). Then check with the{" "}
          <a href="https://cli.github.com/" rel="noopener noreferrer">
            GitHub CLI
          </a>{" "}
          that the release workflow of camunda-deployment-references built it
          from the tag: GitHub artifact attestations, signed through Sigstore.
          Don't deploy a zip that fails either check.
        </p>
        <pre>
          <code>{offer.verify.join("\n")}</code>
        </pre>
      </details>
    </>
  );
}

function optionLabel(value: unknown) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return String(value);
}

/** Reads `camunda-bundle.lock.json`. */
async function readLock(file: File): Promise<Lock> {
  const lock = JSON.parse(await file.text());
  download.familyOfLock(lock);
  return lock;
}

function Regenerate({
  manifest,
  architectureUrl,
}: {
  manifest: Manifest;
  architectureUrl: string;
}) {
  const [earlier, setEarlier] = useState<{ lock?: Lock; error?: string }>();
  const regenerated = useMemo(() => {
    if (!earlier?.lock) return undefined;
    try {
      const recorded = download.choicesOfLock(earlier.lock);
      if ("refused" in recorded) return { refused: recorded.refused };
      const found = manifestLib.lookup(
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
        <code>camunda-bundle.lock.json</code>. Choose that file to find the
        bundle of the same choices in the pinned release. The file stays in your
        browser.
      </p>
      <p>
        <label htmlFor="guided-regenerate-file">
          Lock of the earlier bundle
        </label>{" "}
        <input
          id="guided-regenerate-file"
          type="file"
          accept=".json,application/json"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            try {
              setEarlier({ lock: await readLock(file) });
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
            The pinned release has no bundle for the choices of{" "}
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
      {name && regenerated && "family" in regenerated && (
        <div data-guided-regenerate-result="bundle">
          <p>
            <code>{earlier?.lock?.name}</code> becomes <code>{name}</code>
            {earlier?.lock?.name === name
              ? ": the same choices give a bundle of the same name. Its versions can still differ."
              : "."}
          </p>
          <p>
            {unmatched.length > 0 &&
              `Find your architecture has no answer for ${unmatched.join(", ")}: Open these choices uses the default for it, but the bundle below keeps the value of the lock. `}
            Download it, compare its <code>camunda-bundle.lock.json</code> and
            files with the earlier bundle (for example,{" "}
            <code>diff -r earlier/ new/</code>), copy the values you filled in
            and your Terraform state into it, then follow{" "}
            <strong>Update</strong> in its <code>README.md</code>.
            {reopen && (
              <>
                {" "}
                <Link to={reopen}>Open these choices</Link> to change one first.
              </>
            )}
          </p>
          <OfferLink
            offer={download.offerOf(manifest, name)}
            id="guided-regenerate-download"
          />
        </div>
      )}
    </details>
  );
}

/** The download section of Your architecture. */
export function BundleDownload({
  platformUrl,
  architectureUrl,
  docUrl,
}: {
  platformUrl: string;
  architectureUrl: string;
  docUrl: (href: string) => string;
}) {
  const url = useBaseUrl(`/${download.RELEASE_PATH}/${pin.name}/manifest.json`);
  const state = useManifest(url);
  const { resolution, loaded } = useGuided();
  const [options, setOptions] = useState<Record<string, unknown>>({});
  const manifest = state.status === "ready" ? state.manifest : undefined;
  const values = resolution.values as Record<string, string>;
  const req = useMemo(
    () => (manifest ? download.request(manifest, values, options) : undefined),
    [manifest, values, options]
  );
  const found =
    manifest && req ? download.resolveRequest(manifest, req) : undefined;
  const name = found && "bundle" in found ? found.bundle : undefined;
  const entry = name ? manifest.bundles[name] : undefined;
  const target = entry
    ? manifest.families[entry.family].targets[entry.target]
    : undefined;
  const family = entry ? manifest.families[entry.family] : undefined;
  // An architecture with a guide and no bundle yet: no lookup, no refusal.
  const guide = loaded ? download.guideOnly(values) : undefined;

  let body: React.ReactNode;
  if (guide) {
    body = (
      <p data-guided-download-state="guide">
        There is no download for this architecture yet. Follow its guide:{" "}
        <Link to={docUrl(guide.href)}>{guide.label}</Link>.
      </p>
    );
  } else if (!loaded || state.status === "loading") {
    body = (
      <p role="status" data-guided-download-state="loading">
        Checking the reference release…
      </p>
    );
  } else if (state.status === "unavailable") {
    body = (
      <div
        className={clsx("alert alert--warning", styles.notice)}
        data-guided-download-state="unavailable"
      >
        <p>
          This site offers no bundle download: {state.reasons.join(" ")} The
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
          The reference release gives these reasons:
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
    const offer = download.offerOf(manifest, name);
    const status =
      (download.STATUS_WORDS as Record<string, string>)[entry.status] ??
      entry.status;
    const images = Object.keys(family?.camunda?.images ?? {});
    body = (
      <div
        data-guided-download-state={offer.url ? "bundle" : "unpublished"}
        data-guided-download-bundle={name}
      >
        <p>
          <strong>{target?.title}</strong>: <code>{offer.file}</code>.{" "}
          {req.family === download.ECS
            ? "Terraform stages, their configuration, and a deploy script."
            : "The reference Terraform and procedure, the merged Helm values of each release with the component configuration (extraConfiguration), and a deploy script."}
        </p>
        <p data-guided-download-status={entry.status}>
          Support status: <strong>{status}</strong>.
          {family?.support?.statement && <> {family.support.statement}</>}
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
            {images.length > 0 && (
              <p>
                It deploys these images:{" "}
                {images.map((image, index) => (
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
        <OfferLink key={name} offer={offer} id="guided-download" />
        <h4>Deploy, update, and destroy</h4>
        <p>
          Unzip the bundle and follow its <code>README.md</code>: fill in the
          placeholders, create the Secrets it names, then deploy with the script
          it names. The bundle holds no credentials. To update, find the bundle
          of the same choices in a newer release (below), compare the locks, and
          apply. To remove the deployment, follow <strong>Destroy</strong> in
          the README. Downloading creates nothing in your cloud account.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.download} data-guided-download="">
      {body}
      {manifest && (
        <Regenerate manifest={manifest} architectureUrl={architectureUrl} />
      )}
    </div>
  );
}
