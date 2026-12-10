// Compilable usage examples for case operations.
// These examples are type-checked during build to guard against API regressions.
using Camunda.Orchestration.Sdk;

public static class CaseExamples
{
    #region SearchCases

    // <SearchCases>
    public static async Task SearchCasesExample()
    {
        using var client = CamundaClient.Create();

        var result = await client.SearchCasesAsync(new CaseSearchQuery
        {
            Filter = new CaseFilter
            {
                State = CaseStateEnum.ACTIVE,
            },
            Page = new LimitPagination
            {
                Limit = 50,
            },
        });

        foreach (var caseResult in result.Items)
        {
            Console.WriteLine(
                $"Case: {caseResult.CaseKey}, title: {caseResult.Title}, state: {caseResult.State}");
        }
    }
    // </SearchCases>
    #endregion SearchCases
}
