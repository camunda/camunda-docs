---
id: custom-components
title: "Custom components"
description: "Extend form-js with custom components for your domain-specific use cases."
---

import GHIcon from "@site/src/mdx/GitHubInlineIcon";

Form-js comes with an extension point to hook in custom components. You can define the renderer, the configuration options of the component in the properties panel, and the palette entry.

Custom components are built and distributed separately from the form viewer and renderer, and can be plugged in on demand by registering them as `additionalModules`.

```js
import { Form } from "@bpmn-io/form-js-viewer";
import MyCustomComponent from "...";

new Form({
  container,
  schema,
  data,
  additionalModules: [MyCustomComponent],
});
```

Read the [step-by-step guide](https://github.com/bpmn-io/form-js-examples/tree/master/custom-components) <GHIcon /> and inspect the example component to learn how to write your own custom components.

:::note
Custom components currently cannot be imported into [Camunda Hub](/components/hub/workspace/modeler/index.md) or [Desktop Modeler](/components/modeler/desktop-modeler/index.md). If you use custom components, you need to host the form editor yourself.
:::

<!-- TODO
Learn more in the build your own form editor guide.
-->

## Use cases for custom components

- **Integration with external APIs:** create components that integrate with external APIs to fetch real-time data or perform specific actions. For example, a location input component could connect to a mapping API to suggest locations as users type.
- **Tailored services architecture:** write your own backend (micro-)services coupled to your components, and let the components communicate with these services to fetch domain-specifc or internal data in a secure fashion.
- **File upload:** develop a component that allows users to upload a file, which is stored in a document storage system and returns the reference ID or URL of the document as the component/form output.
- **Data visualization:** build components that visualize data directly within the form. This could include charts, graphs, or other visual representations of information relevant to the form's purpose.
- **Geolocation services:** create components that leverage geolocation services to capture or display location-based information. This can be helpful for forms that require location-specific data.
- **Payment processing:** develop secure components that integrate with payment gateways to handle financial transactions within a form.

## Fix bundling errors in custom components

A custom component can fail in the browser because of how your bundler processes form-js. This section covers two such errors and how to fix them.

### `Cannot read properties of undefined (reading 'context')`

You see this error in the browser console when you select a component in the form editor, and the properties panel stays empty. Depending on the version, the error can name another property, for example `'__H'`.

The error happens because `@bpmn-io/properties-panel` ships with its own copy of Preact. If you use its components, such as `NumberFieldEntry` or `TextFieldEntry`, in your own properties panel group, your bundle contains two Preact instances, and hooks don't work across them.

To fix the error, configure your bundler to use a single Preact instance:

- **webpack:** replace the imports with `NormalModuleReplacementPlugin`, as shown in the [webpack configuration of the custom components example](https://github.com/bpmn-io/form-js-examples/blob/main/custom-components/webpack.config.js).
- **Vite:** add aliases for the relative imports, and exclude the package from dependency pre-bundling, which runs before the aliases apply:

```js
// vite.config.js
import { defineConfig } from "vite";

export default defineConfig({
  resolve: {
    alias: [
      { find: /^\.\.\/preact$/, replacement: "preact" },
      {
        find: /^\.\.\/preact\/(hooks|jsx-runtime|compat)$/,
        replacement: "preact/$1",
      },
    ],
    dedupe: ["preact"],
  },
  optimizeDeps: {
    exclude: ["@bpmn-io/properties-panel"],
    include: [
      "preact",
      "preact/hooks",
      "preact/compat",
      "preact/jsx-runtime",
      "@bpmn-io/properties-panel > classnames",
    ],
  },
});
```

### `No provider for "e"!`

You see this error when the form works in development but not in the production build. The letter can be a different one.

The error happens because form-js injects services by the name of the constructor argument, and your bundler shortens these names when it minifies the code.

To fix the error, list the services in a static `$inject` property:

```js
class CustomFormFields {
  constructor(formFields) {
    formFields.register("range", RangeRenderer);
  }
}

CustomFormFields.$inject = ["formFields"];
```
