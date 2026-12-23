# Interactive API Explorers

The docs include an interactive explorer for some of the Camunda APIs. These explorers are generated with [a Docusaurus plugin](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/), based on an OpenAPI specification file.

Each explorer is configured in `docusaurus.config.js` ([example](https://github.com/camunda/camunda-docs/blob/708bc4dbc6a8a2aeae324ab86ff4e59cc74c59fa/docusaurus.config.js#L193-L219)). All API explorers are generated directly into the main docs instance.

The configuration can include multiple versions. The Next version docs are generated based on the spec located in the root `api/[apiName]` folder. Each numbered version's documentation is generated based on a spec located in the corresponding `api/[apiName]/[version]` folder.

As minor versions are released, the docs for the Next version are copied into the new "current" version of the docs. The docs team will adjust the configuration to also support documentation generation for this new version.

## Source files

The source for each API's instance lives in an identifying folder within the `/api` folder. Following is a description of the contents of these folders.

- `/api/[apiName]/`: Home to the API Explorer source/configuration.
- `/api/[apiName]/[apiName]-openapi.yaml`: OpenAPI spec for vNext of the API.
- `/api/[apiName]/generation-strategy.js`: A JavaScript file that describes custom steps required to standardize this API's explorer.
  See `api/generate-api-docs` for details on how this file is used during the generation process.
- `/api/[apiName]/[version]/[apiName]-openapi.yaml`: OpenAPI spec for version `[version]` of the API.

## Updating an OpenAPI spec

### Automatic sync

Three sync workflows copy the OpenAPI specs from the product repositories, regenerate the API docs, and open a pull request with the changes.

| Workflow                                                                                                                       | API names                                                                  | Spec source                                                                                                                                                                                                                                                                                  | Schedule               |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| [Sync Camunda REST API](https://github.com/camunda/camunda-docs/actions/workflows/sync-rest-api-docs.yaml)                     | `camunda`                                                                  | [`zeebe/gateway-protocol/src/main/proto/v2`](https://github.com/camunda/camunda/tree/main/zeebe/gateway-protocol/src/main/proto/v2) in `camunda/camunda`                                                                                                                                     | Thursdays at 15:00 UTC |
| [Sync Camunda cluster management API](https://github.com/camunda/camunda-docs/actions/workflows/sync-management-api-docs.yaml) | `cluster`, `clusterexporters`, `clusterupgradereadiness`, `clusterbackups` | [`dist/src/main/resources/api`](https://github.com/camunda/camunda/tree/main/dist/src/main/resources/api) and [`zeebe/dynamic-config/openapi/src/main/resources/api`](https://github.com/camunda/camunda/tree/main/zeebe/dynamic-config/openapi/src/main/resources/api) in `camunda/camunda` | Thursdays at 15:30 UTC |
| [Sync Camunda Hub REST API](https://github.com/camunda/camunda-docs/actions/workflows/sync-hub-rest-api-docs.yaml)             | `hubsm`, `hubsaas`                                                         | The Camunda Hub repository, which is private                                                                                                                                                                                                                                                 | Every day at 15:00 UTC |

An API name is the name that you pass to `npm run api:generate`.

To sync before the next scheduled run, open the workflow and click **Run workflow**.

#### What a sync run does

Each sync run goes through these steps:

1. It selects the branch of the product repository for the next version. This is `main`. If the product repository already has a maintenance branch for the next minor version, for example `stable/8.11`, the run uses that branch instead. The run takes the next minor version from the highest release tag of this repository.
2. It copies the spec files into the spec folder of the next version, and runs `npm run api:generate:<apiName>`.
3. For each version in `versions.json`, it copies the spec files from the maintenance branch of that version into the spec folder of that version, and runs `npm run api:generate -- <apiName> <version>`. The Hub SaaS docs are an exception: they always come from `main`. See [How the Hub workflow differs](#how-the-hub-workflow-differs).
4. It stages all changes and runs `lint-staged`, which formats the files with Prettier. If no change is left, the run ends here.
5. It opens a pull request against `main`. The pull request has the `deploy` label and requests a review from `@camunda/tech-writers`.

If a job fails, the `notify-failure` job sends a message to Slack.

The following table shows the spec folders and the pull request of each workflow:

| API names                                                                  | Spec folder of the next version | Spec folder of a released version | Pull request title                  | Pull request branch         |
| -------------------------------------------------------------------------- | ------------------------------- | --------------------------------- | ----------------------------------- | --------------------------- |
| `camunda`                                                                  | `api/camunda/v2`                | `api/camunda/version-<version>`   | `Update camunda REST API doc`       | `update-rest-doc`           |
| `cluster`, `clusterexporters`, `clusterupgradereadiness`, `clusterbackups` | `api/cluster`                   | `api/cluster/version-<version>`   | `Update cluster management API doc` | `update-management-api-doc` |
| `hubsm`                                                                    | `api/hubsm/v2`                  | `api/hubsm/version-<version>`     | `Update Camunda Hub REST API docs`  | `update-hub-rest-doc`       |
| `hubsaas`                                                                  | `api/hubsaas/v2`                | `api/hubsaas/version-<version>`   | `Update Camunda Hub REST API docs`  | `update-hub-rest-doc`       |

#### Check why a released version isn't synced

A sync run skips a released version without an error. To find the cause, search the log of the run for these lines:

| Log line                                                                                                                                                    | Cause                                                                                                                                                         | Fix                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `No version directory for <version>, skipping...`                                                                                                           | The spec folder `api/<apiName>/version-<version>` doesn't exist.                                                                                              | Create the folder, and copy the spec files of that version into it.                                        |
| `No stable branch for version <version>, skipping...` or `No maintenance branch for version <version>, skipping...`                                         | The product repository has no maintenance branch for the version.                                                                                             | No action. The run syncs the version when the branch exists.                                               |
| `Spec directory not found for version <version> at expected path, skipping...` or `Spec file not found for version <version> at expected path, skipping...` | The maintenance branch doesn't have the spec at the path that the workflow uses.                                                                              | Correct the path of the spec in the workflow file.                                                         |
| `No config found for API <apiName> version <version>. Check docusaurus.config.js.`                                                                          | The `versions` object of the API in `docusaurus.config.js` has no entry for the version. The run updates the spec files, but it doesn't regenerate the pages. | Add the entry. For the steps, see [Create new version](./release-procedure.md#create-new-version), step 7. |

#### How the Hub workflow differs

The Hub workflow generates two APIs from one spec, so it works differently in these points:

- Two jobs run in parallel. The `sync-sm` job generates the Self-Managed docs, and the `sync-saas` job generates the SaaS docs. A third job, `create-pr`, collects their results and opens the pull request.
- Both jobs take the spec from the same folder of the Hub repository. The generation keeps an operation if it has no `x-availability` property, or if the value of the property matches the job: `sm` or `saas`.
- The `sync-saas` job always uses `main` of the Hub repository, for the next version and for each released version. SaaS isn't versioned like Self-Managed, so SaaS users get the changes on `main`, whichever docs version they read. For a released version, only the `sync-sm` job uses the maintenance branch of that version.
- The `sync-sm` job skips a released version only if the maintenance branch of that version doesn't exist in the Hub repository. If the check of the branch fails, for example because of a login problem, the job stops with the error `The check of the branch <branch> in camunda/camunda-hub failed.`
- The `create-pr` job removes the synced spec files and the generated docs of both APIs before it adds the results of the two jobs. As a result, files that were removed or renamed in the Hub repository are also removed here. The job stops if the results don't contain the generated docs.
- The `create-pr` job updates the versioned sidebars, because a released version has one sidebar file for both APIs.
- The Hub repository is private. The jobs read it with a token of the `camunda-docs-pr-automation` GitHub App.

### How the sidebars are updated

The sidebar of the next version always matches the generated pages, because `sidebars.js` loads the `sidebar.ts` file that the generation writes into the output folder of each API.

A released version has a static sidebar file, `versioned_sidebars/version-<version>-sidebars.json`. If `npm run api:generate` generates the docs of a released version, it also replaces the section of this file that lists the pages of the API with the content of the generated `sidebar.ts`. The `api/sync-versioned-sidebar.js` script does this.

The script stops with an error in these cases:

| Error message                                                                                      | Cause                                                                                   | Fix                                                                                        |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `No section lists pages from "<folder>". Add the section by hand first.`                           | The sidebar file of the version has no section for the API.                             | Add a section with one page of the API to the sidebar file. Then generate the docs again.  |
| `<number> sections list pages from "<folder>". Expected one.`                                      | More than one list in the sidebar file contains only pages of the API.                  | Move the pages of the API into one list in the sidebar file. Then generate the docs again. |
| `<file> lists "<page>", which isn't a page of "<folder>". Generate the docs of this folder again.` | The `sidebar.ts` file in the output folder was generated for another folder or version. | Generate the docs of the output folder again.                                              |

### Regenerate the docs for the Next version of any API

1. Replace the OpenAPI spec file at `/api/[apiName]/[apiName]-openapi.yaml`.
2. Regenerate the docs with this command:
   `npm run api:generate:[apiName]`
3. Commit the changes, and open a PR.

### Regenerate the docs for a numbered version of any API

1. Replace the OpenAPI spec file at `/api/[apiName]/[version]/[apiName]-openapi.yaml`.
2. Regenerate the docs with this command:
   `npm run api:generate -- [apiName] [version]`
   For the cluster management API, run the command once for each of its API names: `cluster`, `clusterexporters`, `clusterupgradereadiness`, and `clusterbackups`.
3. Review the changes in `versioned_sidebars/version-[version]-sidebars.json`. The command updates the section of the API in this file. For details, see [How the sidebars are updated](#how-the-sidebars-are-updated).
4. Commit the changes, and open a PR.

### Add a sync workflow for another API

To sync the spec of another API automatically, add a workflow that follows the existing ones:

1. Check that `npm run api:generate:<apiName>` generates the docs of the API from the spec in `api/<apiName>`. The command needs the following items:
   - A configuration of the API in `docusaurus.config.js`
   - A `generation-strategy.js` file in `api/<apiName>`
   - An entry in the `apiStrategies` object of `api/generate-api-docs.js`
   - An `api:generate:<apiName>` script in `package.json`
2. Copy one of the existing workflows to a new file in `.github/workflows`:
   - If the spec is in a public repository, copy `sync-management-api-docs.yaml`.
   - If the spec is in a private repository, or if the workflow generates more than one API in parallel jobs, copy `sync-hub-rest-api-docs.yaml`.
3. Change the following parts of the copy:

   | Part                                        | Change                                                                                            |
   | ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
   | `name` and `cron`                           | The name of the workflow and its schedule.                                                        |
   | Steps that check out the product repository | The repository, the path of the spec, and the names of the maintenance branches.                  |
   | Steps that sync the specs                   | The spec folders, the names of the spec files, and the `npm run api:generate` commands.           |
   | `Create Pull Request` step                  | The title, the description, the commit message, and the branch. Each workflow has its own branch. |

4. Keep the loop over `versions.json`, the `Check for changes` step, and the `notify-failure` job.
5. For each released version that the workflow syncs, create the spec folder `api/<apiName>/version-<version>`, and add the version to the configuration of the API in `docusaurus.config.js`.
6. Add the name of the API's folder in `api/` to the `SYNCED_APIS` list in `hacks/cutNewVersions.sh`. For example, the four cluster management API names share the folder `cluster`. The script then creates the spec folder of each new docs version.
7. Add the workflow to the tables in [Automatic sync](#automatic-sync).

## Code languages

Code languages in the interactive API Explorers are configured [in the `docusaurus.config.js`](https://github.com/camunda/camunda-docs/blob/511cf0c26b93bb3076834d87a216609bd8f28548/docusaurus.config.js#L274).

The current languages have been chosen based on the popularity of existing clients. If you'd like to request a change to the currently included languages, please open an issue or reach out to the Developer Experience team.
