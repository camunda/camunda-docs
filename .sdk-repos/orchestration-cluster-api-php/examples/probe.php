<?php

/**
 * Compilable usage examples for probe operations.
 */

declare(strict_types=1);

namespace Camunda\Orchestration\Examples;

use Camunda\Orchestration\Api\Model\ProbeActivationRequest;
use Camunda\Orchestration\Api\Model\ProbeCreationRequest;
use Camunda\Orchestration\Api\Model\ProbeErrorAnswerRequest;
use Camunda\Orchestration\Api\Model\ProbeOkAnswerRequest;
use Camunda\Orchestration\Api\Model\ProbeUnsupportedAnswerRequest;
use Camunda\Orchestration\CamundaClient;

// region CreateProbe
/**
 * Create a probe.
 */
function create_probe(CamundaClient $client, ProbeCreationRequest $probeCreationRequest): void
{
    $client->createProbe($probeCreationRequest);
}
// endregion CreateProbe

// region ActivateProbes
/**
 * Activate probes.
 */
function activate_probes(CamundaClient $client, ProbeActivationRequest $probeActivationRequest): void
{
    $client->activateProbes($probeActivationRequest);
}
// endregion ActivateProbes

// region AnswerProbe
/**
 * Answer a probe.
 */
function answer_probe(CamundaClient $client, string $probeKey, ProbeOkAnswerRequest|ProbeUnsupportedAnswerRequest|ProbeErrorAnswerRequest $probeAnswerRequest): void
{
    $client->answerProbe($probeKey, $probeAnswerRequest);
}
// endregion AnswerProbe
