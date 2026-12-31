// Case operations: read and search.
package examples

import (
	"context"
	"fmt"

	camunda "github.com/camunda/orchestration-cluster-api-go/v11"
)

func getCaseExample(ctx context.Context, client *camunda.CamundaClient) error {
	// region GetCase
	c, err := client.GetCase(ctx, camunda.MustCaseKey("2251799813685249"))
	if err != nil {
		return err
	}
	fmt.Printf("%v: %q (%s)\n", c.GetCaseKey(), c.GetTitle(), c.GetState())
	// endregion GetCase
	return nil
}

func searchCasesExample(ctx context.Context, client *camunda.CamundaClient) error {
	// region SearchCases
	query := camunda.NewCaseSearchQuery()

	filter := camunda.NewCaseFilter()
	state := camunda.CASESTATEENUM_ACTIVE
	filter.SetState(camunda.CaseStateExactMatchAsCaseStateFilterProperty(&state))
	query.SetFilter(*filter)

	page := camunda.NewLimitPagination()
	page.SetLimit(20)
	query.SetPage(camunda.LimitPaginationAsSearchQueryPageRequest(page))

	result, err := client.SearchCases(ctx, *query)
	if err != nil {
		return err
	}
	for _, c := range result.GetItems() {
		fmt.Printf("%v: %q (%s)\n", c.GetCaseKey(), c.GetTitle(), c.GetState())
	}
	// endregion SearchCases
	return nil
}
