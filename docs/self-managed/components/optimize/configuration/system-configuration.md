---
id: system-configuration
title: "Overview"
description: "An overview of all possible configuration options in Optimize."
---

import ExpandableTable from "@site/src/components/ExpandableTable";

All distributions of Camunda Optimize come with a predefined set of configuration options that can be overwritten by the user, based on current environment requirements. To do that, have a look into the folder named `config` which contains a file called `environment-config.yaml` with values that override the default Optimize properties.

You can see a sample configuration file with all possible configuration fields
and their default values [here](service-config.yaml).

In the following section, you will find descriptions and default values of the configuration fields with their respective YAML path and environment variable.

:::note Heads Up
For changes in the configuration to take effect, you need to restart Optimize!
:::

### Java system properties & OS environment variable placeholders

To externalize configuration properties from the `environment-config.yaml`, Optimize provides variable placeholder support.

The order in which placeholders are resolved is the following:

1. Java system properties
2. OS environment variables

The placeholder format is `${VARIABLE_NAME}` and allows you to refer to a value of a Java system property or OS environment variable of your choice.
The `VARIABLE_NAME` is required to contain only lowercase or uppercase letters, digits and underscore `_` characters and shall not begin with a digit. The corresponding regular expression is `([a-zA-Z_]+[a-zA-Z0-9_]*)`.

The following example illustrates the usage:

```
security:
  auth:
    token:
      secret: ${AUTH_TOKEN_SECRET}
```

Given this variable is set before Optimize is started, for example on Unix systems with:

```
export AUTH_TOKEN_SECRET=sampleTokenValue
```

The value will be resolved at startup to `sampleTokenValue`.

However, if the same variable is provided at the same time as a Java system property, for example via passing `-DAUTH_TOKEN_SECRET=othertokenValue` to the Optimize startup script:

```
./optimize-startup.sh -DAUTH_TOKEN_SECRET=othertokenValue
```

The value would be resolved to `othertokenValue` as Java system properties have precedence over OS environment variables.

:::note
For Windows users, to pass Java system properties to the provided Windows Batch script `optimize-startup.bat`, you have to put them into double quotes when using the `cmd.exe` shell, as shown below.
:::

```
optimize-startup.bat "-DAUTH_TOKEN_SECRET=othertokenValue"
```

For the Windows Powershell in three double quotes:

```
./optimize-startup.bat """-DAUTH_TOKEN_SECRET=othertokenValue"""
```

#### Default values

For variable placeholders it's also possible to provide default values using the following format: `${VARIABLE_NAME:DEFAULT_VALUE}`. The `DEFAULT_VALUE` can contain any character except `}`.

The following example illustrates the usage:

```
security:
  auth:
    token:
      secret: ${AUTH_TOKEN_SECRET:defaultSecret}
```

### Security

These values control mechanisms of Optimize related security, e.g. security headers and authentication.

The table marks the settings that Camunda 8.10 deprecates or no longer uses. For the full mapping to `camunda.security.*`, see [component-specific configuration keys](/self-managed/upgrade/components/890-to-8100.md#component-specific-security-configuration-keys-are-deprecated).

<ExpandableTable title="Security">

| YAML path                                        | Environment variable                                    | Default value   | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| security.auth.token.lifeMin                      |                                                         | 60              | Not used in 8.10 unless you opt into the 8.9 component-specific configuration fallback. Optimize uses token-based authentication to keep track of which users are logged in. Define the lifetime of the token in minutes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| security.auth.token.secret                       | CAMUNDA_OPTIMIZE_SECURITY_AUTH_TOKEN_SECRET             | null            | Not used in 8.10 unless you opt into the 8.9 component-specific configuration fallback. Optional secret used to sign authentication tokens, it's recommended to use at least a 64-character secret. If set to `null` a random secret will be generated with each startup of Optimize.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| security.responseHeaders.HSTS.max-age            | CAMUNDA_OPTIMIZE_SECURITY_RESPONSE_HEADERS_HSTS_MAX_AGE | 63072000        | Deprecated in 8.10. Use `camunda.security.http-headers.hsts.max-age-in-seconds`. HTTP Strict Transport Security (HSTS) is a web security policy mechanism which helps to protect websites against protocol downgrade attacks and cookie hijacking. This field defines the time, in seconds, that the browser should remember that this site is only to be accessed using HTTPS. If you set the number to a negative value no HSTS header is sent.                                                                                                                                                                                                                                                                              |
| security.responseHeaders.HSTS.includeSubDomains  |                                                         | true            | HTTP Strict Transport Security (HSTS) is a web security policy mechanism which helps to protect websites against protocol downgrade attacks and cookie hijacking. If this optional parameter is specified, this rule applies to all the site’s subdomains as well.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| security.responseHeaders.X-XSS-Protection        |                                                         | 1; mode=block   | Not used in 8.10. This header enables the cross-site scripting (XSS) filter in your browser. Can have one of the following options:<ul><li> `0`: Filter disabled. </li><li> `1`: Filter enabled. If a cross-site scripting attack is detected, in order to stop the attack, the browser will sanitize the page. </li><li> `1; mode=block`: Filter enabled. Rather than sanitize the page, when a XSS attack is detected, the browser will prevent rendering of the page.</li><li> `1; report=http://[YOURDOMAIN]/your_report_URI`: Filter enabled. The browser will sanitize the page and report the violation. This is a Chromium function utilizing CSP violation reports to send details to a URI of your choice.</li></ul> |
| security.responseHeaders.X-Content-Type-Options  |                                                         | true            | Setting this header will prevent the browser from interpreting files as a different MIME type to what is specified in the Content-Type HTTP header (e.g. treating text/plain as text/css).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| security.responseHeaders.Content-Security-Policy |                                                         | base-uri 'self' | A content security policy (CSP) has significant impact on the way browsers render pages. By default Optimize uses the base-uri directive which restricts the URLs that can be used to the Optimize pages. Find more details in [Mozilla's Content Security Policy Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy).                                                                                                                                                                                                                                                                                                                                                                   |

</ExpandableTable>

### Import

These values relate to Optimize data import.

<ExpandableTable title="Import">

| YAML path                                  | Environment variable                                                  | Default value | Description                                                                                                                                                                                                                    |
| ------------------------------------------ | --------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| import.skipDataAfterNestedDocLimitReached  | CAMUNDA_OPTIMIZE_IMPORT_DATA_SKIP_DATA_AFTER_NESTED_DOC_LIMIT_REACHED | false         | Some data can no longer be imported to a given document if its number of nested documents has reached the configured limit. Enable this setting to skip this data during import if the nested document limit has been reached. |
| import.currentTimeBackoffMilliseconds      |                                                                       | 300000        | The time interval the import backs off from the current tip of the time, to reread potentially missed concurrent writes.                                                                                                       |
| import.elasticsearchJobExecutorThreadCount |                                                                       | 1             | Number of threads being used to process the import jobs per data type that are writing data to Elasticsearch.                                                                                                                  |
| import.elasticsearchJobExecutorQueueSize   |                                                                       | 5             | Adjust the queue size of the import jobs per data type that store data to Elasticsearch. A too large value might cause memory problems.                                                                                        |

</ExpandableTable>

### External API

These values control how Optimize validates tokens on its External REST API.

In Camunda 8.10, the External REST API accepts only OIDC bearer tokens. Configure `camunda.security.authentication.oidc.issuer-uri` and `camunda.security.authentication.oidc.audiences`. Optimize gets the JWK set URI from the OIDC discovery document of the issuer. To use a different URI, set `camunda.security.authentication.oidc.jwk-set-uri`. The External REST API needs OIDC configuration. Without it, Optimize rejects all API requests. For the upgrade steps, see [Optimize static API access token is no longer supported](/reference/announcements-release-notes/8100/8100-announcements.md#optimize-static-api-access-token-is-no-longer-supported).

:::note
`api.jwtSetUri` and `api.audience` still work in 8.10, from either the YAML path or the environment variable, but they are deprecated. Camunda plans to remove them in a future release. Behavior differs from 8.9 in three ways:

- The `optimize` default shown below is not carried over. Only an audience you set explicitly takes effect, so if you configure no audience at all, any audience is accepted, and if you configure a different audience but not this one, a token audienced `optimize` is rejected. Set the audience explicitly rather than relying on the default.
- A JWK set applies to the whole API surface rather than to the public API and ingestion endpoints alone, so a token signed by it is accepted on any `/api/**` endpoint that its audience allows.
- `api.jwtSetUri` is added alongside the JWK set that verifies logins instead of replacing it, so configuring a separate identity provider for your API no longer affects logging in to Optimize. This only works where no `camunda.security.authentication.oidc.issuer-uri` is configured. With one set, tokens from any other issuer are rejected regardless of which JWK set can verify them.

:::

<ExpandableTable title="External API">

| YAML path       | Environment variable                                  | Default value | Description                                                                                                                                                                                                                                                  |
| --------------- | ----------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| api.accessToken | OPTIMIZE_API_ACCESS_TOKEN                             | null          | Not functional in 8.10 unless you opt into the 8.9 component-specific configuration fallback, which Camunda plans to remove in a future release. Through 8.9, a static shared token that a client sends to the secured REST API in the authorization header. |
| api.jwtSetUri   | SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWK_SET_URI | null          | Deprecated in 8.10. Use `camunda.security.authentication.oidc.additional-jwk-set-uris`. Complete URI of the public keys for JWT validation.                                                                                                                  |
| api.audience    | CAMUNDA_OPTIMIZE_API_AUDIENCE                         | optimize      | Deprecated in 8.10. Use `camunda.security.authentication.oidc.audiences`. Camunda 8.10 does not apply this default. Optimize matches this value with the `aud` field in the JWT.                                                                             |

</ExpandableTable>

### Container

Settings related to embedded Jetty container, which serves the Optimize application.

<ExpandableTable title="Container">

| YAML path                        | Environment variable                              | Default value | Description                                                                                                                                                                                                                             |
| -------------------------------- | ------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| container.host                   | CONTAINER_HOST                                    | localhost     | A host name or IP address to identify a specific network interface on which to listen.                                                                                                                                                  |
| container.contextPath            | CAMUNDA_OPTIMIZE_CONTEXT_PATH                     | null          | Allows you to specify a custom context path. If set, must start with a leading '/'                                                                                                                                                      |
| container.ports.http             | CAMUNDA_OPTIMIZE_CONTAINER_PORTS_HTTP             | 8090          | A port number that will be used by Optimize to process HTTP connections. If set to null, or left empty, HTTP connections won't be accepted.                                                                                             |
| container.ports.https            | CAMUNDA_OPTIMIZE_CONTAINER_PORTS_HTTPS            | 8091          | A port number that will be used by Optimize to process secure HTTPS connections.                                                                                                                                                        |
| container.ports.actuator         | MANAGEMENT_SERVER_PORT                            | 8092          | A port number that will be used by Optimize's Actuator management server, defaults to 8092                                                                                                                                              |
| container.keystore.location      | CAMUNDA_OPTIMIZE_CONTAINER_KEYSTORE_LOCATION      | keystore.jks  | HTTPS requires an SSL Certificate. When you generate an SSL Certificate, you are creating a keystore file and a keystore password for use when the browser interface connects. This field specifies the location of this keystore file. |
| container.keystore.password      | CAMUNDA_OPTIMIZE_CONTAINER_KEYSTORE_PASSWORD      | optimize      | Password of keystore file.                                                                                                                                                                                                              |
| container.status.connections.max | CAMUNDA_OPTIMIZE_CONTAINER_STATUS_CONNECTIONS_MAX | 10            | Maximum number of web socket connections accepted for status report.                                                                                                                                                                    |
| container.accessUrl              | CONTAINER_ACCESS_URL                              | null          | Optional URL to access Optimize (used for links to Optimize in e.g. alert emails). If no value specified the container host and port are used instead.                                                                                  |
| container.http2Enabled           | CAMUNDA_OPTIMIZE_CONTAINER_HTTP2_ENABLED          | false         | Enable use of HTTP/2 for Optimize                                                                                                                                                                                                       |
| container.enableSniCheck         | CAMUNDA_OPTIMIZE_CONTAINER_ENABLE_SNI_CHECK       | true          | Determines whether SNI checking should be enabled.                                                                                                                                                                                      |

</ExpandableTable>

### Elasticsearch

These settings are only relevant when operating Optimize with Elasticsearch.

#### Elasticsearch connection settings

Everything that is related to building the connection to Elasticsearch.

Please note that you can define a number of connection points
in a cluster. Therefore, everything that is under `es.connection.nodes` is a list of nodes Optimize can connect to.
If you have built an Elasticsearch cluster with several nodes it is recommended to define several connection points so that
if one node fails, Optimize is still able to talk to the cluster.

<ExpandableTable title="Elasticsearch connection">

| YAML path                                     | Environment variable                                                 | Default value | Description                                                                                                                                                                                                                                                                       |
| --------------------------------------------- | -------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| es.connection.timeout                         |                                                                      | 10000         | Maximum time without connection to Elasticsearch that Optimize should wait until a timeout triggers.                                                                                                                                                                              |
| es.connection.metadataReadMaxWaitInSeconds    | CAMUNDA_OPTIMIZE_ELASTICSEARCH_METADATA_READ_MAX_WAIT_IN_SECONDS     | 600           | Maximum time in seconds that Optimize keeps retrying to read its metadata document during startup, for example, while Elasticsearch is still recovering the metadata index shard. After this time, startup fails. Set to `0` to disable retries and fail on the first read error. |
| es.connection.responseConsumerBufferLimitInMb |                                                                      | 100           | Maximum size of the Elasticsearch response consumer heap buffer. This can be increased to resolve errors from Elasticsearch relating to the entity content being too long                                                                                                         |
| es.connection.pathPrefix                      |                                                                      |               | The path prefix under which Elasticsearch is available.                                                                                                                                                                                                                           |
| es.connection.nodes[*].host                   | OPTIMIZE_ELASTICSEARCH_HOST                                          | localhost     | The address/hostname under which the Elasticsearch node is available.                                                                                                                                                                                                             |
| es.connection.nodes[*].httpPort               | OPTIMIZE_ELASTICSEARCH_HTTP_PORT                                     | 9200          | A port number used by Elasticsearch to accept HTTP connections.                                                                                                                                                                                                                   |
| es.connection.proxy.enabled                   |                                                                      | false         | Whether an HTTP proxy should be used for requests to Elasticsearch.                                                                                                                                                                                                               |
| es.connection.proxy.host                      |                                                                      | null          | The proxy host to use, must be set if es.connection.proxy.enabled = true.                                                                                                                                                                                                         |
| es.connection.proxy.port                      |                                                                      | null          | The proxy port to use, must be set if es.connection.proxy.enabled = true.                                                                                                                                                                                                         |
| es.connection.proxy.sslEnabled                |                                                                      | false         | Whether this proxy is using a secured connection (HTTPS).                                                                                                                                                                                                                         |
| es.connection.proxy.username                  |                                                                      | null          | Optional username for HTTP Basic proxy authentication. If both username and password are set, a preemptive `Proxy-Authorization` header is sent with each request.                                                                                                                |
| es.connection.proxy.password                  |                                                                      | null          | Optional password for HTTP Basic proxy authentication.                                                                                                                                                                                                                            |
| es.connection.skipHostnameVerification        | CAMUNDA_OPTIMIZE_ELASTICSEARCH_CONNECTION_SKIP_HOSTNAME_VERIFICATION | false         | Determines whether the hostname verification should be skipped.                                                                                                                                                                                                                   |

</ExpandableTable>

#### Elasticsearch index settings

<ExpandableTable title="Elasticsearch index">

| YAML path                                | Environment variable                                                 | Default value | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------- | -------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| es.settings.index.prefix                 | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SETTINGS_INDEX_PREFIX                 | optimize      | The prefix prepended to all Optimize index and alias names. Custom values allow to operate multiple isolated Optimize instances on one Elasticsearch cluster. <br /><br />NOTE: Changing this after Optimize was already run before will create new empty indexes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| es.settings.index.number_of_replicas     | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SETTINGS_INDEX_NUMBER_OF_REPLICAS     | 1             | How often data should be replicated to handle node failures.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| es.settings.index.number_of_shards       | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SETTINGS_INDEX_NUMBER_OF_SHARDS       | 1             | How many shards should be used in the cluster for process instance and decision instance indices. All other indices will be made up of a single shard. <br /><br />Note: Optimize applies this setting when it creates an index. It creates one process instance index per process definition and one decision instance index per decision definition when it first imports that definition. After you change the setting, indices for newly imported definitions use the new value. Existing indices keep their shard count because Elasticsearch cannot change the shard count of an existing index. To change the shard count for existing indices, delete them and restart Optimize. Optimize then re-imports only the data that remains in the exporter indices, so older data is lost. |
| es.settings.index.refresh_interval       |                                                                      | 2s            | How long Elasticsearch waits until the documents are available for search. A positive value defines the duration in seconds. A value of -1 means that a refresh needs to be done manually.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| es.settings.index.nested_documents_limit | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SETTINGS_INDEX_NESTED_DOCUMENTS_LIMIT | 10000         | Optimize uses nested documents to store list information such as activities or variables belonging to a process instance. This setting defines the maximum number of activities/variables/incidents that a single process instance can contain. This limit helps to prevent out of memory errors and should be used with care. See [troubleshooting](#troubleshooting) if you hit this limit, and refer to the Elasticsearch documentation on this topic for more information.                                                                                                                                                                                                                                                                                                               |

</ExpandableTable>

#### Elasticsearch Security

Define a secured connection to be able to communicate with a secured Elasticsearch instance.

<ExpandableTable title="Elasticsearch security">

| YAML path                               | Environment variable                                                | Default value | Description                                                                                                                                                                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| es.security.username                    | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SECURITY_USERNAME                    |               | The Basic authentication (x-pack) username.                                                                                                                                                                                                           |
| es.security.password                    | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SECURITY_PASSWORD                    |               | The Basic authentication (x-pack) password.                                                                                                                                                                                                           |
| es.security.ssl.enabled                 | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SSL_ENABLED                          | false         | Used to enable or disable TLS/SSL for the HTTP connection.                                                                                                                                                                                            |
| es.security.ssl.certificate             | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SECURITY_SSL_CERTIFICATE             |               | The path to a PEM encoded file containing the certificate (or certificate chain) that will be presented to clients when they connect.                                                                                                                 |
| es.security.ssl.certificate_authorities | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SECURITY_SSL_CERTIFICATE_AUTHORITIES | [ ]           | A list of paths to PEM encoded CA certificate files that should be trusted, e.g. ['/path/to/ca.crt']. <br /><br />Note: if you are using a public CA that is already trusted by the Java runtime, you do not need to set the certificate_authorities. |
| es.security.ssl.selfSigned              | CAMUNDA_OPTIMIZE_ELASTICSEARCH_SECURITY_SSL_SELF_SIGNED             | false         | Used to specify that the certificate was self-signed.                                                                                                                                                                                                 |

</ExpandableTable>

#### Elasticsearch backup settings

<ExpandableTable title="Elasticsearch backup">

| YAML path                | Environment variable                    | Default value | Description                                                              |
| ------------------------ | --------------------------------------- | ------------- | ------------------------------------------------------------------------ |
| es.backup.repositoryName | CAMUNDA_OPTIMIZE_BACKUP_REPOSITORY_NAME | ""            | The name of the snapshot repository to be used to back up Optimize data. |

</ExpandableTable>

### OpenSearch

These settings are only relevant when operating Optimize with OpenSearch.

#### OpenSearch connection settings

This section details everything related to building the connection to OpenSearch.

:::note
You can define a number of connection points in a cluster. Therefore, everything under `opensearch.connection.nodes` is a list of nodes Optimize can connect to. If you have built an OpenSearch cluster with several nodes, it is recommended to define several connection points so if one node fails, Optimize is still able to talk to the cluster.
:::

<ExpandableTable title="OpenSearch connection">

| YAML path                                          | Environment variable                                              | Default value   | Description                                                                                                                                                                                                                                                                    |
| -------------------------------------------------- | ----------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|                                                    | CAMUNDA_OPTIMIZE_DATABASE                                         | `elasticsearch` | Type of database being used. Either `elasticsearch` or `opensearch`                                                                                                                                                                                                            |
| opensearch.connection.timeout                      |                                                                   | 10000           | Maximum time without connection to OpenSearch that Optimize should wait until a timeout triggers.                                                                                                                                                                              |
| opensearch.connection.metadataReadMaxWaitInSeconds | CAMUNDA_OPTIMIZE_OPENSEARCH_METADATA_READ_MAX_WAIT_IN_SECONDS     | 600             | Maximum time in seconds that Optimize keeps retrying to read its metadata document during startup, for example, while OpenSearch is still recovering the metadata index shard. After this time, startup fails. Set to `0` to disable retries and fail on the first read error. |
| opensearch.connection.pathPrefix                   |                                                                   |                 | The path prefix under which OpenSearch is available.                                                                                                                                                                                                                           |
| opensearch.connection.nodes[*].host                | CAMUNDA_OPTIMIZE_OPENSEARCH_HOST                                  | localhost       | The address/hostname under which the OpenSearch node is available.                                                                                                                                                                                                             |
| opensearch.connection.nodes[*].httpPort            | CAMUNDA_OPTIMIZE_OPENSEARCH_HTTP_PORT                             | 9200            | A port number used by OpenSearch to accept HTTP connections.                                                                                                                                                                                                                   |
| opensearch.connection.skipHostnameVerification     | CAMUNDA_OPTIMIZE_OPENSEARCH_CONNECTION_SKIP_HOSTNAME_VERIFICATION | false           | Determines whether the hostname verification should be skipped.                                                                                                                                                                                                                |
| opensearch.connection.awsEnabled                   | CAMUNDA_OPTIMIZE_OPENSEARCH_AWS_ENABLED                           | false           | Determines if AWS credentials shall be used for authentication                                                                                                                                                                                                                 |
| opensearch.connection.proxy.enabled                |                                                                   | false           | Whether an HTTP proxy should be used for requests to OpenSearch.                                                                                                                                                                                                               |
| opensearch.connection.proxy.host                   |                                                                   | null            | The proxy host to use, must be set if opensearch.connection.proxy.enabled = true.                                                                                                                                                                                              |
| opensearch.connection.proxy.port                   |                                                                   | null            | The proxy port to use, must be set if opensearch.connection.proxy.enabled = true.                                                                                                                                                                                              |
| opensearch.connection.proxy.sslEnabled             |                                                                   | false           | Whether this proxy is using a secured connection (HTTPS).                                                                                                                                                                                                                      |
| opensearch.connection.proxy.username               |                                                                   | null            | Optional username for HTTP Basic proxy authentication. If both username and password are set, a preemptive `Proxy-Authorization` header is sent with each request.                                                                                                             |
| opensearch.connection.proxy.password               |                                                                   | null            | Optional password for HTTP Basic proxy authentication.                                                                                                                                                                                                                         |

</ExpandableTable>

#### OpenSearch index settings

<ExpandableTable title="OpenSearch index">

| YAML path                                        | Environment variable                                              | Default value | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------ | ----------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| opensearch.settings.index.prefix                 | CAMUNDA_OPTIMIZE_OPENSEARCH_SETTINGS_INDEX_PREFIX                 | optimize      | The prefix prepended to all Optimize index and alias names. Custom values allow you to operate multiple isolated Optimize instances on one OpenSearch cluster. <br /><br />NOTE: Changing this after Optimize has already run will create new empty indexes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| opensearch.settings.index.number_of_replicas     | CAMUNDA_OPTIMIZE_OPENSEARCH_SETTINGS_INDEX_NUMBER_OF_REPLICAS     | 1             | How often data should be replicated to handle node failures.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| opensearch.settings.index.number_of_shards       | CAMUNDA_OPTIMIZE_OPENSEARCH_SETTINGS_INDEX_NUMBER_OF_SHARDS       | 1             | How many shards should be used in the cluster for process instance and decision instance indices. All other indices will be made up of a single shard. <br /><br />NOTE: Optimize applies this setting when it creates an index. It creates one process instance index per process definition and one decision instance index per decision definition, the first time it imports that definition. After a change, indices for definitions imported from then on use the new value. Existing indices keep their shard count, because OpenSearch cannot change the shard count of an existing index. To change it for existing indices, delete them and restart Optimize. Optimize then re-imports only the data that is still in the exporter indices, so older data is lost. |
| opensearch.settings.index.refresh_interval       |                                                                   | 2s            | How long OpenSearch waits until the documents are available for search. A positive value defines the duration in seconds. A value of -1 means a refresh needs to be done manually.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| opensearch.settings.index.nested_documents_limit | CAMUNDA_OPTIMIZE_OPENSEARCH_SETTINGS_INDEX_NESTED_DOCUMENTS_LIMIT | 10000         | Optimize uses nested documents to store list information such as activities or variables belonging to a process instance. This setting defines the maximum number of activities, variables, or incidents that a single process instance can contain. This limit helps to prevent out of memory errors and should be used with care. See [troubleshooting](#troubleshooting) if you hit this limit, and refer to the OpenSearch documentation on this topic for more information.                                                                                                                                                                                                                                                                                             |

</ExpandableTable>

#### OpenSearch security

Define a secured connection to be able to communicate with a secured OpenSearch instance.

<ExpandableTable title="OpenSearch security">

| YAML path                                       | Environment variable                                             | Default value | Description                                                                                                                                                                                                                                                  |
| ----------------------------------------------- | ---------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| opensearch.security.username                    | CAMUNDA_OPTIMIZE_OPENSEARCH_SECURITY_USERNAME                    |               | The Basic authentication username.                                                                                                                                                                                                                           |
| opensearch.security.password                    | CAMUNDA_OPTIMIZE_OPENSEARCH_SECURITY_PASSWORD                    |               | The Basic authentication password.                                                                                                                                                                                                                           |
| opensearch.security.ssl.enabled                 | CAMUNDA_OPTIMIZE_OPENSEARCH_SSL_ENABLED                          | false         | Used to enable or disable TLS/SSL for the HTTP connection.                                                                                                                                                                                                   |
| opensearch.security.ssl.certificate             | CAMUNDA_OPTIMIZE_OPENSEARCH_SECURITY_SSL_CERTIFICATE             |               | The path to a PEM encoded file containing the certificate (or certificate chain) that will be presented to clients when they connect.                                                                                                                        |
| opensearch.security.ssl.certificate_authorities | CAMUNDA_OPTIMIZE_OPENSEARCH_SECURITY_SSL_CERTIFICATE_AUTHORITIES | [ ]           | A list of paths to PEM encoded CA certificate files that should be trusted, for example ['/path/to/ca.crt']. <br /><br />NOTE: if you are using a public CA that is already trusted by the Java runtime, you do not need to set the certificate_authorities. |
| opensearch.security.ssl.selfSigned              | CAMUNDA_OPTIMIZE_OPENSEARCH_SECURITY_SSL_SELF_SIGNED             | false         | Used to specify that the certificate was self-signed.                                                                                                                                                                                                        |

</ExpandableTable>

#### OpenSearch backup settings

| YAML path                        | Environment variable                    | Default value | Description                                                              |
| -------------------------------- | --------------------------------------- | ------------- | ------------------------------------------------------------------------ |
| opensearch.backup.repositoryName | CAMUNDA_OPTIMIZE_BACKUP_REPOSITORY_NAME | ""            | The name of the snapshot repository to be used to back up Optimize data. |

### Email

Settings for the email server to send email notifications, e.g. when an alert is triggered.

<ExpandableTable title="Email">

| YAML path                             | Environment variable                                    | Default value | Description                                                                                                     |
| ------------------------------------- | ------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------- |
| email.enabled                         | CAMUNDA_OPTIMIZE_EMAIL_ENABLED                          | false         | A switch to enable the email sending functionality.                                                             |
| email.address                         | CAMUNDA_OPTIMIZE_EMAIL_ADDRESS                          |               | Email address that can be used to send notifications.                                                           |
| email.hostname                        | CAMUNDA_OPTIMIZE_EMAIL_HOSTNAME                         |               | The smtp server name.                                                                                           |
| email.port                            | CAMUNDA_OPTIMIZE_EMAIL_PORT                             | 587           | The smtp server port. This one is also used as SSL port for the security connection.                            |
| email.checkServerIdentity             | CAMUNDA_OPTIMIZE_EMAIL_CHECK_SERVER_IDENTITY            | false         | A switch to control checking the identity of the email server.                                                  |
| email.authentication.enabled          | CAMUNDA_OPTIMIZE_EMAIL_AUTHENTICATION_ENABLED           |               | A switch to enable email server authentication.                                                                 |
| email.authentication.username         | CAMUNDA_OPTIMIZE_EMAIL_AUTHENTICATION_USERNAME          |               | Username of your smtp server.                                                                                   |
| email.authentication.password         | CAMUNDA_OPTIMIZE_EMAIL_AUTHENTICATION_PASSWORD          |               | Corresponding password to the given user of your smtp server.                                                   |
| email.authentication.securityProtocol | CAMUNDA_OPTIMIZE_EMAIL_AUTHENTICATION_SECURITY_PROTOCOL |               | States how the connection to the server should be secured. Possible values are 'NONE', 'STARTTLS' or 'SSL/TLS'. |

</ExpandableTable>

### Digest

Settings influencing the process digest feature.

| YAML path          | Default value   | Description                                                          |
| ------------------ | --------------- | -------------------------------------------------------------------- |
| digest.cronTrigger | 0 0 9 \* \* MON | Cron expression to define when enabled email digests are to be sent. |

### History cleanup settings

Settings for automatic cleanup of historic process instances based on their end time.

:::note
Two types of history cleanup are available for Camunda 8 users at this time - process data cleanup and external variable cleanup. For more information, see [History cleanup](/self-managed/components/optimize/configuration/history-cleanup.md).
:::

<ExpandableTable title="History cleanup">

| YAML path                                                                        | Environment variable                                                       | Default value | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| historyCleanup.cronTrigger                                                       | CAMUNDA_OPTIMIZE_HISTORY_CLEANUP_CRON_TRIGGER                              | `'0 1 * * *'` | Cron expression to schedule when the cleanup should be executed, defaults to 01:00 A.M. As the cleanup can cause considerable load on the underlying database, it is recommended to schedule it outside of office hours. You can either use the default Cron (5 fields) or the Spring Cron (6 fields) expression format here.                                                                                                                                                                                                                                            |
| historyCleanup.ttl                                                               | CAMUNDA_OPTIMIZE_HISTORY_CLEANUP_TTL                                       | 'P2Y'         | Global time-to-live (TTL) period for process/event data. The relevant property differs between entities. For process data, it's the `endDate` of the process instance. For ingested events, it's the `time` field. The format of the string is ISO_8601 duration. The default value is two years. For details on the notation, refer to [https://en.wikipedia.org/wiki/ISO_8601#Durations](https://en.wikipedia.org/wiki/ISO_8601#Durations) Note: The time component of the ISO_8601 duration is not supported. Only years (Y), months (M), and days (D) are supported. |
| historyCleanup.processDataCleanup.enabled                                        | CAMUNDA_OPTIMIZE_HISTORY_CLEANUP_PROCESS_DATA_CLEANUP_ENABLED              | false         | A switch to activate the history cleanup of process data. \[true/false\]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| historyCleanup.processDataCleanup.cleanupMode                                    | CAMUNDA_OPTIMIZE_HISTORY_CLEANUP_PROCESS_DATA_CLEANUP_CLEANUP_MODE         | 'all'         | Global type of the cleanup to perform for process instances, possible values: 'all' - delete everything related and including the process instance that passed the defined TTL 'variables' - only delete variables of a process instance.                                                                                                                                                                                                                                                                                                                                |
| historyCleanup.processDataCleanup.batchSize                                      | CAMUNDA_OPTIMIZE_HISTORY_CLEANUP_PROCESS_DATA_CLEANUP_BATCH_SIZE           | 10000         | Defines the batch size in which Camunda engine process instance data gets cleaned up. It may be reduced if requests fail due to request size constraints. In most cases, this should not be necessary and has only been experienced when connecting to an AWS Elasticsearch instance.                                                                                                                                                                                                                                                                                    |
| historyCleanup.processDataCleanup.deleteEmptyIndices                             | CAMUNDA_OPTIMIZE_HISTORY_CLEANUP_PROCESS_DATA_CLEANUP_DELETE_EMPTY_INDICES | false         | A switch to delete the process instance index of a process definition key once the process data cleanup has removed all of its instances, which releases the index's shards. Requires additional database privileges, see [history cleanup](./history-cleanup.md#deleting-emptied-process-instance-indices). \[true/false\]                                                                                                                                                                                                                                              |
| historyCleanup.processDataCleanup.perProcessDefinitionConfig                     |                                                                            |               | A list of process definition specific configuration parameters that will overwrite the global cleanup settings for the specific process definition identified by its $\{key}.                                                                                                                                                                                                                                                                                                                                                                                            |
| historyCleanup.processDataCleanup.perProcessDefinitionConfig.$\{key}.ttl         |                                                                            |               | TTL to use for process instances of the process definition with the $\{key}.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| historyCleanup.processDataCleanup.perProcessDefinitionConfig.$\{key}.cleanupMode |                                                                            |               | Cleanup mode to use for process instances of the process definition with the $\{key}.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

</ExpandableTable>

### Job registry dispatcher

Settings for the background dispatcher that processes queued asynchronous jobs. See [Process definition data deletion](./process-definition-deletion.md) for details.

<ExpandableTable title="Job registry dispatcher">

| YAML path                              | Environment variable                                      | Default value | Description                                                                                                |
| -------------------------------------- | --------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| jobRegistry.dispatcher.enabled         | CAMUNDA_OPTIMIZE_JOB_REGISTRY_DISPATCHER_ENABLED          | false         | Toggles whether this Optimize instance dispatches queued job registry entries to be processed by handlers. |
| jobRegistry.dispatcher.intervalSeconds | CAMUNDA_OPTIMIZE_JOB_REGISTRY_DISPATCHER_INTERVAL_SECONDS | 30            | The delay, in seconds, between the end of one poll for queued jobs and the start of the next.              |
| jobRegistry.dispatcher.batchSize       | CAMUNDA_OPTIMIZE_JOB_REGISTRY_DISPATCHER_BATCH_SIZE       | 4             | The maximum number of queued job registry entries dispatched per poll cycle.                               |
| jobRegistry.dispatcher.threadCount     | CAMUNDA_OPTIMIZE_JOB_REGISTRY_DISPATCHER_THREAD_COUNT     | 2             | The number of threads used to dispatch queued jobs concurrently.                                           |

</ExpandableTable>

### Deleted process definition cache

Settings for the cache that suppresses reimporting data for a process definitions with deletion job record. See [Process definition data deletion](./process-definition-deletion.md) for details.

<ExpandableTable title="Deleted process definition cache">

| YAML path                                         | Environment variable                                                 | Default value | Description                                                                                                  |
| ------------------------------------------------- | -------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
| caches.deletedProcessDefinitions.maxSize          | CAMUNDA_OPTIMIZE_DELETED_PROCESS_DEFINITION_CACHE_MAX_SIZE           | 10000         | The maximum number of deleted process definition IDs kept in the import-suppression cache.                   |
| caches.deletedProcessDefinitions.defaultTtlMillis | CAMUNDA_OPTIMIZE_DELETED_PROCESS_DEFINITION_CACHE_DEFAULT_TTL_MILLIS | 300000        | The time, in milliseconds, the import-suppression cache is kept before it's refreshed from the job registry. |

</ExpandableTable>

### Localization

Define the languages that can be used by Optimize.

| YAML path                | Default value | Description                                                                                                                                                                            |
| ------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| locales.availableLocales | ['en','de']   | All locales available in the Optimize Frontend. <br /><br />Note: for languages other than the default there must be a `<localeCode>.json` file available under ./config/localization. |
| locales.fallbackLocale   | 'en'          | The fallback locale used if there is a locale requested that is not available in availableLocales. The fallbackLocale is required to be present in locales.availableLocales.           |

### UI configuration

Customize the Optimize UI.

<ExpandableTable title="UI">

| YAML path                     | Environment variable                            | Default value | Description                                                                                                                                                              |
| ----------------------------- | ----------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ui.logoutHidden               | CAMUNDA_OPTIMIZE_UI_LOGOUT_HIDDEN               | false         | Setting this property to true will hide the logout option from the user menu. This is useful if you are using single sign-on and it is not possible for users to logout. |
| ui.maxNumDataSourcesForReport | CAMUNDA_OPTIMIZE_UI_MAX_NUM_REPORT_DATA_SOURCES | 100           | The maximum number of data sources available for a report. The minimum value is two, the maximum is 1024.                                                                |

</ExpandableTable>

### External variable ingestion REST API configuration

| YAML path                           | Default value | Description                                                                                          |
| ----------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------- |
| externalVariable.import.enabled     | false         | Controls whether external ingested variable data is processed and imported to process instance data. |
| externalVariable.import.maxPageSize | 10000         | Determines the page size for the import of ingested external variable data to process instance data. |

### Other

Settings of Sharing, Optimize entities, and CSV Export.

| YAML path                  | Environment variable                    | Default value | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------- | --------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| entity.authorizedEditors   |                                         | 'all'         | Define which users are authorized to Create, Edit, Copy and Delete Optimize entities outside of a collection. Available options: 'all', 'none'.                                                                                                                                                                                                                                                                                                                                                                                               |
| entity.kpiRefreshInterval  |                                         | 600           | Define the interval in which the kpi import scheduler should run in seconds                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| entity.nameMaxLength       | CAMUNDA_OPTIMIZE_ENTITY_NAME_MAX_LENGTH | 32768         | Maximum number of characters allowed in the name of a report, collection, dashboard, or alert. Longer names are rejected with a validation error when the entity is created or updated. Lower this value to enforce a stricter naming policy.                                                                                                                                                                                                                                                                                                 |
| export.csv.authorizedUsers |                                         | 'all'         | Define which users are authorized to download CSVs. Available options: 'all', 'superuser', 'none'.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| export.csv.limit           |                                         | 1000          | Maximum number of records returned by CSV export.<br /><br /> Note: Increasing this value comes at a memory cost for the Optimize application that varies based on the actual data. As a rough guideline, an export of a 50000 raw data report records containing 8 variables on each instance can cause temporary heap memory peaks of up to ~200MB with the actual CSV file having a size of ~20MB. Please adjust the heap memory accordingly, see [Adjust Optimize heap size](../overview.md#adjust-optimize-heap-size) on how to do that. |
| export.csv.delimiter       |                                         | ,             | The delimiter used for the CSV export. The value defaults to a comma, however other common CSV delimiters such as semicolons (";") and tabs ("\\t") can also be used.                                                                                                                                                                                                                                                                                                                                                                         |
| sharing.enabled            | CAMUNDA_OPTIMIZE_SHARING_ENABLED        | true          | Enable/disable the possibility to share reports and dashboards.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

### Troubleshooting

#### Optimize reports `nested_limit_exceeded`

**Observed behavior:** Optimize's [error metrics](/self-managed/operational-guides/monitoring/metrics.md#optimize-error-metrics) show `optimize_error_total{ERROR_TYPE="nested_limit_exceeded"}` increasing, or data stops appearing for very large process instances.

**Why this happens:** A process instance's nested documents (activities, variables, or incidents) exceeded the configured [`nested_documents_limit`](#elasticsearch-index-settings) (default `10000`). Elasticsearch and OpenSearch cap nested documents per parent document to prevent out-of-memory errors.

**How to fix:**

- Raise `es.settings.index.nested_documents_limit` (or the [OpenSearch equivalent](#opensearch-index-settings)) if your process instances legitimately need more than the default.
- Alternatively, enable [`import.skipDataAfterNestedDocLimitReached`](#import) to skip further data for that instance once the limit is reached, instead of the import failing.
