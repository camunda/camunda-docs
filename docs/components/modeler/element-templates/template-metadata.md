---
id: template-metadata
title: Template metadata
description: "Learn about template metadata fields like name, ID, description, keywords, versioning, and JSON schema compatibility."
---

The metadata of an element template contains important information about the template itself, such as its name, description, version, compatibility with different Camunda versions, and the schema that is used to validate the template.

## Validation: `$schema`

`$schema` is a required key-value pair and must be set.

The application uses the `$schema` property to ensure compatibility for a given element template. You can find [the latest supported versions here](https://www.npmjs.com/package/@camunda/zeebe-element-templates-json-schema).

The JSON schema versioning is backward-compatible, meaning that all versions including or below the current one are supported.

:::info
Camunda Hub only supports element templates pointing to the latest schema version: `https://unpkg.com/@camunda/zeebe-element-templates-json-schema/resources/schema.json`
:::

The Desktop Modeler ignores element templates defining a higher `$schema` version and logs a warning message.

For example, given the following `$schema` definition, the application takes `0.9.1` as the JSON schema version of the element template:

```json
{
  "$schema": "https://unpkg.com/@camunda/zeebe-element-templates-json-schema@0.9.1/resources/schema.json",
  ...
}
```

## Identification: `id` and `version`

- `id : String` is a required key and must be set.
- `version : Integer` is optional but Camunda strongly recommends setting it. When using the [Camunda Hub catalog](/components/hub/organization/manage-catalog/getting-started.md), the version is required.

The `id` key defines the identifier of the template.
If no `version` is set, templates with the same `id` are regarded as equal, independent of their other key-value pairs.
If `version` is set, the modeler treats templates with the same `id ` and `version` as identical, independent of their other key-value pairs.
Thus, if you plan to make any changes to your template and want to support [template evolution](https://github.com/bpmn-io/element-templates/blob/main/docs/LIFE_CYCLE.md#overview), maintain a `version` key-value pair on your template.
Templates with the same `id` and different `version` values offer an upgrade path.

```json
{
  "id": "sometemplate",
  "version": 1,
  ...
}
```

Once a template with a new `version` is available to users, the editor tooling suggests an upgrade, [preserving element configurations](https://github.com/bpmn-io/element-templates/blob/main/docs/LIFE_CYCLE.md#upgrade-behavior) on a best-effort basis. Only publish compatible changes as a new version, see [evolve element templates](./evolving-templates.md).

:::tip
Versioning is an important cornerstone of template evolution. Review the [upstream documentation](https://github.com/bpmn-io/element-templates/blob/main/docs/LIFE_CYCLE.md#overview) to understand the foundations of our upgrade mechanism and of the element template lifecycle.
:::

## Discoverability: `name`, `description`, `keywords`, `icon`, `documentationRef`, and `category`

- `name` is a required key and must be set.
- `description`, `keywords`, `icon`, `documentationRef`, and `category` are optional key-value pairs.

These keys define the user-facing metadata of the template. They help the template users to discover and understand the purpose of the template.
They are shown when selecting a template and when the template has been applied to an element.

- `name : String` defines the name of the template.
- `description : String` provides additional information about the template.
- `keywords : Array<String>` list of keywords that can help users find this template. Keywords are used for search and filtering but are not displayed in the UI.
- `icon : Object` defines the templates icon. The icon contents must be a valid [data](https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/Data_URIs) or HTTP(s) URL. We recommend using square icons as they are rendered at 18x18 pixels on the canvas and 32x32 pixels in the properties panel.
- `documentationRef : String` URL pointing to the template's documentation. It is shown in the properties panel.
- `category : Object` defines a category used to group templates in the element template selection list. If not defined, the template will be displayed in the **Templates** section.
  - `id : String` required key that defines the unique identifier of the category.
  - `name : String` required key that defines the name of the category that the template is shown in.

It is generally a good idea to provide a proper description of you template. This helps users to understand the purpose of the template and how to use it.
In case you require more space to explain the template, you can also provide a `documentationRef` pointing to a more detailed documentation page.
This is particularly useful for templates that require external dependencies, such as custom connector implementations.

Another good practice is to use a custom icon for your template. This helps users to quickly identify the template in the selection modal and in the properties panel.
If you use the Camunda Hub's element template editor, you can upload an image and Camunda Hub will take care of encoding it as a data URL.

```json
{
  ...,
  "name": "Template 1",
  "description": "some description",
  "keywords": [
    "search alias",
    "create action"
  ],
  "icon": {
    "contents": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22' fill='none'%3E%3Ccircle cx='11' cy='11' r='9' fill='black'/%3E%3Ctext x='6.9' y='14.9' fill='white' style='font-family: Arial; font-size: 10px;'%3EM%3C/text%3E%3C/svg%3E"
  },
  "documentationRef": "https://example.com/docs/template-1",
  "category": {
    "id": "custom-templates",
    "name": "Custom Templates"
  },
  ...
}
```

## Engine compatibility: `engines`

- `engines : Object` is an optional key-value pair.
  - `camunda : SemanticVersion` is an optional key to define compatibility with Camunda Orchestration Cluster Versions.
  - `camundaDesktopModeler : SemanticVersion` is an optional key to define compatibility with Desktop Modeler versions.
  - `camundaWebModeler : SemanticVersion` is an optional key to define compatibility with Camunda Hub versions.

Define [template compatibility](https://github.com/bpmn-io/element-templates/blob/main/docs/LIFE_CYCLE.md#compatibility) with execution platforms (Camunda Orchestration Cluster versions) and related components (such as Camunda Hub) using the `engines` key.

This key has a dictionary object as its value, where the execution platform names are the keys, and the [semantic version](https://semver.org/) ranges are the values.

For example, the following `engines` definition specifies that the template is compatible with Camunda 8.6 or higher.

```json
{
  ...,
  "engines": {
    "camunda": ">8.5"
  }
}
```

Compatibility is only validated if the platform version is provided by both the template and the modeler.
In the example below, the template is compatible with the specified versions of both Desktop and Camunda Hub, but it requires Camunda version 8.6 or higher for both:

```json
{
  ...,
  "engines": {
    "camunda": ">8.5",
    "camundaDesktopModeler": ">=5.30",
    "camundaWebModeler": "^8.5.5"
  }
}
```

You can also use this feature to explicitly specify a template's incompatibility with a platform. For instance, the following template is incompatible with all versions of Camunda Hub:

```json
{
  ...,
  "engines": {
    "camundaWebModeler": "0"
  }
}
```

If no `engines` are specified, a template is considered compatible with any execution platform version.

:::tip
Review the [upstream documentation](https://github.com/bpmn-io/element-templates/blob/main/docs/LIFE_CYCLE.md#overview) to learn more about template evolution and the template lifecycle.
:::

## Supported BPMN types: `appliesTo` and `elementType`

- `appliesTo` is a required key and must be set.
- `elementType` is an optional key that can be required under some circumstances, see below for more information.

These two key-value pairs define what BPMN types the template can be applied to (`appliesTo`) and whether the element is replaced with a different type when the template is applied (`elementType`).

- `appliesTo : Array<String>`: specifies the BPMN types the template can be applied to. The template will only be selectable for these types of elements in the modeler. Currently, element templates may be used on the following BPMN elements:
  - `bpmn:Activity` (including user tasks, service tasks, call activities, ad-hoc subprocesses, and others)
  - `bpmn:SequenceFlow` (for maintaining `condition`)
  - `bpmn:Process`
  - `bpmn:Event`
- `elementType : Object`: If you configure `elementType` on a template, the element is replaced with the specified type when a user applies the template.
  - `value : String`: Is a required key. The BPMN element is changed to this type the template is applied.
  - `eventDefinition: String`: This key is used when templating an event. It can be ignored when templating any other element type. Supported values are:
    - `"bpmn:MessageEventDefinition"` use this value when you template a message event.
    - `"bpmn:SignalEventDefinition"` use this value when you template a signal event.
    - `"bpmn:TimerEventDefinition"` use this value when you template a timer event.

Some properties require a specific BPMN type, and thus a specific value for `elementType`, to work correctly.
For example, if the template sets `zeebe:calledDecision` on an element and `appliesTo` is set to `bpmn:Task`, the `elementType` must be set to `bpmn:BusinessRuleTask`.
These constraints are checked based on the [element template schema](./template-metadata.md#validation-schema) by your editor (if it supports JSON schema) and by the modeler when it loads the templates.

```json
{
  ...,
  "appliesTo": [
    "bpmn:Task"
  ],
  "elementType": {
    "value": "bpmn:ServiceTask"
  }
}
```

## Grouping properties: `groups`

- `groups` is an optional key.

You can define `groups` to organize custom fields into. The fields will be shown in their assigned group in the properties panel.
You can also specify whether a group is expanded or collapsed by default. This helps you to highlight important fields and to reduce visual clutter.

Groups can have the following attributes:

- `id : String`: Unique identifier of the group
- `label : String`: Label of the group
- `tooltip : String`: Tooltip for the group (optional)
- `openByDefault : Boolean`: Whether the group will be expanded in the properties panel (optional, default: `false`)

A property can be assigned to a group by setting the [`group` key](./template-properties.md#grouping-fields-group) to the group's `id` value.

```json
{
  ...,
  "groups": [
    {
      "id": "definition",
      "label": "Task definition",
      "openByDefault": true
    },
    {
      "id": "request",
      "label": "Request payload"
    },
    {
      "id": "result",
      "label": "Result mapping"
    },
    {
      "id": "authentication",
      "label": "Authentication",
      "tooltip": "Optional authentication settings"
    }
  ],
  "properties": [
    ...
  ]
}
```

## Predefined configurations: `steps` and `presets`

- `steps` is an optional key.
- `presets` is an optional key.

Use `steps` and `presets` to offer several predefined configurations within a single template. A preset is a named set of property values, and `steps` define the menu users navigate to choose one. This is useful for templates that bundle multiple operations, such as a connector that can create an issue, list issues, or create a branch.

When a template defines `steps`, applying the template opens a nested menu built from those steps instead of applying the template directly. Choosing a final step applies the template together with the property values of its referenced preset. While searching, the final steps surface directly so users can pick an operation without navigating the menu.

Search matches a step by its `name`, `description`, and `keywords`, combined with those of its parent steps and of the template itself. Use `keywords` on a step to add the terms users search for when they think of the action rather than the product, such as `upload object` for a file storage operation.

### Defining presets with `presets`

A preset is a reusable set of property values applied on top of the template's defaults. Leaf steps reference presets through `presetId`.

- `presets : Array<Object>` defines the available presets. Each preset has the following attributes:
  - `id : String` is a required key that uniquely identifies the preset. It is referenced by a step's `presetId`.
  - `properties : Object` is a required key that maps template property names to the values applied when the preset is selected. These values are applied on top of the template's default property values.

### Defining the menu with `steps`

`steps` define a hierarchical menu shown when the template is applied. A step is either a category or a final choice:

- A category step has nested `steps` and groups other steps. Selecting it navigates into its child steps.
- A leaf step references a preset through `presetId` and applies that preset when selected.

A step must define either `steps` or `presetId`, but not both.

- `steps : Array<Object>` defines the menu. Each step has the following attributes:
  - `name : String` is a required key that defines the step's label in the menu.
  - `description : String` is an optional key shown alongside the name.
  - `keywords : Array<String>` is an optional key listing extra terms used to match the step in search.
  - `steps : Array<Object>` is the list of nested child steps. Defining this key marks the step as a category.
  - `presetId : String` references a preset by its `id`. Defining this key marks the step as a leaf.

The following example defines a connector template with two categories, each containing two operations that map to a preset:

```json
{
  ...,
  "steps": [
    {
      "name": "Issues",
      "description": "Manage GitHub issues",
      "steps": [
        {
          "name": "Create Issue",
          "description": "Create a new issue",
          "keywords": ["create issue", "open ticket"],
          "presetId": "createIssue"
        },
        {
          "name": "List Issues",
          "description": "List issues in a repository",
          "keywords": ["list issues", "get issues"],
          "presetId": "listIssues"
        }
      ]
    },
    {
      "name": "Branches",
      "description": "Manage GitHub branches",
      "steps": [
        {
          "name": "List Branches",
          "keywords": ["list branches", "get branches"],
          "presetId": "listBranches"
        }
      ]
    }
  ],
  "presets": [
    {
      "id": "createIssue",
      "properties": {
        "operationGroup": "issues",
        "issueOperationType": "createIssue"
      }
    },
    {
      "id": "listIssues",
      "properties": {
        "operationGroup": "issues",
        "issueOperationType": "listIssues"
      }
    },
    {
      "id": "listBranches",
      "properties": {
        "operationGroup": "branches",
        "branchOperationType": "listBranches"
      }
    }
  ]
}
```

## Embedding configurations: `configurationTemplates`

- `configurationTemplates` is an optional key.

An element template embeds the configuration template definitions referenced by its [`Configuration` properties](./template-properties.md#configuration-input-type) under the top-level `configurationTemplates` key. Each entry defines a configuration template that a `Configuration` property can lock to through its `configurationTemplate` key.

- `configurationTemplates : Array<Object>` lists the embedded configuration templates. Each entry has the following attributes:
  - `id : String` is a required key that uniquely identifies the configuration template. It is referenced by a property's `configurationTemplate`.
  - `name : String` is a required key that defines the configuration template's display name.
  - `version : Integer` is a required key that defines the configuration template's version.
  - `kind : String` is a required key that identifies the kind of configuration, for example `CREDENTIAL`. It determines how the configuration is interpreted and where it can be used. For a worked example of a `CREDENTIAL` template, see [create a credential template](/components/connectors/custom-built-connectors/credential-templates.md).
  - `properties : Array<Object>` is a required key that defines the [properties](./template-properties.md) making up a configuration. Each property defines one field of the configuration's stored value; its `binding` names that field.

```json
{
  ...,
  "configurationTemplates": [
    {
      "id": "io.camunda.examples:connection:1",
      "name": "Connection",
      "version": 1,
      "kind": "CREDENTIAL",
      "properties": [
        {
          "id": "connectionProperty",
          "label": "Connection property",
          "type": "String",
          "binding": { "type": "property", "name": "connectionProperty" }
        }
      ]
    }
  ]
}
```

## Deprecating a template: `deprecated`

- `deprecated` is an optional key.

Use `deprecated` to mark a [template as deprecated](https://github.com/bpmn-io/element-templates/blob/main/docs/LIFE_CYCLE.md#deprecation), for example when you [ship breaking changes as a different template](./evolving-templates.md#publish-breaking-changes-as-a-different-template).

:::info
By deprecating an element template, you prevent its _future use_. Users will no longer see the template when choosing a template, changing an element's type, or creating a new element. Existing uses continue to work, with a deprecation hint shown in the modeler UI.
:::

The `deprecated` property can be an object or a boolean. If an object, it has the following attributes:

- `message: String`: A message to display to the user
- `documentationRef : String`: A link to documentation, i.e., to describe upgrade migration procedures

This information allows users to make sense of the deprecation and understand how to migrate to an undeprecated template:

```json
{
  ...,
  "deprecated": {
    "message": "Migrate to My Other Custom Task",
    "documentationRef": "https://localhost/migrate-to-other"
  },
  ...
}
```

When `deprecated` is a boolean (`true`), a deprecation hint appears in the properties panel without further help for the user:

```json
{
  ...,
  "deprecated": true,
  ...
}
```

:::tip
Review the [upstream documentation](https://github.com/bpmn-io/element-templates/blob/main/docs/LIFE_CYCLE.md#overview) to learn more about template evolution and the template lifecycle.
:::

## Guiding updates and migrations: `updatePaths`

- `updatePaths` is an optional key.

Use `updatePaths` to guide elements to the latest version of your template, when you [evolve it](./evolving-templates.md). A path describes what changed and, with hints, moves user input to new bindings.

`updatePaths` is a list of paths, oldest first. Each path is either:

- An _update_, within this template. It applies to elements on a version below its `beforeVersion`. Use it to keep an update compatible, for example when you rename a binding.
- A _migration_, from a different template. It applies to elements that use the template identified by its `templateId`, and the modeler offers it to their users.

Each path requires `beforeVersion` or `templateId`; all other attributes are optional:

- `beforeVersion : Number`: Updates only. The path applies to elements on a version of this template below it.
- `templateId : String`: Migrations only. The `id` of the template to migrate from.
- `message : String`: Migrations only. Text shown where the migration is offered.
- `changes : String`: What changed, and what users need to check or do, as Markdown. Applications may show it before users update or migrate.
- `hints : Array<Object>`: Values to move. Each hint moves the value of the `from` binding to the `to` binding:
  - `from : Object`: The binding to read the value from.
  - `to : Object`: The binding to move the value to. It must be a non-`Hidden` property of this template; otherwise, the value is not moved.
  - `values : Object`: Maps values, for example `{ "GET": "get" }`. Values that are not listed move unchanged, unless `*` maps them. Empty values are not moved. To set a value that depends on a choice, map the binding that holds the choice: for example, map `provider.type` to the new binding with `{ "openai": "completions", "*": "messages" }`.

```json
{
  ...,
  "id": "my.other.custom.task",
  "version": 2,
  "updatePaths": [
    {
      "templateId": "my.custom.task",
      "message": "Migrate to My Other Custom Task to use the new API.",
      "changes": "- URL is now called endpoint.\n- HTTP methods are lower case.",
      "hints": [
        {
          "from": { "type": "zeebe:input", "name": "url" },
          "to": { "type": "zeebe:input", "name": "endpoint" }
        },
        {
          "from": { "type": "zeebe:taskHeader", "key": "method" },
          "to": { "type": "zeebe:taskHeader", "key": "method" },
          "values": { "GET": "get", "POST": "post", "*": "post" }
        }
      ]
    },
    {
      "beforeVersion": 2,
      "changes": "- Timeout is now called request timeout.",
      "hints": [
        {
          "from": { "type": "zeebe:input", "name": "timeout" },
          "to": { "type": "zeebe:input", "name": "requestTimeout" }
        }
      ]
    }
  ]
}
```

In this example, a migrating element with method `GET` gets `get`, and any other method, such as `PUT`, gets `post`.

Follow these rules when you author update paths:

- When you publish a new version, append its paths, and keep the previous ones. The latest version carries all paths that older elements need.
- Write a migration against the latest version of the template users migrate from, and against the version of your template you add it in. Elements on older versions of the other template are updated along its own paths first.
- Migrations do not chain: if your template migrates from `B`, and `B` migrates from `A`, declare a migration from `A`, too, to migrate elements on `A` directly.
- Once other templates migrate from your template, keep the bindings they read.
- Values move as stored, for example as [FEEL](./template-properties.md#adding-feel-editor-support-feel). To move a value to a binding that stores it differently, map it, for example `{ "=true": true, "=false": false }`.
