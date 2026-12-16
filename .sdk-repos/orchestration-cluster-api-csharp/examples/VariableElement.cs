// Compilable usage examples for variable and element instance operations.
// These examples are type-checked during build to guard against API regressions.
using Camunda.Orchestration.Sdk;

public static class VariableElementExamples
{
    #region GetVariable
    // <GetVariable>
    public static async Task GetVariableExample(VariableKey variableKey)
    {
        using var client = CamundaClient.Create();

        var result = await client.GetVariableAsync(variableKey);
        Console.WriteLine($"Variable: {result.Name} = {result.Value}");
    }
    // </GetVariable>
    #endregion GetVariable

    #region GetVariableHistoryItem
    // <GetVariableHistoryItem>
    public static async Task GetVariableHistoryItemExample(
        VariableHistoryItemKey variableHistoryItemKey)
    {
        using var client = CamundaClient.Create();

        var result = await client.GetVariableHistoryItemAsync(variableHistoryItemKey);
        Console.WriteLine($"{result.Timestamp}: {result.Name} = {result.Value}");
    }
    // </GetVariableHistoryItem>
    #endregion GetVariableHistoryItem

    #region SearchVariableHistory

    // <SearchVariableHistory>
    public static async Task SearchVariableHistoryExample()
    {
        using var client = CamundaClient.Create();

        var result = await client.SearchVariableHistoryAsync(
            new VariableHistoryItemSearchQuery
            {
                Filter = new VariableHistoryItemFilter
                {
                    Name = "orderStatus",
                },
                Page = new LimitPagination
                {
                    Limit = 20,
                },
            });

        foreach (var change in result.Items)
        {
            Console.WriteLine($"{change.Timestamp}: {change.Name} = {change.Value}");
        }
    }
    // </SearchVariableHistory>
    #endregion SearchVariableHistory

    #region SearchVariables

    // <SearchVariables>
    public static async Task SearchVariablesExample()
    {
        using var client = CamundaClient.Create();

        var result = await client.SearchVariablesAsync(new VariableSearchQuery());

        foreach (var variable in result.Items)
        {
            Console.WriteLine($"Variable: {variable.Name}");
        }
    }
    // </SearchVariables>
    #endregion SearchVariables

    #region SearchVariablesAsDto

    // <SearchVariablesAsDto>
    public record OrderVariables(string OrderId, decimal Amount, string? Notes);

    public static async Task SearchVariablesAsDtoExample(ProcessInstanceKey processInstanceKey)
    {
        using var client = CamundaClient.Create();

        // Search a process instance for exactly the variables declared on the DTO,
        // pages and all, and collapse them into a single typed object.
        var map = await client.SearchVariablesAsDtoAsync<OrderVariables>(processInstanceKey);

        // Read individual values lazily without materializing the whole DTO.
        if (map.Contains("amount"))
        {
            var amount = map.Get<decimal>("amount");
            Console.WriteLine($"Amount: {amount}");
        }

        // Validate() enforces that every non-nullable member is present,
        // throwing VariableValidationException if a required variable is missing.
        OrderVariables order = map.Validate();
        Console.WriteLine($"Order {order.OrderId}: {order.Amount}");
    }
    // </SearchVariablesAsDto>
    #endregion SearchVariablesAsDto

    #region GetElementInstance

    // <GetElementInstance>
    public static async Task GetElementInstanceExample(ElementInstanceKey elementInstanceKey)
    {
        using var client = CamundaClient.Create();

        var result = await client.GetElementInstanceAsync(
            elementInstanceKey);

        Console.WriteLine($"Element: {result.ElementId}");
    }
    // </GetElementInstance>
    #endregion GetElementInstance

    #region SearchElementInstances

    // <SearchElementInstances>
    public static async Task SearchElementInstancesExample()
    {
        using var client = CamundaClient.Create();

        var result = await client.SearchElementInstancesAsync(
            new ElementInstanceSearchQuery());

        foreach (var ei in result.Items)
        {
            Console.WriteLine($"Element instance: {ei.ElementInstanceKey}");
        }
    }
    // </SearchElementInstances>
    #endregion SearchElementInstances

    #region SearchElementInstanceIncidents

    // <SearchElementInstanceIncidents>
    public static async Task SearchElementInstanceIncidentsExample(ElementInstanceKey elementInstanceKey)
    {
        using var client = CamundaClient.Create();

        var result = await client.SearchElementInstanceIncidentsAsync(
            elementInstanceKey,
            new IncidentSearchQuery());

        foreach (var incident in result.Items)
        {
            Console.WriteLine($"Incident: {incident.IncidentKey}");
        }
    }
    // </SearchElementInstanceIncidents>
    #endregion SearchElementInstanceIncidents

    #region SearchElementInstanceWaitStates

    // <SearchElementInstanceWaitStates>
    public static async Task SearchElementInstanceWaitStatesExample(ProcessInstanceKey processInstanceKey)
    {
        using var client = CamundaClient.Create();

        var result = await client.SearchElementInstanceWaitStatesAsync(
            new ElementInstanceWaitStateQuery
            {
                Filter = new ElementInstanceWaitStateFilter
                {
                    ProcessInstanceKey = new ProcessInstanceKeyFilterProperty
                    {
                        Eq = processInstanceKey,
                    },
                },
            });

        foreach (var waitState in result.Items)
        {
            var details = waitState.Details switch
            {
                JobWaitStateDetails job => $"waiting on job '{job.JobType}'",
                MessageWaitStateDetails message => $"waiting for message '{message.MessageName}'",
                _ => "waiting",
            };
            Console.WriteLine($"{waitState.ElementId}: {details}");
        }
    }
    // </SearchElementInstanceWaitStates>
    #endregion SearchElementInstanceWaitStates

    #region CreateElementInstanceVariables

    // <CreateElementInstanceVariables>
    public static async Task CreateElementInstanceVariablesExample(ElementInstanceKey elementInstanceKey)
    {
        using var client = CamundaClient.Create();

        await client.CreateElementInstanceVariablesAsync(
            elementInstanceKey,
            new SetVariableRequest());
    }
    // </CreateElementInstanceVariables>
    #endregion CreateElementInstanceVariables

    #region ActivateAdHocSubProcessActivities

    // <ActivateAdHocSubProcessActivities>
    public static async Task ActivateAdHocSubProcessActivitiesExample(ElementInstanceKey elementInstanceKey)
    {
        using var client = CamundaClient.Create();

        await client.ActivateAdHocSubProcessActivitiesAsync(
            elementInstanceKey,
            new AdHocSubProcessActivateActivitiesInstruction());
    }
    // </ActivateAdHocSubProcessActivities>
    #endregion ActivateAdHocSubProcessActivities
}
