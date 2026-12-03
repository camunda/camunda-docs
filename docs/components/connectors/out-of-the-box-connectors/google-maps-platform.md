---
id: google-maps-platform
title: Google Maps Platform connector
sidebar_label: Google Maps
description: Learn how to validate addresses, retrieve postal addresses, and calculate distances with Google Maps Platform connector.
---

import OutboundConnectorBasics from '../../../components/react-components/\_connector-outbound-basics.md'
import ErrorHandling from '../../../components/react-components/\_connector-error-handling.md'

Validate addresses, get place IDs, and calculate distances with Google Maps Platform from your BPMN process.

## About this connector

The Google Maps Platform connector is an outbound connector that integrates your process with the [Google Maps Platform](https://mapsplatform.google.com/). Use it to validate and standardize an address, get the Google Maps place ID of an address, and calculate the distance between two places.

Each operation uses a different Google Maps Platform API, which you must enable for your Google Cloud project. See [Prerequisites](#prerequisites).

## Prerequisites

To use the Google Maps Platform connector, you need:

- A Google Cloud project with an [API key](https://cloud.google.com/docs/authentication/api-keys#create).
- The Google API for each operation you use enabled for your project:
  - **Validate address**: [Address Validation API](https://developers.google.com/maps/documentation/address-validation/overview). See [Set up Address Validation](https://developers.google.com/maps/documentation/address-validation/cloud-setup).
  - **Get place ID**: [Places API](https://developers.google.com/maps/documentation/places/web-service). See [Use API keys with the Places API](https://developers.google.com/maps/documentation/places/web-service/get-api-key).
  - **Calculate distance**: [Directions API](https://developers.google.com/maps/documentation/directions). See [Use API keys with the Directions API](https://developers.google.com/maps/documentation/directions/get-api-key).

:::note
Use secrets to avoid exposing your API key as plain text. Refer to [manage secrets](/components/saas/clusters/manage-secrets.md) to learn more, for example by naming your secret `GOOGLE_MAPS_PLATFORM_API_KEY`.
:::

<OutboundConnectorBasics />

## Configuration

### Authentication

Choose a reusable **Authentication credential**, or enter an **API key** in the task.

| Property                  | Type          | Required                                             | Description                                                                                                                                                                                                            |
| :------------------------ | :------------ | :--------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication credential | Configuration | No                                                   | A reusable Google Maps Platform credential. If you select a credential, you don't need to enter an **API key** in the task. See [using credentials](/components/connectors/use-connectors/index.md#using-credentials). |
| API key                   | String        | Yes, if no **Authentication credential** is selected | Your Google Maps Platform API key. Use a secret.                                                                                                                                                                       |

### Operation

| Property       | Type     | Required | Description                                                                                                                                                              |
| :------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operation type | Dropdown | Yes      | The operation to run: [Validate address](#validate-address), [Get place ID](#get-place-id), or [Calculate distance](#calculate-distance). The other inputs depend on it. |

### Advanced

| Property           | Type   | Required | Description                                                                                                                                                | Example |
| :----------------- | :----- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Connection timeout | String | No       | Timeout in seconds to establish a connection, or `0` for an infinite timeout. Accepts a number of seconds or a FEEL expression. The default is 20 seconds. | `20`    |

## Operations

### Validate address

Validates an address and its components, standardizes the address for mailing, and determines the best known geocode for it. Requires the [Address Validation API](https://developers.google.com/maps/documentation/address-validation/overview).

#### Input parameters

| Property    | Type   | Required | Description                                                                                                                                                                               | Example                  |
| :---------- | :----- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------- |
| Region code | String | No       | Region code of the address. Find supported region codes in the [Address Validation coverage documentation](https://developers.google.com/maps/documentation/address-validation/coverage). | `US`                     |
| Locality    | String | No       | An incorporated city or town political entity.                                                                                                                                            | `Mountain View`          |
| Address     | String | Yes      | Unstructured address.                                                                                                                                                                     | `1600 Amphitheatre Pkwy` |

#### Output

For a full example of the response, refer to the [Address Validation API documentation](https://developers.google.com/maps/documentation/address-validation/requests-validate-address#address_validation_response). The pre-filled **Result expression** returns whether the address is complete, whether it has unconfirmed components, the formatted address, and the postal address:

```feel
={
 addressComplete: if response.body.result.verdict.addressComplete = null then false else response.body.result.verdict.addressComplete,
 hasUnconfirmedComponents: if response.body.result.verdict.hasUnconfirmedComponents = null then false else true,
 formattedAddress: response.body.result.address.formattedAddress,
 postalAddress: response.body.result.address.postalAddress
}
```

### Get place ID

Gets the Google Maps place ID of an address. Requires the [Places API](https://developers.google.com/maps/documentation/places/web-service).

#### Input parameters

| Property | Type   | Required | Description                                                                                                           | Example |
| :------- | :----- | :------- | :-------------------------------------------------------------------------------------------------------------------- | :------ |
| Address  | String | Yes      | Complete address. You can use the `formattedAddress` returned by the [Validate address](#validate-address) operation. |         |

#### Output

The pre-filled **Result expression** returns the place ID of the first candidate:

```feel
={placeId: response.body.candidates[1].place_id}
```

The result contains the `placeId` variable with the ID of the place:

```json
{
  "placeId": "place....."
}
```

### Calculate distance

Calculates the distance between two places that you identify by place ID. Requires the [Directions API](https://developers.google.com/maps/documentation/directions).

#### Input parameters

| Property    | Type     | Required | Description                                                                                                                             | Example |
| :---------- | :------- | :------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| Destination | String   | Yes      | The place ID value to use as the destination for calculating the distance.                                                              |         |
| Origin      | String   | Yes      | The place ID value to use as the starting point for calculating the distance.                                                           |         |
| Units       | Dropdown | Yes      | Unit system for the returned distances: **Metric** (kilometers and meters) or **Imperial** (miles and feet). The default is **Metric**. |         |
| Mode        | Dropdown | Yes      | Transportation mode: **Driving**, **Walking**, **Bicycling**, or **Transit**. The default is **Driving**.                               |         |

#### Output

For a full example of the response, refer to the [Directions API documentation](https://developers.google.com/maps/documentation/directions/start#getting-directions). The pre-filled **Result expression** returns the duration and distance of the first leg of the first route:

```feel
={
 duration: response.body.routes[1].legs[1].duration.text,
 distance: response.body.routes[1].legs[1].distance.text
}
```

<ErrorHandling />

## Further resources

- [Google Maps Platform documentation](https://developers.google.com/maps/documentation)
