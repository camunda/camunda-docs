<?php

/**
 * Compilable usage examples for case operations.
 */

declare(strict_types=1);

namespace Camunda\Orchestration\Examples;

use Camunda\Orchestration\Api\Model\CaseFilter;
use Camunda\Orchestration\Api\Model\CaseResult;
use Camunda\Orchestration\Api\Model\CaseSearchQuery;
use Camunda\Orchestration\Api\Model\CaseSearchQueryResult;
use Camunda\Orchestration\Api\Model\LimitPagination;
use Camunda\Orchestration\CamundaClient;
use Camunda\Orchestration\Semantic\CaseKey;

// region SearchCases
function search_cases(CamundaClient $client): void
{
    $query = (new CaseSearchQuery())
        ->setFilter((new CaseFilter())->setProcessDefinitionId('customer-onboarding'))
        ->setPage((new LimitPagination())->setLimit(10));

    $result = $client->searchCases($query);

    if ($result instanceof CaseSearchQueryResult) {
        foreach ($result->getItems() as $case) {
            echo (string) $case->getCaseKey(), ': ', $case->getTitle() ?? '(untitled)', ' (', $case->getState()->value, ")\n";
            foreach ($case->getStages() as $stage) {
                echo '  Stage ', (string) $stage->getElementId(), ': ', $stage->getState()->value, "\n";
            }
        }
        echo 'Total: ', $result->getPage()->getTotalItems(), "\n";
    }
}
// endregion SearchCases

// region GetCase
/**
 * Get a case by its key.
 */
function get_case(CamundaClient $client, CaseKey $caseKey): void
{
    $case = $client->getCase((string) $caseKey);

    if ($case instanceof CaseResult) {
        echo (string) $case->getCaseKey(), ': ', $case->getTitle() ?? '(untitled)', ' (', $case->getState()->value, ")\n";
    }
}
// endregion GetCase
