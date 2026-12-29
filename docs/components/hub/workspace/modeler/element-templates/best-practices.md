---
id: best-practices
title: Best practices for custom-built element templates
description: Learn the best practices for creating and managing custom-built element templates in Camunda Hub.
---

When creating custom-built element templates, consider the following best practices to ensure they are effective, user-friendly, and maintainable.

:::note
Connector templates are a specific type of [element template](/components/concepts/element-templates.md).
:::

## Naming, description, and icon

### Sentence case

Use sentence case when naming element and connector templates.

For example:

- ❌ GitHub Webhook Intermediate Catch Event connector
- ✅ GitHub webhook intermediate catch event connector

### Choosing a name

Choose a clear, easily understandable name. Include the brand name if the template connects to a service or tool; otherwise, describe its main feature.
The template's name and description appear in the element template list and properties panel.

### Description

Keep descriptions brief and clear. Explain what the template does and why it’s helpful in a couple of lines. Avoid technical jargon or complex language.

## Icon

- **Prefer SVG format:** Use SVG files for icons, as they are scalable without losing quality. If an SVG icon isn't available, PNG or JPEG format is acceptable, but may not display well.
- **Size:** You can upload an image file with a maximum size of **8 KB**. If you need to use a PNG or JPEG icon, ensure it is **512x512** pixels. Icons appear as **18x18** pixels in the element on the modeling canvas, and as **32x32** pixels in the properties panel.
- **Check for official logo:** If the template connects to a service or tool, look for an official logo on the service's or tool's website.
- **License compliance:** Ensure icons have the appropriate license (Public Domain CC0 or Creative Commons CC BY) for commercial use.

## Properties panel UI

The element template defines interaction methods, visible and hidden entries, and mandatory fields, which are reflected in the properties panel UI. Follow these guidelines for a consistent user experience.

### Property naming

- Use readable property names instead of technical identifiers.
- Use sentence case.
- Align operation or property IDs with Java method naming conventions (IDs are referenced in the template code, not displayed).

Example:

- ID aligned with Java method: `addQueueItem`
- Label:
  - ✅ Add queue item
  - ❌ addQueueItem

### Property description

- Ensure accuracy in property descriptions.
- Use tooltips for brief explanations.
- Link to relevant documentation for detailed explanations.

Example:

- ❌ "Your application's Client ID from the OAuth client."
- ✅ "UIPath OAuth Client ID: Retrieve from UIPath external apps configuration."

### Placeholders

- Placeholders appear as lighter text inside input fields. Use them to indicate the expected format or example input.
- Avoid placeholders that duplicate the label.
- Ensure placeholders are understandable and helpful.

### Variable naming

Variables are not displayed in the properties panel but are referenced inside the template code.

**General rule:** Use lower camel case (start lowercase, capitalize subsequent words). Avoid starting variables with underscores ("\_").

Example:

- ❌ \_MyTestVariable
- ✅ myTestVariable

**Exception for method-specific properties:** Underscores may separate the method indication from the property name.

Example:

- ✅ chatCompletion_apiVersion
- ✅ completion_apiVersion

### JSON structure

The JSON structure should mirror the visual presentation to maintain alignment with the UI order. This ensures groups and properties are organized accordingly, even if some elements are hidden.  
If you want to use a FEEL expression that references other variables, the properties defining those variables must be declared before the property where the FEEL expression is used.

### Secret handling

- Follow the rules of the system you’re adding to.
- Do not save secret information in the JSON.
- Use the connectors' [secret handling](/components/connectors/use-connectors/index.md#using-secrets).

### Field types

The following guidelines ensure templates are intuitive and designed to minimize errors. This helps to create a good user experience.

#### Hidden vs. visible fields

Hidden fields hold values that your template manages: users do not see or change them. Updating an element to a new template version applies the new version's static values and keeps existing generated values. If certain values are static and do not require user input, prefill them in hidden fields. Values that users provide belong in visible fields.

**Hidden fields example:**

- HTTP method
- Static URL endpoint
- Static header

#### Required vs. optional

- **Required:** Properties essential for the template to function. Without these, the template cannot operate.
- **Optional:** Properties that are not mandatory but provide additional functionality.

There are two mechanisms to define property behavior depending on whether a field is required or optional:

- [**“Not empty” constraint**](/components/modeler/element-templates/template-properties.md#validating-user-input-constraints): Displays an error if the field is left empty.
- [**Optional bindings**](/components/modeler/element-templates/template-properties.md#preventing-persisting-empty-values-optional): Does not persist empty properties in the BPMN XML.

  Use **optional bindings** when a property is not required and you want to avoid storing empty values in the BPMN XML. In most cases, required fields should use the "Not empty" constraint for validation.

#### Mandatory FEEL vs. optional FEEL

FEEL expressions should only be required when necessary. For straightforward inputs, expressions can be optional.  
More details: [FEEL editor support](/components/modeler/element-templates/template-properties.md#adding-feel-editor-support-feel).

#### Free input vs. dropdown vs. constraints

- Use a dropdown when selection options are predefined.
- Use free input with constraints when there is a wide range of input possibilities.

**Example:**

```json
{
  "label": "Priority",
  "id": "priority",
  "group": "input",
  "description": "The priority to apply to the queue item.",
  "value": "Low",
  "type": "Dropdown",
  "choices": [
    { "name": "Low", "value": "Low" },
    { "name": "Normal", "value": "Normal" },
    { "name": "High", "value": "High" }
  ],
  "binding": { "type": "zeebe:input", "name": "priority0" },
  "condition": { "property": "operationType", "oneOf": ["addQueueItem"] }
}
```

## Evolve your template

### Versioning

Include a version number property in your template (starting from 1) to support [template evolution](/components/modeler/element-templates/evolving-templates.md). Templates with the same ID and different version values offer an upgrade path.

```json
{
  "$schema": "https://unpkg.com/@camunda/zeebe-element-templates-json-schema/resources/schema.json",
  "name": "My Connector",
  "id": "org.my.connector",
  "version": 1
}
```

### Breaking changes

Users can update their elements to a new template version in a single step. Only publish compatible changes as a new version. [Update paths](/components/modeler/element-templates/template-metadata.md#guiding-updates-and-migrations-updatepaths) can preserve certain user input, making changes such as a renamed binding compatible. Ship other breaking changes, such as a removed choice, as a different template, and deprecate the previous one. See [publish breaking changes as a different template](/components/modeler/element-templates/evolving-templates.md#publish-breaking-changes-as-a-different-template).
